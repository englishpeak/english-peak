import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createDictionaryHandler } from '../../api/_lib/dictionary.js';
import { freeDictionary, normalizeEntry } from '../../api/_lib/free-dictionary.js';
import handler from '../../api/word-families.js';
import { cleanWord, validWord, entryPath } from '../../dictionary/query.js';
import { recentSearches } from '../../dictionary/history.js';

// Abridged and reformatted FreeDictionaryAPI.com response for "run".
// https://en.wiktionary.org/wiki/run — https://creativecommons.org/licenses/by-sa/4.0/
const source = {
  url: 'https://en.wiktionary.org/wiki/run',
  license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
};
const verb = {
  language: { code: 'en' },
  partOfSpeech: 'verb',
  pronunciations: [{ type: 'ipa', text: '/ɹʌn/', tags: ['General American', 'Received Pronunciation'] }],
  forms: [
    { word: 'ran', tags: ['past'] }, { word: 'running', tags: ['participle', 'present'] },
    { word: 'no-table-tags', tags: ['table-tags'] }, { word: '-', tags: ['imperative', 'past'] },
  ],
  senses: [{
    definition: 'To move swiftly.',
    subsenses: [{
      definition: '(intransitive) To move forward quickly upon two feet by alternately making a short jump off either foot.',
      tags: ['intransitive'], examples: ['Run, and you might still catch the train!'],
    }],
  }],
};
const payload = { word: 'run', entries: [verb], source };
const success = () => ({ status: 200, entry: normalizeEntry(payload, 'run') });

async function call(serve, word, method = 'GET', ip = '127.0.0.1') {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; },
  };
  await serve({
    query: { exercise: 'dictionary', word }, method, socket: { remoteAddress: ip },
    headers: { 'x-vercel-forwarded-for': ip },
  }, res);
  return res;
}

test('public dictionary shares the shell and dispatches independently of Supabase and TOEFL', async () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const { rewrites } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url)));
  for (const path of ['/dictionary', '/dictionary/']) {
    assert.equal(rewrites.find(r => r.source === path).destination, '/index.html');
  }
  assert.equal(rewrites.find(r => r.source === '/api/dictionary').destination, '/api/word-families?exercise=dictionary');
  const section = html.slice(html.indexOf('id="new-practice-section"'), html.indexOf('<h2>Free Exercises'));
  const titles = Array.from(section.matchAll(/class="card-title">([^<]+)/g), match => match[1]);
  assert.deepEqual(titles, ['Dictionary', 'Opposites', 'Verb Patterns']);
  assert.match(section, /id="card-dictionary" href="\/dictionary"[^]*?📖[^]*?✓ Free/);
  assert.match(html, /<section class="exercise-screen" id="exercise-dictionary"/);
  assert.equal((await call(handler, ' ')).code, 400);
  assert.equal((await call(handler, 'run', 'POST')).code, 405);
});

test('clean, validate and encode both word and expression searches on a fixed origin', async () => {
  for (const input of ["don't", 'state-of-the-art', '  look   after ', 'café', 'Murphy’s law', 'U.S.']) {
    const term = cleanWord(input);
    assert(validWord(term));
    assert.equal(new URL(entryPath(term), 'https://epeak.app').searchParams.get('word'), term);
    const result = await freeDictionary(term, async (url, options) => {
      assert.equal(url, 'https://freedictionaryapi.com/api/v1/entries/en/' + encodeURIComponent(term) + '?translations=false');
      assert.equal(options.redirect, 'error');
      assert.ok(options.signal);
      return Response.json({ entries: [] });
    });
    assert.equal(result.status, 404);
  }
  assert.equal(cleanWord('  look\t after   '), 'look after');
  assert.equal(cleanWord('isn’t'), "isn't");
  for (const word of ['', ' ', '..', 'a/b', 'a#b', 'a'.repeat(101), ['a'], null, '<script>']) {
    assert.equal((await call(handler, word)).code, 400);
  }
});

test('normalization preserves homographs, labels, examples, meaning boundaries, attribution and forms', () => {
  const sample = structuredClone(payload);
  sample.entries.push({ ...verb, senses: [{ definition: 'test', tags: ['offensive'], synonyms: ['x', 'X', 'x'] }] });
  sample.entries[0].pronunciations.push({ type: 'audio', text: 'https://example.com' });
  const { entries, source: attribution } = normalizeEntry(sample, 'run');
  assert.equal(entries.length, 2);
  const first = entries[0];
  assert.equal(first.category, 'verb');
  assert.equal(first.pronunciations.length, 1);
  assert.deepEqual(first.pronunciations[0].labels, verb.pronunciations[0].tags);
  assert.deepEqual(first.forms.map(f => f.word), ['ran', 'running']);
  assert.deepEqual(first.senses[0].examples, []);
  assert.deepEqual(first.senses[0].children[0].examples, verb.senses[0].subsenses[0].examples);
  assert.deepEqual(first.senses[0].children[0].labels, ['intransitive']);
  assert.deepEqual(entries[1].senses[0].labels, ['offensive']);
  assert.deepEqual(entries[1].senses[0].synonyms, ['x']);
  assert.deepEqual(entries[1].synonyms, []);
  assert.equal(attribution.url, source.url);
  assert.deepEqual(attribution.license, source.license);
});

