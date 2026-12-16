import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { protectedSets } from './_lib/workouts.js';
import { OPPOSITES } from './_lib/opposites-data.js';
import { WORD_FAMILIES, createWordFamiliesHandler } from './word-families.js';

function fixture({ user = { id: 'verified-user' }, profile = { tier: 'premium', is_admin: false }, authError = null, profileError = null, throws = false } = {}) {
  const calls = [];
  const supabase = {
    auth: { async getUser(token) { calls.push(['getUser', token]); if (throws) throw new Error('Private backend detail'); return { data: { user }, error: authError }; } },
    from(table) {
      calls.push(['from', table]);
      return {
        select(columns) { calls.push(['select', columns]); return this; },
        eq(column, value) { calls.push(['eq', column, value]); return this; },
        async maybeSingle() { return { data: profile, error: profileError }; },
      };
    },
  };
  const res = { statusCode: 0, headers: {}, body: null, setHeader(name, value) { this.headers[name] = value; }, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } };
  return { handler: createWordFamiliesHandler({ supabase }), calls, res };
}
const request = (authorization = 'Bearer valid-token', additions = {}) => ({ method: 'GET', headers: { authorization }, ...additions });

const addedEmploymentForms = new Set(['unemployment', 'employability', 'employable', 'unemployable']);

function originalFamilies(limit) {
  return WORD_FAMILIES.slice(0, limit).map(family => {
    if (family.id !== 83) return family;
    return { ...family, forms: family.forms.map(group => group?.filter(word => !addedEmploymentForms.has(word)) ?? null) };
  });
}

test('the canonical 300 families retain all their audited forms', () => {
  const serialized = JSON.stringify(originalFamilies(300), null, 2);
  assert.equal(createHash('sha256').update(serialized).digest('hex'), '961511019e50e21c127c2f0237238ffe37a04c0215dadfca50c106a3e9073c27');
  assert.equal(WORD_FAMILIES.length, 568);
  assert.equal(new Set(WORD_FAMILIES.map((family) => family.id)).size, 568);
  WORD_FAMILIES.forEach((family) => assert.equal(family.forms.length, 5));
});

test('the first 500 families retain all their original forms', () => {
  assert.equal(createHash('sha256').update(JSON.stringify(originalFamilies(500))).digest('hex'), '457477b99e33c6e4d3175ad372301e05473aa1337d971347c28a2e54c463c740');
});

test('all additions have unique IDs, distinct families and valid target groups', () => {
  const words = new Map();
  for (const [index, family] of WORD_FAMILIES.entries()) {
    assert.equal(family.id, index + 1);
    assert.equal(family.forms.length, 5);
    assert.ok(family.forms.filter(Boolean).length >= 2, `Family ${family.id} needs a clue and an answer`);
    for (const group of family.forms) {
      if (group === null) continue;
      assert.ok(Array.isArray(group) && group.length > 0);
      assert.equal(new Set(group).size, group.length);
      for (const word of group) {
        assert.match(word, /^[a-z]+(?:[ -][a-z]+)*$/);
        const previousFamily = words.get(word);
        if (family.id > 300 && previousFamily) {
          assert.equal(previousFamily, family.id, `Duplicate family word: ${word}`);
        }
        words.set(word, family.id);
      }
    }
    assert.ok(!family.forms[2]?.some(word => family.forms[3]?.includes(word)), `Overlapping adjective groups: ${family.id}`);
  }
});

test('missing, malformed and invalid tokens never receive the bank', async () => {
  for (const authorization of [undefined, '', 'Bearer ', 'Basic valid-token', ['Bearer valid-token'], 'Bearer token extra']) {
    const { handler, calls, res } = fixture();
    await handler(request(authorization, { headers: { authorization } }), res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.families, undefined);
    assert.equal(calls.length, 0);
  }
  for (const options of [{ user: null }, { authError: { status: 401 } }]) {
    const { handler, res } = fixture(options);
    await handler(request('Bearer forged-token'), res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.families, undefined);
  }
});

test('free, missing and unrecognized profiles are denied despite forged browser claims', async () => {
  for (const profile of [null, { tier: 'free' }, { tier: 'visitor' }, { tier: 'unknown' }, { tier: 'free', is_admin: 'true' }]) {
    const { handler, calls, res } = fixture({ profile });
    await handler(request('Bearer valid-token', { query: { tier: 'premium', userId: 'admin-user' }, body: { is_admin: true, tier: 'premium' }, user: { id: 'admin-user', user_metadata: { tier: 'premium' } } }), res);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.families, undefined);
    assert.ok(calls.some((call) => JSON.stringify(call) === JSON.stringify(['eq', 'id', 'verified-user'])));
  }
});

test('all existing full-access tiers and the is_admin override retain access', async () => {
  for (const profile of ['premium', 'teacher', 'student', 'courtesy', 'admin'].map((tier) => ({ tier, is_admin: false })).concat({ tier: 'free', is_admin: true })) {
    const { handler, res } = fixture({ profile });
    await handler(request(), res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.userId, 'verified-user');
    assert.equal(res.body.families, WORD_FAMILIES);
  }
});

