import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEnglishPeakContactHandler } from '../../api/_lib/english-peak-contact.js';
import { internationalNumber, normalizeContact, socialProfileUrl } from '../../englishpeak/contact.js';

const id = '12345678-1234-1234-1234-123456789012';
const enquiry = {
  action: 'submit', website: '', name: 'Test Visitor', email: 'visitor@example.test',
  whatsapp: '+52 55 1234 5678', message: 'Información sobre las clases.'
};
const options = {
  VERCEL: '1', VERCEL_URL: 'example.vercel.app', RESEND_API_KEY: 'fixture-key',
  ENGLISH_PEAK_CONTACT_FROM: 'English Peak <school@example.test>'
};

function makeFixture({ env = options, admin = true, admitted = { message_id: id, created: true },
  providerStatus = 200, providerThrows = false } = {}) {
  const calls = [];
  const supabase = {
    auth: { getUser: async token => {
      calls.push(['authentication', token]);
      return { data: { user: { id: 'admin-test' } } };
    } },
    async rpc(functionName, args) {
      calls.push([functionName, args]);
      if (functionName === 'english_peak_accept_contact') return { data: admitted ? [admitted] : [] };
      if (functionName === 'english_peak_claim_contact_email') return { data: [{
        id, name: enquiry.name, email: enquiry.email, whatsapp: '+525512345678', message: enquiry.message,
        created_at: '2026-12-09T00:00:00Z', attempt: 1, previous_uncertainty: null, uncertainty: '2026-12-09T00:00:00Z'
      }] };
      throw new Error('Unexpected function');
    },
    from(table) {
      if (table === 'profiles') return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { is_admin: admin } }) }) }) };
      return { update: values => ({ eq: () => ({ eq: async () => { calls.push(['delivery', values]); return {}; } }) }) };
    }
  };
  const handler = createEnglishPeakContactHandler({
    supabase, secret: 'fixture-secret', env,
    fetcher: async (url, { method, headers, body }) => {
      calls.push(['mail', { url, method, headers, body: JSON.parse(body) }]);
      if (providerThrows) throw new Error('Network failure');
      return new Response(JSON.stringify({ id: 'fixture-provider-id' }), { status: providerStatus });
    }
  });
  return { calls, invoke: async (body, headers = {}, method = 'POST') => {
    const result = { headers: {} };
    const res = {
      setHeader(key, value) { result.headers[key] = value; },
      status(code) { result.code = code; return this; },
      json(value) { result.body = value; return result; }
    };
    await handler({ method, body, headers: { origin: 'https://epeak.app', 'content-type': 'application/json',
      'x-vercel-forwarded-for': '192.0.2.1', ...headers } }, res);
    return result;
  } };
}

test('accepts public enquiries before sending email to the fixed recipient', async () => {
  const { calls, invoke } = makeFixture();
  assert.equal((await invoke({ ...enquiry, to: 'arbitrary@example.test' })).code, 201);
  assert.deepEqual(calls.map(([type]) => type), ['english_peak_accept_contact', 'english_peak_claim_contact_email', 'mail', 'delivery']);
  assert.match(calls[0][1].p_client_hash, /^[a-f0-9]{64}$/);
  const notification = calls[2][1];
  assert.equal(notification.url, 'https://api.resend.com/emails');
  assert.deepEqual(notification.body.to, ['englishpeak@icloud.com']);
  assert.equal(notification.body.from, options.ENGLISH_PEAK_CONTACT_FROM);
  assert.equal(notification.body.reply_to, enquiry.email);
  assert.equal(notification.body.subject, '[English Peak] Nueva consulta — Test Visitor');
  assert.match(notification.body.text, /WhatsApp: \+525512345678[\s\S]+Información sobre las clases/);
  assert.equal(notification.headers['Idempotency-Key'], 'english-peak-contact/' + id);
  assert.equal(calls[3][1].email_delivery_status, 'accepted');
  assert.equal(calls[3][1].email_provider_message_id, 'fixture-provider-id');
});

