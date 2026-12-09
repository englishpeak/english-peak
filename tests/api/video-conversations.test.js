import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import wordFamilies, { createWordFamiliesHandler } from '../../api/word-families.js';

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
  };
}

async function requestLesson(lesson, { token = 'valid-token', profile = { tier: 'premium' }, isAnonymous = false } = {}) {
  const supabase = {
    auth: {
      async getUser(value) {
        return value === 'valid-token'
          ? { data: { user: { id: 'verified-user', is_anonymous: isAnonymous } } }
          : { error: { status: 401 } };
      },
    },
    from(table) {
      assert.equal(table, 'profiles');
      return {
        select(columns) { assert.equal(columns, 'tier,is_admin'); return this; },
        eq(column, value) { assert.deepEqual([column, value], ['id', 'verified-user']); return this; },
        async maybeSingle() { return { data: profile }; },
      };
    },
  };
  const res = response();
  await createWordFamiliesHandler({ supabase })({
    method: 'GET',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    query: { exercise: 'videoconversations', lesson, userId: 'forged-user', tier: 'premium' },
  }, res);
  return res;
}

test('both protected responses deny guests, anonymous accounts and free accounts', async () => {
  for (const lesson of [undefined, '1']) {
    for (const [options, expected] of [
      [{ token: null }, 401], [{ token: 'invalid-token' }, 401], [{ isAnonymous: true }, 401],
      [{ profile: null }, 403], [{ profile: { tier: 'free', subscription_status: 'cancelled' } }, 403],
    ]) {
      const res = await requestLesson(lesson, options);
      assert.equal(res.statusCode, expected);
      assert.deepEqual(Object.keys(res.body), ['error']);
      assert.equal(res.headers['Vercel-CDN-Cache-Control'], 'no-store');
    }
  }
});

test('eligible accounts receive catalogue metadata and the complete Traction lesson', async () => {
  const catalog = await requestLesson();
  assert.equal(catalog.statusCode, 200);
  assert.deepEqual(catalog.body, {
    userId: 'verified-user',
    conversations: [{
      id: 1, title: 'Traction', level: 'B2–C1', filmDuration: '5 minutes',
      topics: ['First dates', 'first impressions', 'humour', 'prejudice', 'double standards'],
      thumbnail: 'https://i.ytimg.com/vi/Nl93cPDVp4g/hqdefault.jpg',
    }],
  });
  for (const profile of ['premium', 'teacher', 'student', 'courtesy', 'admin'].map(tier => ({ tier })).concat({ tier: 'free', is_admin: true })) {
    const res = await requestLesson('1', { profile });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.userId, 'verified-user');
    const { lesson } = res.body;
    assert.equal(lesson.title, 'Traction');
    assert.equal(lesson.source, 'Omeleto');
    assert.equal(lesson.videoId, 'Nl93cPDVp4g');
    assert.equal(lesson.warmUp.length, 4);
    assert.equal(lesson.vocabulary.length, 10);
    assert.ok(lesson.vocabulary.every(item => item.expression && item.definition && item.example));
    assert.equal(lesson.discussion.length, 10);
  }
});

test('missing or invalid lesson IDs return an error after access is verified', async () => {
  assert.equal((await requestLesson('2')).statusCode, 404);
  assert.equal((await requestLesson('01')).statusCode, 400);
  assert.equal((await requestLesson(['1', '2'])).statusCode, 400);
  assert.equal((await requestLesson('2', { profile: { tier: 'free' } })).statusCode, 403);
});

test('direct page responses use the shared shell and carry no protected lesson content', async () => {
  const index = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
  const config = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));
  assert.doesNotMatch(index, /videoconversations/i);
  assert.equal(config.functions['api/word-families.js'].includeFiles, 'index.html');
  const shellRoutes = config.rewrites.filter(route => route.destination === '/api/word-families?exercise=videoconversations-shell');
  for (const path of ['/videoconversations', '/videoconversations/1']) {
    const route = shellRoutes.find(({ source }) => new RegExp(`^${source.replace(':id', '')}$`).test(path));
    assert.ok(route, `missing rewrite for ${path}`);
    const res = response();
    await wordFamilies({ method: 'GET', query: { exercise: 'videoconversations-shell' } }, res);
    assert.equal(res.statusCode, 200);
    assert.match(res.headers['Content-Type'], /^text\/html/);
    assert.match(res.body, /<head>\s*<base href="\/">/);
    assert.match(res.body, /<script type="module" src="\/videoconversations\/app\.js"><\/script>/);
    assert.doesNotMatch(res.body, /Nl93cPDVp4g|What makes a good first date\? Describe/);
    assert.equal(res.body.slice(res.body.indexOf('</head>')), index.slice(index.indexOf('</head>')));
  }
});
