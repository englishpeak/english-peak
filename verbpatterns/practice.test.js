import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { VERB_PATTERNS as bank } from '../api/_lib/verbpatterns-data.js';
import { LEVELS, PATTERNS, PracticeSession } from './session.js';
import { practice, verbList } from './view.js';

test('the audited pilot preserves all 60 sentences, levels and exact keys', () => {
  const pilot = bank.slice(0, 60);
  const keys = pilot.map(({ verb, level, template, answers }) => [verb, level, template, answers]);
  assert.equal(createHash('sha256').update(JSON.stringify(keys)).digest('hex'),
    '0d6662cce9f33d5d4d163a0b7a39baa2cd82012852fe4612efff880b3388ac7a');
  assert.deepEqual(pilot.filter(item => item.comparison).map(item => item.verb),
    ['forget', 'remember', 'stop', 'try', 'have', 'regret', 'mean', 'go on']);
});

test('the full bank has 300 distinct verbs and sentences across all six levels', () => {
  assert.equal(bank.length, 300);
  for (const key of ['id', 'verb', 'template']) {
    assert.equal(new Set(bank.map(item => item[key])).size, bank.length, key);
  }
  assert.deepEqual(LEVELS.map(level => bank.filter(item => item.level === level).length), [55, 55, 55, 45, 45, 45]);
  for (const entry of bank) {
    assert.ok(Object.keys(entry.answers).length, entry.verb);
    assert.match(entry.verb, /^[a-z]+( [a-z]+)*$/);
    assert.ok(entry.note && entry.complement);
    assert.equal(entry.template.split('________').length, 2);
    assert.match(entry.category, /^[A-D]$/);
    if (['B2', 'C1', 'C2'].includes(entry.level)) assert.ok(entry.definition);
    if (entry.comparison) assert.equal(entry.comparison.length, 2);
  }
});

test('the third block accepts every alternative for sentences with two valid forms', () => {
  const alternatives = bank.slice(120, 180).filter(entry => Object.keys(entry.answers).length > 1);
  assert.deepEqual(Object.fromEntries(alternatives.map(entry => [entry.verb, entry.answers])), {
    'listen to': { base: 'read', gerund: 'reading' },
    go: { gerund: 'shopping', infinitive: 'to shop' },
    feel: { base: 'shake', gerund: 'shaking' },
    dare: { base: 'question', infinitive: 'to question' },
    disdain: { infinitive: 'to mingle', gerund: 'mingling' },
  });
});

test('the fourth block adds ten verbs per level and accepts both forms where appropriate', () => {
  const additions = bank.slice(180, 240);
  for (const level of LEVELS) {
    assert.equal(additions.filter(entry => entry.level === level).length, 10, level);
  }
  const alternatives = additions.filter(entry => Object.keys(entry.answers).length > 1);
  assert.deepEqual(Object.fromEntries(alternatives.map(entry => [entry.verb, entry.answers])), {
    sit: { gerund: 'watching', infinitive: 'to watch' },
    'take turns': { gerund: 'feeding', infinitive: 'to feed' },
    'cannot stand': { gerund: 'seeing', infinitive: 'to see' },
    overhear: { base: 'discuss', gerund: 'discussing' },
    propose: { gerund: 'extending', infinitive: 'to extend' },
  });
});

test('the fifth block adds ten verbs per level and accepts each valid alternative', () => {
  const additions = bank.slice(240, 300);
  for (const level of LEVELS) {
    assert.equal(additions.filter(entry => entry.level === level).length, 10, level);
  }
  const alternatives = additions.filter(entry => Object.keys(entry.answers).length > 1);
  assert.deepEqual(Object.fromEntries(alternatives.map(entry => [entry.verb, entry.answers])), {
    'look at': { base: 'jump', gerund: 'jumping' },
    'stay up': { gerund: 'watching', infinitive: 'to watch' },
    bother: { gerund: 'washing', infinitive: 'to wash' },
    observe: { base: 'spin', gerund: 'spinning' },
    'rely on': { infinitive: 'to water', gerund: 'watering' },
    witness: { base: 'break', gerund: 'breaking' },
  });
});