test('rejects invalid bodies, spam traps, oversized requests and cross-site submissions before database access', async () => {
  const { calls, invoke } = makeFixture();
  for (const body of [
    { ...enquiry, name: 'Bad\nBcc: example' }, { ...enquiry, email: 'a@b.test\r\nBcc: x@b.test' },
    { ...enquiry, whatsapp: '123' }, { ...enquiry, website: 'spam' }, { ...enquiry, message: 'a'.repeat(2001) },
    { ...enquiry, padding: 'x'.repeat(16000) + 'z'.repeat(1000) }, '[invalid'
  ]) assert.equal((await invoke(body)).code, 400);
  assert.equal((await invoke(enquiry, { 'content-type': 'text/plain' })).code, 400);
  assert.equal((await invoke(enquiry, { 'content-length': '17000' })).code, 400);
  assert.equal((await invoke(enquiry, { origin: 'https://spam.example.test' })).code, 403);
  assert.equal((await invoke(enquiry, { 'sec-fetch-site': 'cross-site' })).code, 403);
  assert.equal((await invoke(enquiry, {}, 'GET')).code, 405);
  assert.deepEqual(calls, []);
});

test('acknowledges duplicates without sending another notification and respects the persisted rate limit', async () => {
  const existing = makeFixture({ admitted: { message_id: id, created: false } });
  assert.deepEqual((await existing.invoke(enquiry)).body, { accepted: true });
  assert.equal(existing.calls.length, 1);
  const limited = makeFixture({ admitted: null });
  const outcome = await limited.invoke(enquiry);
  assert.equal(outcome.code, 429);
  assert.equal(outcome.headers['Retry-After'], '900');
});

test('preserves accepted enquiries when mail is unconfigured, declined or uncertain', async () => {
  for (const [fixtureOptions, reason] of [
    [{ env: {} }, 'configuration'], [{ env: { ...options, ENGLISH_PEAK_CONTACT_TO: 'elsewhere@example.test' } }, 'configuration'],
    [{ providerStatus: 422 }, 'provider'], [{ providerThrows: true }, 'unconfirmed']
  ]) {
    const { calls, invoke } = makeFixture(fixtureOptions);
    assert.equal((await invoke(enquiry)).code, 201);
    const update = calls.at(-1)[1];
    assert.equal(update.email_delivery_status, 'failed');
    assert.equal(update.email_error, reason);
    assert.equal(Boolean(update.email_uncertain_since), reason === 'unconfirmed');
    if (reason === 'configuration') assert.ok(calls.every(([kind]) => kind !== 'mail'));
  }
});

test('only administrators can retry a notification and retries reuse the same provider key', async () => {
  const reply = { action: 'retry', id };
  const visitor = makeFixture({ admin: false });
  assert.equal((await visitor.invoke(reply)).code, 401);
  assert.equal((await visitor.invoke(reply, { authorization: 'Bearer token' })).code, 403);
  assert.equal(visitor.calls.length, 1);
  const admin = makeFixture();
  assert.deepEqual((await admin.invoke(reply, { authorization: 'Bearer token' })).body, { deliveryStatus: 'accepted' });
  assert.equal(admin.calls.find(([kind]) => kind === 'mail')[1].headers['Idempotency-Key'], 'english-peak-contact/' + id);
});

test('normalizes an international number and limits social links to the corresponding HTTPS service', () => {
  assert.equal(internationalNumber('00 52 (55) 1234-5678'), '+525512345678');
  assert.equal(internationalNumber('+123'), '');
  assert.equal(normalizeContact({ ...enquiry, whatsapp: '' }).whatsapp, null);
  assert.equal(socialProfileUrl('instagram', 'https://www.instagram.com/example'), 'https://www.instagram.com/example');
  for (const link of ['http://instagram.com/example', 'https://instagram.com.evil.test/example', 'https://instagram.com/', 'https://example.test/profile']) {
    assert.equal(socialProfileUrl('instagram', link), '');
  }
});
