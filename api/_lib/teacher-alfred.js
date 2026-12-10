import { randomUUID } from 'node:crypto';
import { assetBucket, assetFields, brandingUrl, maxImageBytes, readLinks, readSettings } from '../../teacheralfred/data.js';
import { renderPage } from '../../teacheralfred/page.js';

const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const pngEnd = Buffer.from('0000000049454e44ae426082', 'hex');

function imageFormat(bytes) {
  if (bytes.length < 20) return null;
  if (bytes.length >= 45 && bytes.subarray(0, 8).equals(pngSignature) &&
      bytes.readUInt32BE(8) === 13 && bytes.toString('ascii', 12, 16) === 'IHDR' &&
      bytes.subarray(-12).equals(pngEnd)) {
    return ['png', 'image/png'];
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff &&
      bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9) {
    return ['jpg', 'image/jpeg'];
  }
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.readUInt32LE(4) + 8 === bytes.length &&
      bytes.toString('ascii', 8, 12) === 'WEBP' && ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('ascii', 12, 16)) &&
      bytes.readUInt32LE(16) <= bytes.length - 20) {
    return ['webp', 'image/webp'];
  }
  return null;
}

async function readUpload(req) {
  if (Number(req.headers['content-length']) > maxImageBytes) return null;
  // Vercel's Node helpers expose application/octet-stream bodies as Buffers.
  if (Buffer.isBuffer(req.body)) return req.body.length <= maxImageBytes ? req.body : null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxImageBytes) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

function preventCaching(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function createTeacherAlfredPageHandler(supabase) {
  return async (req, res) => {
    preventCaching(res);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return res.status(405).end();
    }

    let settings = {};
    let links = [];
    let status = 200;
    try {
      [settings, links] = await Promise.all([readSettings(supabase), readLinks(supabase, { published: true })]);
    } catch {
      status = 503;
      res.setHeader('Retry-After', '60');
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(status);
    return req.method === 'HEAD' ? res.end() : res.end(renderPage(settings, links, path => brandingUrl(supabase, path)));
  };
}

export function createTeacherAlfredImageHandler(supabase) {
  return async (req, res) => {
    preventCaching(res);
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed.' });
    }
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.status(401).json({ error: 'Sign in to upload branding images.' });
    const { kind } = req.query;
    if (typeof kind !== 'string' || !Object.hasOwn(assetFields, kind)) {
      return res.status(400).json({ error: 'Select a logo or profile photograph.' });
    }
    if (req.headers['content-type'] !== 'application/octet-stream') {
      return res.status(415).json({ error: 'Choose a PNG, JPG or WebP image.' });
    }

    try {
      if (!supabase) throw new Error('Supabase is unavailable.');
      const { data, error } = await supabase.auth.getUser(token);
      if (error?.status >= 500) throw error;
      if (error || !data?.user || data.user.is_anonymous) {
        return res.status(401).json({ error: 'Your session could not be verified. Sign in again.' });
      }
      const { data: profile, error: profileError } = await supabase.from('profiles')
        .select('is_admin').eq('id', data.user.id).maybeSingle();
      if (profileError) throw profileError;
      if (profile?.is_admin !== true) return res.status(403).json({ error: 'Admin access is required.' });

      const bytes = await readUpload(req);
      if (!bytes) return res.status(413).json({ error: 'Choose an image of 4 MB or less.' });
      const format = imageFormat(bytes);
      if (!format) return res.status(415).json({ error: 'Choose a valid PNG, JPG or WebP image.' });

      const [extension, contentType] = format;
      const path = `branding/${kind}-${randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from(assetBucket)
        .upload(path, bytes, { contentType, cacheControl: '31536000', upsert: false });
      if (uploadError) throw uploadError;
      return res.status(201).json({ path });
    } catch {
      return res.status(503).json({ error: 'The image could not be uploaded. Try again.' });
    }
  };
}
