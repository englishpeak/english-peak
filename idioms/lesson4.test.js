import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { IDIOM_LESSON_CONTENT } from '../api/idioms.js';
import { IDIOM_LESSONS } from './catalog.js';

// These known inflections cover the published idioms. Extend for new verbs;
// normalisation supplements editorial review rather than inferring synonyms.
const verbs = Object.fromEntries([
  'be is are was were been being', 'break breaks broke broken breaking',
  'hit hits hitting', 'cost costs costing', 'spill spills spilled spilt spilling',
  'bite bites bit bitten biting', 'call calls called calling',
  'pull pulls pulled pulling', 'beat beats beaten beating',
  'cut cuts cutting', 'get gets got gotten getting', 'go goes went gone going',
  'throw throws threw thrown throwing', 'take takes took taken taking',
  'burn burns burned burnt burning', 'read reads reading',
  'keep keeps kept keeping', 'miss misses missed missing',
  'jump jumps jumped jumping', 'see sees saw seen seeing',
  'draw draws drew drawn drawing', 'make makes made making',
  'play plays played playing', 'leave leaves left leaving',
  'give gives gave given giving', 'put puts putting', 'let lets letting',
  'sweep sweeps swept sweeping', 'stick sticks stuck sticking',
  'move moves moved moving',
  'clear clears cleared clearing', 'rub rubs rubbed rubbing',
  'set sets setting', 'speak speaks spoke spoken speaking',
  'think thinks thought thinking', 'drop drops dropped dropping',
  'have has had having', 'pick picks picked picking',
  'wear wears wore worn wearing', 'sleep sleeps slept sleeping',
  'cross crosses crossed crossing', 'come comes came coming',
  'meet meets met meeting', 'foot foots footed footing',
  'buy buys bought buying', 'fly flies flew flown flying',
  'pinch pinches pinched pinching',
].flatMap(group => {
  const [lemma, ...forms] = group.split(' ');
  return forms.map(form => [form, lemma]);
}));

function normaliseIdiom(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[’']/g, '')
    .replace(/\bher(?= (?:leg|chest|chin|court|bridges|wires|foot|mouth|guns|tongue|own|plate|feet)\b)/g, 'possessive')
    .replace(/\b(?:someones|ones|my|your|his|its|our|their)\b/g, 'possessive')
    .replace(/\b(?:someone|somebody|i|me|you|he|him|she|her|we|us|they|them)\b/g, 'person')
    .replace(/\b(?:something|it|everything)\b/g, 'thing')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/)
    .map(word => verbs[word] || word).join(' ').replace(/^(?:(?:to|be) )+/, '')
    .replace(/^buy (?:person )?(?:some )?time$/, 'buy time');
}

test('all published idioms remain unique across lessons, pronouns and known verb forms', () => {
  const seen = new Map();
  for (const lesson of IDIOM_LESSONS.filter(item => item.published)) {
    for (const item of IDIOM_LESSON_CONTENT[lesson.id]) {
      const key = normaliseIdiom(item.idiom);
      assert.ok(!seen.has(key),
        `Duplicate "${item.idiom}" in Lesson ${lesson.id}; already in Lesson ${seen.get(key)}`);
      seen.set(key, lesson.id);
    }
  }
  assert.equal(seen.size, IDIOM_LESSONS.filter(item => item.published).length * 10);
});