test('each choice shows its full form above its label before the learner answers', () => {
  for (const entry of bank) {
    const html = practice(new PracticeSession([entry]), null);
    const buttons = [...html.matchAll(/<button data-pattern="([^"]+)"[^>]*>\s*<span class="vp-form">([^<]+)<\/span>\s*<span class="vp-pattern">([^<]+)<\/span>/g)];
    assert.deepEqual(buttons.map(match => match.slice(1)), [
      ['base', entry.complement, 'Base form'],
      ['infinitive', 'to ' + entry.complement, 'To-infinitive'],
      ['gerund', entry.forms.gerund, '-ing form'],
    ], entry.verb);
    assert.match(entry.forms.gerund, /ing\b/);
    assert.doesNotMatch(html, /vp-right|vp-wrong/);
  }
  const forms = verb => bank.find(entry => entry.verb === verb).forms;
  assert.deepEqual(forms('love'), { base: 'cook', infinitive: 'to cook', gerund: 'cooking' });
  assert.deepEqual(forms('hate'), { base: 'wake up', infinitive: 'to wake up', gerund: 'waking up' });
  assert.deepEqual(forms('resent'), { base: 'be treated', infinitive: 'to be treated', gerund: 'being treated' });
  assert.equal(forms('hope').gerund, 'seeing');
  assert.equal(forms('would like').gerund, 'having');
});

test('all choices follow the sentence key and only correct ones reveal notes and alternatives', () => {
  for (const entry of bank) {
    for (const pattern of Object.keys(PATTERNS)) {
      const session = new PracticeSession([entry]);
      const valid = Object.hasOwn(entry.answers, pattern);
      assert.equal(session.answer(pattern), valid);
      const html = practice(session, null);
      assert.equal(html.includes('Grammar note'), valid);
      assert.equal(html.includes('Meaning changes'), valid && Boolean(entry.comparison));
      assert.equal(html.includes('Also correct'), valid && Object.keys(entry.answers).length > 1);
      assert.equal(html.includes('vp-blank'), !valid);
      assert.equal(html.match(/class="vp-right"/g)?.length ?? 0, valid ? Object.keys(entry.answers).length : 0);
      if (valid) {
        assert.equal(entry.forms[pattern], entry.answers[pattern]);
        assert.doesNotMatch(entry.template.replace('________', entry.answers[pattern]), /\bto to\b/i);
        assert.ok(html.includes(`aria-label="${entry.forms[pattern]}, ${PATTERNS[pattern]}, correct"`));
        assert.ok(html.includes(entry.note));
        assert.ok(html.includes(entry.template.replace('________', '<strong>' + entry.answers[pattern] + '</strong>')));
        const sentences = html.split('class="vp-sentences"')[1].split('</div>')[0];
        const words = [...sentences.matchAll(/<p>[^<]*<strong>([^<]+)<\/strong>[^<]*<\/p>/g)].map(match => match[1]);
        assert.deepEqual(words, [entry.answers[pattern], ...Object.values(entry.answers).filter(text => text !== entry.answers[pattern])]);
      } else {
        assert.equal(session.summary.total, 0);
        assert.equal(session.missed.has(entry.id), true);
        assert.ok(!html.includes(entry.note));
      }
    }
  }
});

