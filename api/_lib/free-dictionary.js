import { cleanWord, validWord } from '../../dictionary/query.js';

const provider = 'https://freedictionaryapi.com/';
const text = value => typeof value === 'string' ? value.trim() : '';
const list = value => Array.isArray(value) ? value : [];
const strings = value => [...new Set(list(value).map(text).filter(Boolean))];

function unique(items) {
  return [...new Map(items.map(item => [JSON.stringify(item), item])).values()];
}

function relations(record, key) {
  const terms = new Map();
  for (const word of strings(record[key])) {
    const query = cleanWord(word).toLowerCase();
    if (validWord(query) && !terms.has(query)) terms.set(query, word);
  }
  return [...terms.values()];
}

function related(record) {
  return { synonyms: relations(record, 'synonyms'), antonyms: relations(record, 'antonyms') };
}

function senses(items, depth = 0) {
  if (depth > 32) throw new Error('Invalid sense nesting');
  return list(items).flatMap(item => {
    const definition = text(item?.definition);
    if (!definition && !list(item?.subsenses).length) return [];
    return [{
      definition,
      labels: strings(item.tags),
      examples: strings(item.examples),
      ...related(item),
      children: senses(item.subsenses, depth + 1),
    }];
  });
}

function forms(items) {
  return unique(list(items).flatMap(item => {
    const word = text(item?.word);
    const labels = strings(item?.tags);
    // Wiktionary table markers and missing cells are not inflections.
    if (!word || /^[-–—]$/.test(word) || labels.some(tag => ['table-tags', 'inflection-template'].includes(tag))) return [];
    return [{ word, labels }];
  }));
}

function pronunciations(items) {
  // v1 provides written notations only. Do not treat arbitrary URLs as licensed audio.
  return unique(list(items).flatMap(item => {
    const notation = text(item?.type).toLowerCase();
    const value = text(item?.text);
    if (!value || !['ipa', 'enpr'].includes(notation)) return [];
    return [{ notation, value, labels: strings(item.tags) }];
  }));
}

function attribution(source) {
  const url = new URL(source?.url);
  const license = new URL(source?.license?.url);
  if (url.origin !== 'https://en.wiktionary.org' || !url.pathname.startsWith('/wiki/') ||
      url.username || url.password || !/^https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/?$/.test(license.href) ||
      !text(source.license.name)) throw new Error('Invalid attribution');
  return {
    provider, providerName: 'FreeDictionaryAPI.com', url: url.href,
    license: { name: text(source.license.name), url: license.href },
  };
}

export function normalizeEntry(payload, query) {
  if (!Array.isArray(payload?.entries)) throw new Error('Invalid entries');
  if (!payload.entries.length) return null;
  const word = text(payload.word);
  if (!word || cleanWord(word).toLowerCase() !== query) throw new Error('Unexpected headword');
  const entries = payload.entries.flatMap(entry => {
    if (!entry || (entry.language?.code && entry.language.code !== 'en')) return [];
    const meanings = senses(entry.senses);
    if (!meanings.length) return [];
    return [{
      category: text(entry.partOfSpeech),
      pronunciations: pronunciations(entry.pronunciations),
      forms: forms(entry.forms),
      senses: meanings,
      ...related(entry),
    }];
  });
  if (!entries.length) throw new Error('Invalid meanings');
  return { word, entries, source: attribution(payload.source) };
}

function retrySeconds(header) {
  if (header && /^\d+$/.test(header) && Number.isSafeInteger(Number(header))) return Math.max(1, Number(header));
  const time = Date.parse(header);
  return Number.isFinite(time) ? Math.max(1, Math.ceil((time - Date.now()) / 1000)) : 60;
}

export async function freeDictionary(query, fetcher = fetch) {
  const url = provider + 'api/v1/entries/en/' + encodeURIComponent(query) + '?translations=false';
  const response = await fetcher(url, {
    headers: { Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return { status: 404 };
  if (response.status === 429) return { status: 429, retry: retrySeconds(response.headers.get('retry-after')) };
  if (!response.ok) return { status: 503 };
  // Enforce a decoded body limit even for compressed or chunked responses.
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > 3 * 1024 * 1024) throw new Error('Oversized dictionary response');
    chunks.push(chunk);
  }
  const entry = normalizeEntry(JSON.parse(Buffer.concat(chunks).toString('utf8')), query);
  return entry ? { status: 200, entry } : { status: 404 };
}