test('duplicate detection catches pronoun and verb variants without merging distinct idioms', () => {
  for (const [original, variant] of [
    ['Break the ice', 'Broke the ice!'],
    ['The ball is in your court', 'The ball was in their court'],
    ["Pull someone's leg", 'Pulling my leg'],
    ['Get cold feet', 'Got cold feet'],
    ['Go the extra mile', 'Going the extra mile'],
    ['Throw in the towel', 'Threw in the towel'],
    ['Take it with a grain of salt', 'Took it with a grain of salt'],
    ['Keep someone in the loop', 'Kept me in the loop'],
    ['Keep someone in the loop', 'Keeping her in the loop'],
    ['Get something off your chest', 'Getting it off his chest'],
    ['See eye to eye', 'Saw eye to eye'],
    ['Keep your chin up', 'Kept her chin up'],
    ['Draw the line', 'Drawing the line'],
    ['Make ends meet', 'Made ends meet'],
    ['Go with the flow', 'Went with the flow'],
    ['Break even', 'Broke even'],
    ['Play it by ear', 'Played it by ear'],
    ['Leave no stone unturned', 'Left no stone unturned'],
    ['Get out of hand', 'Got out of hand'],
    ['Give someone the benefit of the doubt', 'Gave her the benefit of the doubt'],
    ['Put all your eggs in one basket', 'Putting all my eggs in one basket'],
    ['Let sleeping dogs lie', 'Letting sleeping dogs lie'],
    ['Sweep something under the rug', 'Swept it under the rug'],
    ['Get your wires crossed', 'Got our wires crossed'],
    ['Take the plunge', 'Took the plunge'],
    ['Throw someone under the bus', 'Threw him under the bus'],
    ['Keep a straight face', 'Kept a straight face'],
    ['Go down a rabbit hole', 'Went down a rabbit hole'],
    ['Get the short end of the stick', 'Getting the short end of the stick'],
    ['Put your foot in your mouth', 'Putting her foot in her mouth'],
    ['Stick to your guns', 'Stuck to their guns'],
    ['Move the goalposts', 'Moving the goalposts'],
    ['Clear the air', 'Cleared the air'],
    ['Give someone a heads-up', 'Gave them a heads up'],
    ['Rub someone the wrong way', 'Rubbed him the wrong way'],
    ['On the tip of your tongue', 'On the tip of her tongue'],
    ['Set the record straight', 'Setting the record straight'],
    ['Speak of the devil', 'Speaking of the devil'],
    ['Pull your own weight', 'Pulled her own weight'],
    ['Drop the ball', 'Dropped the ball'],
    ['Have a lot on your plate', 'Had a lot on her plate'],
    ['Pick up the slack', 'Picked up the slack'],
    ['Wear many hats', 'Wore many hats'],
    ['Think on your feet', 'Thought on her feet'],
    ['Sleep on it', 'Slept on it'],
    ['Cross that bridge when you come to it', 'Crossed that bridge when she came to it'],
    ['Meet someone halfway', 'Met us halfway'],
    ['Foot the bill', 'Footed the bill'],
    ['Buy some time', 'Bought us time'],
    ['Time flies', 'Time flew'],
    ['Pinch pennies', 'Pinching pennies'],
  ]) {
    assert.equal(normaliseIdiom(original), normaliseIdiom(variant));
  }
  assert.notEqual(normaliseIdiom('On the same page'), normaliseIdiom('See eye to eye'));
  assert.notEqual(normaliseIdiom('Once in a blue moon'), normaliseIdiom('Out of the blue'));
  assert.notEqual(normaliseIdiom('Get the ball rolling'), normaliseIdiom('Drop the ball'));
});

for (const [lessonId, sequence] of [
  [4, ['C', 'A', 'D', 'B', 'A', 'C', 'B', 'D', 'A', 'B']],
  [5, ['D', 'C', 'A', 'B', 'D', 'A', 'C', 'B', 'C', 'D']],
  [6, ['C', 'A', 'D', 'B', 'C', 'A', 'D', 'B', 'D', 'C']],
]) {
  test(`Lesson ${lessonId} preserves the approved answer sequence and contains no answer markers`, () => {
    const items = IDIOM_LESSON_CONTENT[lessonId];
    assert.deepEqual(items.map(item => 'ABCD'[item.correct]), sequence);
    assert.doesNotMatch(JSON.stringify(items), /✅/);
  });
}