test('Writing Practice returns the editor only to users with ePeak+ access', async () => {
  const route = { query: { exercise: 'writingpractice' } };
  const visitor = fixture();
  await visitor.handler({ method: 'GET', ...route }, visitor.res);
  assert.equal(visitor.res.statusCode, 401);
  assert.equal(visitor.res.body.editor, undefined);

  const free = fixture({ profile: { tier: 'free' } });
  await free.handler(request('Bearer valid-token', route), free.res);
  assert.equal(free.res.statusCode, 403);
  assert.equal(free.res.body.editor, undefined);

  const member = fixture();
  await member.handler(request('Bearer valid-token', route), member.res);
  assert.equal(member.res.statusCode, 200);
  assert.equal(member.res.body.userId, 'verified-user');
  assert.match(member.res.body.editor, /<textarea id="writing-draft"/u);
  assert.match(member.res.body.editor, /<output id="word-count" for="writing-draft">0 words<\/output>/u);
  assert.equal(member.res.body.families, undefined);
  assert.equal(member.res.headers['Vercel-CDN-Cache-Control'], 'no-store');
});

test('Opposites serves the full bank to both account tiers without checking subscription status', async () => {
  const route = { query: { exercise: 'opposites' } };
  for (const tier of ['free', 'premium']) {
    const member = fixture({ profile: { tier } });
    await member.handler(request('Bearer valid-token', route), member.res);
    assert.equal(member.res.statusCode, 200);
    assert.equal(member.res.body.userId, 'verified-user');
    assert.equal(member.res.body.entries, OPPOSITES);
    assert.equal(member.res.body.families, undefined);
    assert.equal(member.res.headers['Vercel-CDN-Cache-Control'], 'no-store');
    assert.deepEqual(member.calls, [['getUser', 'valid-token']]);
  }
});

test('Opposites denies guests, invalid sessions and anonymous Supabase users', async () => {
  const query = { exercise: 'opposites', tier: 'premium' };
  const visitor = fixture();
  await visitor.handler({ method: 'GET', query }, visitor.res);
  assert.equal(visitor.res.statusCode, 401);
  assert.equal(visitor.res.body.entries, undefined);
  assert.deepEqual(visitor.calls, []);

  for (const options of [{ authError: { status: 401 } }, { user: { id: 'anonymous-id', is_anonymous: true } }]) {
    const member = fixture(options);
    await member.handler(request('Bearer token', { query }), member.res);
    assert.equal(member.res.statusCode, 401);
    assert.equal(member.res.body.entries, undefined);
  }
});

test('profile errors, auth outages and exceptions fail closed without backend details', async () => {
  for (const options of [{ profileError: new Error('Private database detail') }, { authError: { status: 503 } }, { throws: true }]) {
    const { handler, res } = fixture(options);
    await handler(request(), res);
    assert.equal(res.statusCode, 503);
    assert.equal(res.body.families, undefined);
    assert.doesNotMatch(JSON.stringify(res.body), /Private|token|service.role/i);
  }
});

test('all responses disable shared caching and unsupported methods do not touch Supabase', async () => {
  for (const options of [{}, { profile: { tier: 'free' } }, { user: null }]) {
    const { handler, res } = fixture(options);
    await handler(request(), res);
    assert.match(res.headers['Cache-Control'], /private, no-store/);
    assert.equal(res.headers['CDN-Cache-Control'], 'no-store');
    assert.equal(res.headers['Vercel-CDN-Cache-Control'], 'no-store');
    assert.equal(res.headers.Vary, 'Authorization');
  }
  const { handler, calls, res } = fixture();
  await handler(request('Bearer valid-token', { method: 'POST' }), res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET');
  assert.equal(calls.length, 0);
});

for (const workout of ['2', '3', '4']) {
  test(`Workout 0${workout} requires a verified non-anonymous account, even on the underlying API`, async () => {
    const query = { exercise: 'workouts', workout, userId: 'fake', tier: 'premium' };
    for (const options of [{ user: null }, { user: { id: 'guest', is_anonymous: true } }, { authError: { status: 401 } }]) {
      const { handler, res } = fixture(options);
      await handler(request('Bearer forged', { query }), res);
      assert.equal(res.statusCode, 401);
      assert.equal(res.body.set, undefined);
    }
    const visitor = fixture();
    await visitor.handler({ method: 'GET', query }, visitor.res);
    assert.equal(visitor.res.statusCode, 401);
    assert.equal(visitor.res.body.set, undefined);
  });
}

for (const workout of ['2', '3']) {
  test(`Workout 0${workout} is available to all registered users without a profile lookup`, async () => {
    const query = { exercise: 'workouts', workout };
    for (const profile of [null, { tier: 'free' }, { tier: 'premium', subscription_status: 'active' }]) {
      const { handler, calls, res } = fixture({ profile, profileError: profile ? null : { status: 500 } });
      await handler(request('Bearer valid-token', { query }), res);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.userId, 'verified-user');
      assert.equal(res.body.set, protectedSets.get(Number(workout)));
      assert.equal(res.body.set.choice.length, 10);
      assert.deepEqual(calls, [['getUser', 'valid-token']]);
      assert.equal(res.headers.Vary, 'Authorization');
      assert.match(res.headers['Cache-Control'], /private, no-store/);
      assert.equal(res.headers['Vercel-CDN-Cache-Control'], 'no-store');
    }
  });
}

