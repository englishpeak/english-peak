import { cleanWord, validWord } from '../../dictionary/query.js';
import { freeDictionary } from './free-dictionary.js';

const hour = 3_600_000;
const ttl = 24 * hour;

// The CDN shares hits across instances. These bounded, process-local guards cover
// cold misses and concurrent lookups without requiring a database or credentials.
export function createDictionaryHandler(lookup = freeDictionary, now = Date.now) {
  const cache = new Map();
  const pending = new Map();
  const clients = new Map();
  const requests = [];
  let cooldown = 0;

  function limit(req, time) {
    if (cooldown > time) return Math.ceil((cooldown - time) / 1000);
    while (requests.length && requests[0] <= time - hour) requests.shift();
    if (requests.length >= 950) return Math.ceil((requests[0] + hour - time) / 1000);
    if (pending.size >= 16) return 5;
    const forwarded = req.headers?.['x-vercel-forwarded-for'] ?? req.headers?.['x-real-ip'];
    const ip = process.env.VERCEL === '1' ? String(forwarded).split(',')[0].trim() : req.socket?.remoteAddress;
    for (const [key, client] of clients) {
      if (client.until > time) break;
      clients.delete(key);
    }
    if (!clients.has(ip)) clients.set(ip, { count: 0, until: time + 60000 });
    const client = clients.get(ip);
    if (++client.count > 30) return Math.ceil((client.until - time) / 1000);
    requests.push(time);
    return 0;
  }

  async function request(word) {
    try {
      const result = await lookup(word);
      if (result.status === 429) cooldown = Math.max(cooldown, now() + result.retry * 1000);
      if (result.status === 200) {
        result.expires = now() + ttl;
        if (Buffer.byteLength(JSON.stringify(result.entry)) <= 128 * 1024) {
          cache.set(word, result);
          if (cache.size > 100) cache.delete(cache.keys().next().value);
        }
      }
      return result;
    } catch {
      return { status: 503 };
    }
  }

  return async function dictionary(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'method' });
    }
    const word = cleanWord(req.query?.word).toLowerCase();
    if (!validWord(word)) return res.status(400).json({ error: 'invalid' });
    const time = now();
    let result = cache.get(word);
    if (!result || result.expires <= time) {
      cache.delete(word);
      if (!pending.has(word)) {
        const retry = limit(req, time);
        if (retry) {
          res.setHeader('Retry-After', String(retry));
          return res.status(429).json({ error: 'limited' });
        }
        pending.set(word, request(word).finally(() => pending.delete(word)));
      }
      result = await pending.get(word);
    }
    if (result.status === 200) {
      const seconds = Math.max(0, Math.floor((result.expires - now()) / 1000));
      res.setHeader('Cache-Control', 'public, max-age=' + seconds);
      res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=' + seconds);
      return res.status(200).json(result.entry);
    }
    if (result.status === 429) res.setHeader('Retry-After', String(result.retry));
    return res.status(result.status).json({ error: result.status === 404 ? 'missing' : result.status === 429 ? 'limited' : 'unavailable' });
  };
}

export const serveDictionary = createDictionaryHandler();
