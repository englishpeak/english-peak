import { emailAddress, webUrl } from './data.js';

export const contactEndpoint = '/api/english-peak-contact';

export const socialPlatforms = {
  facebook: ['Facebook', 'facebook.com'],
  instagram: ['Instagram', 'instagram.com'],
  tiktok: ['TikTok', 'tiktok.com'],
  youtube: ['YouTube', 'youtube.com']
};

export function socialProfileUrl(platform, value) {
  const address = webUrl(value);
  if (!address || !Object.hasOwn(socialPlatforms, platform)) return '';
  const url = new URL(address);
  const [, domain] = socialPlatforms[platform];
  const allowedHost = url.hostname === domain || url.hostname.endsWith('.' + domain);
  return url.protocol === 'https:' && !url.port && allowedHost && url.pathname !== '/' ? url.href : '';
}

export function internationalNumber(value) {
  if (typeof value !== 'string' || value.length > 40 || !/^[+0-9 ().-]+$/.test(value)) return '';
  const digits = value.replace(/[ ().-]/g, '').replace(/^(?:\+|00)/, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : '';
}

export function normalizeContact(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { name, email, message, whatsapp = '' } = body;
  if (![name, email, message, whatsapp].every(value => typeof value === 'string')) return null;
  if (name.length > 100 || email.length > 254 || message.length > 2000 || whatsapp.length > 40) return null;
  if (/[\p{Cc}\u2028\u2029]/u.test(name + email) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message)) return null;
  const sender = name.trim();
  const address = email.trim();
  const content = message.replace(/\r\n?/g, '\n').trim();
  const phone = internationalNumber(whatsapp.trim());
  if (!sender || !emailAddress(address) || !content || (whatsapp.trim() && !phone)) return null;
  return { name: sender, email: address, whatsapp: phone || null, message: content };
}