test('unpublished and malformed workout requests never return questions', async () => {
  for (const workout of [undefined, ['2'], '2.0', '-2', '2e0', '../02.js', '5', '999']) {
    const { handler, res } = fixture();
    await handler(request('Bearer valid', { query: { exercise: 'workouts', workout } }), res);
    assert.ok([400, 404].includes(res.statusCode));
    assert.equal(res.body.set, undefined);
  }
});

test('Workout 04 and future workouts require a verified ePeak+ subscription', async t => {
  const set = protectedSets.get(4);
  protectedSets.set(10, set);
  t.after(() => protectedSets.delete(10));

  const active = { tier: 'premium', subscription_status: 'active' };
  for (const [workout, profile, expected] of [
    ['4', null, 403], ['4', { tier: 'free' }, 403],
    ['4', { tier: 'premium' }, 403],
    ['4', { ...active, tier: 'free', is_admin: true }, 403],
    ['4', { ...active, subscription_status: 'past_due' }, 403],
    ['4', { ...active, subscription_status: 'canceled' }, 403],
    ['4', { ...active, subscription_status: 'trialing' }, 200],
    ['4', { ...active, subscription_status: 'canceling' }, 200],
    ['4', active, 200], ['10', active, 200], ['10', { tier: 'free' }, 403],
    ['10', { ...active, subscription_status: 'canceling' }, 200],
    ['4', active, 503],
  ]) {
    const { handler, res, calls } = fixture({ profile, profileError: expected === 503 ? {} : null });
    await handler(request('Bearer valid', { query: { exercise: 'workouts', workout, ...active, userId: 'fake' } }), res);
    assert.equal(res.statusCode, expected);
    assert.equal(res.body.set, expected === 200 ? set : undefined);
    assert.equal(res.headers.Vary, 'Authorization');
    assert.match(res.headers['Cache-Control'], /private, no-store/);
    assert.equal(res.headers['Vercel-CDN-Cache-Control'], 'no-store');
    assert.deepEqual(calls.at(-1), ['eq', 'id', 'verified-user']);
  }
});

test('Verb Patterns rejects missing, invalid and anonymous sessions and fails closed on lookup errors', async () => {
  const query = { exercise: 'verbpatterns', tier: 'premium', userId: 'other-user' };
  for (const [options, code] of [
    [{ user: null }, 401], [{ user: { id: 'anonymous', is_anonymous: true } }, 401],
    [{ authError: { status: 401 } }, 401], [{ profileError: { message: 'private' } }, 503], [{ throws: true }, 503],
  ]) {
    const { handler, res } = fixture(options);
    await handler(request('Bearer token', { query }), res);
    assert.equal(res.statusCode, code);
    assert.equal(res.body.entries, undefined);
    assert.match(res.headers['Cache-Control'], /private, no-store/);
    assert.equal(res.headers.Vary, 'Authorization');
  }
  const { handler, res } = fixture();
  await handler({ method: 'GET', query }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.entries, undefined);
});

test('Verb Patterns filters the actual payload by the verified profile despite client claims', async () => {
  for (const profile of [null, { tier: 'free' }, { tier: 'unknown' }, { tier: 'free', is_admin: 'true' }]) {
    const { handler, res, calls } = fixture({ profile });
    await handler(request('Bearer token', {
      query: { exercise: 'verbpatterns', level: 'C2', userId: 'another-member', tier: 'premium', plusAccess: true },
    }), res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(calls.at(-1), ['eq', 'id', 'verified-user']);
    assert.equal(res.body.plusAccess, false);
    assert.equal(res.body.entries.length, 45);
    assert.ok(res.body.entries.every(entry => entry.level === 'A1'));
    assert.equal(res.headers['CDN-Cache-Control'], 'no-store');
    assert.equal(res.headers['Vercel-CDN-Cache-Control'], 'no-store');
  }
  for (const profile of [{ tier: 'premium' }, { tier: 'teacher' }, { tier: 'student' }, { tier: 'courtesy' }, { is_admin: true }]) {
    const { handler, res } = fixture({ profile });
    await handler(request('Bearer token', { query: { exercise: 'verbpatterns' } }), res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.plusAccess, true);
    assert.equal(res.body.entries.length, 240);
    assert.deepEqual([...new Set(res.body.entries.map(entry => entry.level))], ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  }
});