test('levels, search and manual navigation stay confined to the current pool', () => {
  const free = new PracticeSession(bank.filter(entry => entry.level === 'A1'), ['C2']);
  assert.deepEqual(free.levels, ['A1']);
  assert.equal(free.toggle('A1'), false);
  assert.equal(free.toggle('B2'), false);
  free.jump('stop');
  assert.equal(free.current.level, 'A1');
  assert.equal(practice(free, null).match(/unlock with ePeak/g).length, 5);

  const session = new PracticeSession(bank);
  for (const level of ['A1', 'A2', 'C1', 'C2']) session.toggle(level);
  assert.deepEqual(session.levels, ['B1', 'B2']);
  assert.equal(session.pool.length, 100);
  const list = verbList(session);
  assert.ok(list.indexOf('admit') < list.indexOf('afford'));
  assert.equal(list.match(/data-verb=/g).length, 100);
  assert.equal(list.match(/aria-current="true"/g).length, 1);
  assert.doesNotMatch(list, /to hire|suggested|C1|data-pattern/);
  assert.equal(verbList(session, ' SUGG ').match(/data-verb=/g).length, 1);
  session.jump('mean');
  assert.equal(session.answer('infinitive'), false);
  session.jump('risk');
  session.previous();
  assert.equal(session.current.verb, 'mean');
  session.toggle('B1');
  assert.equal(session.current.level, 'B2');
  session.toggle('B1');
  session.jump('mean');
  assert.equal(session.answer('gerund'), true);
  assert.equal(session.summary.retries, 1);
  assert.equal(verbList(session).match(/Answered/g).length, 1);
});

test('shuffle visits every unseen verb before returning to skipped prompts', () => {
  const session = new PracticeSession(bank, ['C1', 'C2']);
  const seen = new Set();
  for (let index = 0; index < session.pool.length; index++) {
    seen.add(session.current.id);
    session.shuffle();
  }
  assert.equal(seen.size, 90);
  assert.equal(session.summary.total, 0);
});

test('next and shuffle skip completed entries, retain the chosen form and count each verb once', () => {
  const session = new PracticeSession(bank);
  session.jump('continue');
  session.answer('base');
  session.next();
  assert.equal(session.current.verb, 'continue');
  session.answer('gerund');
  session.answer('infinitive');
  assert.equal(session.answered.get('continue'), 'gerund');
  session.shuffle();
  assert.notEqual(session.current.verb, 'continue');
  const seen = new Set(['continue']);
  while (session.remaining.length) {
    const { id, answers } = session.current;
    assert.ok(!seen.has(id));
    seen.add(id);
    if (id === 'forget') session.answer('gerund');
    session.answer(Object.keys(answers)[0]);
    session.next();
  }
  assert.equal(seen.size, 300);
  assert.deepEqual(session.summary, { total: 300, first: 298, retries: 2, accuracy: 99 });
  assert.match(practice(session, null), /Session summary/);
  const review = session.review();
  assert.deepEqual(review.pool.map(item => item.verb).sort(), ['continue', 'forget']);
  assert.equal(review.summary.total, 0);
  review.answer('infinitive');
  review.next();
  review.answer('infinitive');
  assert.deepEqual(review.summary, { total: 2, first: 2, retries: 0, accuracy: 100 });
  assert.equal(review.review(), null);
  assert.equal(session.summary.retries, 2);
});

test('both URLs use the main shell and the bank stays out of static assets', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const { rewrites } = JSON.parse(read('../vercel.json'));
  for (const source of ['/verbpatterns', '/verbpatterns/']) {
    assert.ok(rewrites.some(rule => rule.source === source && rule.destination === '/index.html'));
  }
  assert.ok(rewrites.some(rule => rule.source === '/api/verbpatterns' && rule.destination === '/api/word-families?exercise=verbpatterns'));
  const shell = read('../index.html');
  assert.match(shell, /<h2>General English<\/h2>[^]*?href="\/verbpatterns"[^]*?<h2>Business<\/h2>/);
  assert.match(shell, /<section class="exercise-screen" id="exercise-verbpatterns"/);
  assert.doesNotMatch(shell, /frame-verbpatterns/);
  const client = [shell, read('app.js'), read('session.js'), read('view.js')].join('');
  for (const entry of bank) {
    assert.ok(!client.includes(entry.template));
    assert.ok(!client.includes(entry.note));
  }
});