test('Lesson 4 and future lessons balance answers and avoid repeated or cyclic patterns', () => {
  for (const lesson of IDIOM_LESSONS.filter(item => item.published && item.id >= 4)) {
    const answers = IDIOM_LESSON_CONTENT[lesson.id].map(item => item.correct);
    const counts = [0, 1, 2, 3].map(answer => answers.filter(value => value === answer).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
    if (answers.length === 10) assert.deepEqual(counts.toSorted(), [2, 2, 3, 3]);
    assert.ok(!answers.some((value, i) => i >= 2 && value === answers[i - 1] && value === answers[i - 2]));
    assert.ok(!answers.every((value, i) => value === answers[i % 4]));
    for (const earlier of IDIOM_LESSONS.filter(item => item.published && item.id < lesson.id)) {
      assert.notDeepEqual(answers, IDIOM_LESSON_CONTENT[earlier.id].map(item => item.correct));
    }
  }
});

for (const lessonId of [7, 8, 9, 10]) {
  test(`Lesson ${lessonId} has ten complete items and A/B/C/D counts of 3/3/2/2`, () => {
    const items = IDIOM_LESSON_CONTENT[lessonId];
    assert.equal(items.length, 10);
    assert.equal(new Set(items.map(item => item.id)).size, 10);
    const counts = [0, 0, 0, 0];
    for (const item of items) {
      assert.ok(Number.isInteger(item.id) && item.id > 0);
      for (const field of ['idiom', 'question', 'spanish']) {
        assert.match(item[field], /\p{L}/u, `Item ${item.id} needs a nonempty ${field}`);
      }
      for (const field of ['options', 'examples']) {
        const values = item[field];
        assert.ok(Array.isArray(values) && values.length === 4, `"${item.idiom}" needs four ${field}`);
        assert.ok(values.every(value => typeof value === 'string' && /\p{L}/u.test(value)),
          `"${item.idiom}" needs nonempty ${field}`);
        const distinctValues = new Set(values.map(value => value.trim().toLowerCase().replace(/[.!?]+$/, '')));
        assert.equal(distinctValues.size, 4, `"${item.idiom}" needs distinct ${field}`);
      }
      assert.ok(Number.isInteger(item.correct) && item.correct >= 0 && item.correct < 4, item.idiom);
      counts[item.correct]++;
    }
    assert.deepEqual(counts, [3, 3, 2, 2]);
    assert.doesNotMatch(JSON.stringify(items), /✅/);
  });
}

for (const lesson of IDIOM_LESSONS.filter(item => item.published && item.id >= 4)) {
  const lessonId = lesson.id;
  test(`direct Lesson ${lessonId} access reuses sign-in, upgrade and verified practice flows`, async () => {
    const app = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
    const source = app.slice(app.indexOf('async function verifyAccess('), app.indexOf('async function refreshAccess('));
    for (const scenario of ['visitor', 'free', 'premium', 'expired', 'backend-error']) {
      const events = [];
      const signedIn = { access_token: 'session-token', user: { id: 'verified-user' } };
      const statusCode = { free: 403, premium: 200, expired: 401, 'backend-error': 503 }[scenario];
      const sandbox = {
        AbortController, generation: 0, controller: null, activeLessonId: null,
        verifiedUserId: null, checking: false, session: null, plusAccess: false,
        clearAccess() { events.push('clear'); },
        buildGrid() {}, closeModal() {}, status() {},
        signIn() { events.push('signIn'); },
        upgrade() { events.push('upgrade'); },
        showHome() { events.push('home'); },
        updateLocation(id) { events.push(['location', id]); },
        showPractice(lesson, items) { events.push(['practice', lesson.id, items]); },
        async fetch(url, options) {
          assert.equal(url, `/api/idioms?lesson=${lessonId}`);
          assert.equal(options.headers.Authorization, 'Bearer session-token');
          assert.equal(options.cache, 'no-store');
          const payload = { userId: 'verified-user', plusAccess: scenario === 'premium' };
          if (scenario === 'premium') Object.assign(payload, { lesson, items: IDIOM_LESSON_CONTENT[lessonId] });
          return { status: statusCode, ok: statusCode === 200, async json() { return payload; } };
        },
      };
      vm.runInNewContext(source, sandbox);
      await sandbox.verifyAccess(scenario === 'visitor' ? null : signedIn, lessonId);
      const practice = events.find(event => Array.isArray(event) && event[0] === 'practice');
      if (scenario === 'premium') {
        assert.equal(practice[1], lessonId);
        assert.equal(practice[2], IDIOM_LESSON_CONTENT[lessonId]);
        assert.ok(events.some(event => Array.isArray(event) && event[0] === 'location' && event[1] === lessonId));
      } else {
        assert.equal(practice, undefined);
        if (scenario === 'free') assert.ok(events.includes('upgrade'));
        if (['visitor', 'expired'].includes(scenario)) assert.ok(events.includes('signIn'));
      }
    }
  });
}