test('rejects invalid meanings and unsafe or missing attribution', () => {
  for (const data of [null, {}, { ...payload, word: 'other' }, { ...payload, entries: [{}] },
    { ...payload, source: null }, { ...payload, source: { ...source, url: 'javascript:alert(1)' } },
    { ...payload, source: { ...source, license: { name: 'CC', url: 'https://example.com' } } }]) {
    assert.throws(() => normalizeEntry(data, 'run'));
  }
});

test('identical requests share a fetch and successful cache entries expire after 24 hours', async () => {
  let time = 0;
  let count = 0;
  const serve = createDictionaryHandler(async word => {
    assert.equal(word, 'run');
    count++;
    return success();
  }, () => time);
  const [first, second] = await Promise.all([call(serve, ' RUN '), call(serve, 'run')]);
  assert.equal(first.code, 200);
  assert.equal(second.code, 200);
  assert.equal(count, 1);
  assert.match(first.headers['Vercel-CDN-Cache-Control'], /s-maxage=86400/);
  time += 86000000;
  const cached = await call(serve, 'run');
  assert.deepEqual(cached.data.source.license, source.license);
  assert.match(cached.headers['Cache-Control'], /max-age=400$/);
  assert.equal(count, 1);
  time += 400000;
  await call(serve, 'RUN');
  assert.equal(count, 2);
});

test('missing words, malformed replies, outages, timeouts and network errors never enter the cache', async () => {
  for (const [status, response] of [
    [404, () => new Response('', { status: 404 })], [404, () => Response.json({ entries: [] })],
    [503, () => new Response('', { status: 500 })], [503, () => new Response('not JSON')],
    [503, () => Response.json({})], [503, () => { throw new DOMException('timeout', 'TimeoutError'); }],
    [503, () => { throw new TypeError('network'); }],
  ]) {
    let calls = 0;
    const serve = createDictionaryHandler(word => freeDictionary(word, () => ++calls === 1 ? response() : Response.json(payload)));
    const failure = await call(serve, 'run');
    assert.equal(failure.code, status);
    assert.equal(failure.headers['Cache-Control'], 'no-store');
    assert.equal((await call(serve, 'run')).code, 200);
  }
});

test('respect upstream Retry-After across words and throttle bursts without blocking cache hits', async () => {
  let time = 0;
  let calls = 0;
  const serve = createDictionaryHandler(word => freeDictionary(word, () => {
    if (++calls === 1) return new Response('', { status: 429, headers: { 'Retry-After': '90' } });
    return Response.json(payload);
  }), () => time);
  assert.equal((await call(serve, 'apple')).code, 429);
  time += 50000;
  assert.equal((await call(serve, 'run')).headers['Retry-After'], '40');
  assert.equal(calls, 1);
  time += 41000;
  assert.equal((await call(serve, 'run')).code, 200);
  const limited = createDictionaryHandler(success, () => time);
  for (let i = 0; i < 30; i++) assert.equal((await call(limited, 'w' + i)).code, 200);
  assert.equal((await call(limited, 'w30')).code, 429);
  assert.equal((await call(limited, 'w0')).code, 200);
  assert.equal((await call(limited, 'w30', 'GET', '127.0.0.2')).code, 200);
});

test('recent history caps at 20, shows five, moves, removes and clears even without persistent storage', t => {
  let stored;
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => stored, setItem: (_, data) => { stored = data; }, removeItem: () => { stored = undefined; },
  } });
  const history = recentSearches();
  for (let i = 0; i < 22; i++) history.add('word' + i);
  assert.equal(JSON.parse(stored).length, 20);
  history.add('Word19');
  assert.deepEqual(recentSearches().latest(), ['Word19', 'word21', 'word20', 'word18', 'word17']);
  history.remove('word19');
  assert.equal(history.latest()[0], 'word21');
  history.clear();
  assert.equal(stored, undefined);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw Error('blocked'); } });
  const memory = recentSearches();
  memory.add('word');
  assert.deepEqual(memory.latest(), ['word']);
  memory.clear();
  assert.deepEqual(memory.latest(), []);
});
