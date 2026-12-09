import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { normalizeContact } from '../../englishpeak/contact.js';

const maxRequestBytes = 16 * 1024;
const recipient = 'englishpeak@icloud.com';
const publicError = 'No pudimos enviar tu mensaje. Por favor, inténtalo nuevamente.';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const table = 'english_peak_contact_messages';

function requestBody(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers?.['content-type'] ?? '')) return null;
  if (Number(req.headers?.['content-length']) > maxRequestBytes) return null;
  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
  if (Buffer.byteLength(raw) > maxRequestBytes) return null;
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

function clientAddress(req, env) {
  const forwarded = req.headers?.['x-vercel-forwarded-for'] ?? req.headers?.['x-real-ip'];
  const ip = env.VERCEL === '1'
    ? (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '')
    : req.socket?.remoteAddress;
  return isIP(ip ?? '') ? ip : 'unknown';
}

function providerSettings(env) {
  const key = env.RESEND_API_KEY?.trim();
  const from = env.ENGLISH_PEAK_CONTACT_FROM?.trim();
  const to = env.ENGLISH_PEAK_CONTACT_TO?.trim() || recipient;
  return key && from && !/[\r\n]/.test(from) && to === recipient ? { key, from, to } : null;
}

async function sendWithResend(fetcher, provider, entry) {
  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + provider.key,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'english-peak-contact/' + entry.id
      },
      body: JSON.stringify({
        from: provider.from,
        to: [provider.to],
        reply_to: entry.email,
        subject: '[English Peak] Nueva consulta — ' + entry.name,
        text: [
          'Nueva consulta recibida desde epeak.app/englishpeak.',
          'Nombre: ' + entry.name,
          'Correo electrónico: ' + entry.email,
          'WhatsApp: ' + (entry.whatsapp || 'No proporcionado'),
          'Mensaje:\n' + entry.message,
          'Fecha y hora: ' + new Date(entry.created_at).toISOString(),
          'Enviado desde: epeak.app/englishpeak'
        ].join('\n\n')
      })
    });
    if (response.ok) {
      const { id } = await response.json();
      if (typeof id === 'string' && id) return { id };
      return { error: 'unconfirmed' };
    }
    return { error: response.status >= 500 || [408, 409].includes(response.status) ? 'unconfirmed' : 'provider' };
  } catch {
    return { error: 'unconfirmed' };
  }
}

export function createEnglishPeakContactHandler({ supabase, secret, env = process.env, fetcher = fetch }) {
  const origins = new Set(['https://epeak.app', 'https://www.epeak.app']);
  for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host && /^[a-z0-9.-]+$/i.test(host)) origins.add('https://' + host);
  }
  const hash = (purpose, value) => createHmac('sha256', secret).update(purpose + '\n' + value).digest('hex');

  async function notify(id) {
    const provider = providerSettings(env);
    const { data, error } = await supabase.rpc('english_peak_claim_contact_email', { p_id: id, p_provider_ready: Boolean(provider) });
    if (error) throw error;
    const enquiry = data?.[0];
    if (!enquiry) return null;
    const result = provider ? await sendWithResend(fetcher, provider, enquiry) : { error: 'configuration' };
    const update = result.id ? {
      email_delivery_status: 'accepted',
      email_provider_message_id: result.id,
      email_sent_at: new Date().toISOString(),
      email_uncertain_since: null,
      email_error: null
    } : {
      email_delivery_status: 'failed',
      email_uncertain_since: result.error === 'unconfirmed' ? enquiry.uncertainty : enquiry.previous_uncertainty,
      email_error: result.error
    };
    const { error: writeError } = await supabase.from(table).update(update).eq('id', id).eq('email_attempt_count', enquiry.attempt);
    if (writeError) throw writeError;
    return update.email_delivery_status;
  }

  async function retry(req, res, id) {
    const token = typeof req.headers?.authorization === 'string'
      ? req.headers.authorization.match(/^Bearer ([^\s]+)$/i)?.[1]
      : null;
    if (!token) return res.status(401).json({ error: 'Administrator sign-in required.' });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.id || data.user.is_anonymous) {
      return res.status(401).json({ error: 'Administrator sign-in required.' });
    }
    const profile = await supabase.from('profiles').select('is_admin').eq('id', data.user.id).maybeSingle();
    if (profile.error) throw profile.error;
    if (profile.data?.is_admin !== true) return res.status(403).json({ error: 'Administrator access required.' });
    if (typeof id !== 'string' || !uuid.test(id)) return res.status(400).json({ error: 'Invalid enquiry.' });

    const deliveryStatus = await notify(id);
    return deliveryStatus
      ? res.status(200).json({ deliveryStatus })
      : res.status(409).json({ error: 'This notification cannot be retried. It may already be accepted, still in progress, or outside the safe retry window.' });
  }

  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: publicError });
    }
    const origin = req.headers?.origin;
    if ((origin && !origins.has(origin)) || req.headers?.['sec-fetch-site'] === 'cross-site') {
      return res.status(403).json({ error: publicError });
    }
    if (!supabase || !secret) return res.status(503).json({ error: publicError });
    const body = requestBody(req);
    if (!body) return res.status(400).json({ error: publicError });

    try {
      if (body.action === 'retry') return await retry(req, res, body.id);
      if (body.action !== 'submit' || body.website !== '') return res.status(400).json({ error: publicError });
      const enquiry = normalizeContact(body);
      if (!enquiry) return res.status(400).json({ error: publicError });

      const { data, error } = await supabase.rpc('english_peak_accept_contact', {
        p_name: enquiry.name,
        p_email: enquiry.email,
        p_whatsapp: enquiry.whatsapp,
        p_message: enquiry.message,
        p_client_hash: hash('client', clientAddress(req, env)),
        p_request_hash: hash('enquiry', JSON.stringify([enquiry.name, enquiry.email.toLowerCase(), enquiry.whatsapp, enquiry.message]))
      });
      if (error) throw error;
      const admission = data?.[0];
      if (!admission) {
        res.setHeader('Retry-After', '900');
        return res.status(429).json({ error: publicError });
      }
      if (admission.created) {
        try {
          await notify(admission.message_id);
        } catch {
          console.error('English Peak contact notification could not be recorded');
        }
      }
      return res.status(admission.created ? 201 : 200).json({ accepted: true });
    } catch {
      console.error('English Peak contact request failed');
      return res.status(503).json({ error: publicError });
    }
  };
}
