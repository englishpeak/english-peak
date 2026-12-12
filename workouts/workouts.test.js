import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { createAttempt, formatTime, levels, nextAppearance, palette, prepareQuestions, sections, total, workouts } from './model.js';
import { setupAppearance } from './app.js';
import { feedback, library, questionBody, questionHeader, results } from './views.js';

const app = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
const { default: firstSet } = await workouts[0].load();
const questions = prepareQuestions(firstSet);

test('both direct routes use the ePeak shell without a dashboard or sidebar entry', () => {
  for (const path of ['/workouts', '/workouts/']) {
    assert.equal(config.rewrites.find(rule => rule.source === path)?.destination, '/index.html');
  }
  assert.match(app, /<section class="exercise-screen" id="exercise-workouts"/);
  assert.match(app, /if \(isWorkoutsRoute\(\)\) \{ openWorkouts\(\); return; \}/);
  const dashboard = app.slice(app.indexOf('<aside class="sidebar"'), app.indexOf('id="screen-downloads"'));
  assert.doesNotMatch(dashboard, /workout/i);
  assert.equal((library(workouts, () => true, {}).match(/data-start=/g) || []).length, workouts.length);
});

test('Workout 01 follows ITP access for guests, free accounts and full members', () => {
  const source = app.slice(app.indexOf('var ITP_TOTAL ='), app.indexOf('function getEpeakPlusPopupContent'));
  const access = app.slice(app.indexOf('function updateWorkoutAccess()'), app.indexOf('async function openWorkouts()'));
  for (const tier of ['visitor', 'free', 'premium', 'teacher', 'admin', 'student', 'courtesy']) {
    const user = tier === 'visitor' ? null : { id: tier };
    const sandbox = { _currentUser: user, workoutApp: { setAccess(id, allowed) {
      assert.equal(id, user?.id ?? null);
      assert.ok(allowed === null || allowed.includes(1));
      assert.equal(allowed?.length ?? 'all', { visitor: 3, free: 6 }[tier] ?? 'all');
    } } };
    vm.runInNewContext(`${source}\n${access}\ncurrentTier = '${tier}'; updateWorkoutAccess();`, sandbox);
  }
});

for (const workout of workouts) {
  test(`Workout ${workout.number} has 10/5/5 questions, balanced choices and five of each level`, async () => {
    const { default: set } = await workout.load();
    const bank = prepareQuestions(set);
    assert.equal(bank.length, 20);
    assert.equal(total, 20);
    assert.deepEqual(sections.map(({ type }) => set[type].length), [10, 5, 5]);
    assert.deepEqual(levels.map(level => bank.filter(q => q.level === level).length), [5, 5, 5, 5]);
    assert.deepEqual([0, 1, 2, 3].map(index => set.choice.filter(q => q.answer === index).length).sort(), [2, 2, 3, 3]);
    for (const q of bank) {
      assert.ok(q.topic && q.text && q.explanation);
      assert.doesNotMatch(q.completed, /_|\[|\]/);
      if (!q.parts) assert.equal(q.text.match(/_+/g)?.length, 1);
      if (q.accepted) {
        assert.ok(q.accepted.length);
        for (const word of q.accepted) assert.match(word, /^\S+$/);
      } else {
        assert.equal(q.options.length, 4);
        assert.ok(q.options[q.answer]);
      }
      if (q.parts) {
        assert.ok(q.correction);
        assert.equal(q.parts.length, 9);
        const body = questionBody(q);
        assert.doesNotMatch(body, /\[|\]/);
        assert.deepEqual([...body.matchAll(/class="ew-letter">([A-D])/g)].map(m => m[1]), [...'ABCD']);
      }
    }
  });
}

test('Workout 01 preserves the official key, corrections and completed sentences', () => {
  assert.equal(workouts[0].number, 1);
  assert.deepEqual(questions.slice(0, 15).map(q => 'ABCD'[q.answer]), [...'BDACBADCABACDBA']);
  assert.deepEqual(questions.slice(10, 15).map(q => q.correction), ["doesn't", 'from sharing', 'next Monday', 'known', 'has fallen']);
  assert.deepEqual(questions.slice(10).map(q => q.completed), [
    "She doesn't usually eat breakfast before work.",
    'The new policy is intended to prevent employees from sharing confidential information.',
    'I look forward to meeting your colleagues next Monday.',
    'Had the board known about the risks, it might have reconsidered the plan.',
    'The number of complaints has fallen significantly since the new system was introduced.',
    'She is interested in learning how to cook.',
    "I haven't seen him since he moved to Canada.",
    'The more you practise, the easier it becomes.',
    'The negotiations broke down, at which point both parties walked away.',
    'Such was the extent of the damage that the building had to be demolished.',
  ]);
});

test('the first answer is final, totals are exact and the elapsed clock freezes on finish', () => {
  let now = 400;
  const attempt = createAttempt(questions, () => now);
  now += 61000;
  assert.equal(formatTime(attempt.elapsed), '01:01');
  for (const [i, q] of questions.entries()) {
    const answer = q.accepted ? `  ${q.accepted[0].toUpperCase()}  ` : q.answer;
    assert.ok(attempt.submit(i, answer).correct);
    assert.equal(attempt.submit(i, answer), undefined);
    assert.equal(attempt.submit(i, q.accepted ? 'wrong' : 0), undefined);
  }
  now += 59800;
  const summary = attempt.finish();
  assert.equal(summary.score, 20);
  assert.equal(summary.percentage, 100);
  assert.equal(summary.incorrect, 0);
  assert.equal(summary.unanswered, 0);
  assert.deepEqual(summary.bySection.map(row => row.correct), [10, 5, 5]);
  assert.deepEqual(summary.byLevel.map(row => row.correct), [5, 5, 5, 5]);
  now += 5000;
  assert.equal(attempt.elapsed, 120);
  assert.equal(summary.seconds, 120);
  assert.equal(attempt.finish(), summary);
  assert.doesNotMatch(results(1, attempt, summary), /data-filter="Unanswered"/);
  assert.equal(createAttempt(questions).remaining, 20);
});

test('wrong and skipped questions stay distinct in feedback, review and section totals', () => {
  const attempt = createAttempt(questions);
  assert.match(feedback(questions[0], attempt.submit(0, 0)), /Incorrect/);
  assert.match(feedback(questions[0], attempt.answers[0]), /b\. goes/);
  assert.equal(attempt.submit(0, 1), undefined);
  attempt.submit(1, 3);
  attempt.submit(2, 0);
  attempt.submit(10, 0);
  assert.match(feedback(questions[11], attempt.submit(11, 0)), /C\. to share.*from sharing/);
  attempt.submit(15, '  IN ');
  attempt.submit(19, '<script>');
  const summary = attempt.finish();
  assert.equal(summary.score, 4);
  assert.equal(summary.incorrect, 3);
  assert.equal(summary.unanswered, 13);
  assert.equal(summary.percentage, 20);
  assert.deepEqual(summary.bySection.map(row => row.correct), [2, 1, 1]);
  assert.deepEqual(summary.byLevel.map(row => row.correct), [2, 1, 1, 0]);
  assert.equal(attempt.submit(18, 'at'), undefined);
  const html = results(1, attempt, summary);
  assert.equal(html.match(/data-result=/g).length, 20);
  assert.equal(html.match(/data-result="Unanswered"/g).length, 13);
  assert.match(html, /data-filter="Unanswered"/);
  assert.match(html, /<dd>a\. go<\/dd>/);
  assert.match(html, /<dd>IN<\/dd>/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});

test('open cloze rejects blanks and multiple words and accepts only explicit normalized words', () => {
  const q = { ...questions[15], accepted: ["isn't", "aren't"] };
  for (const word of ["Isn’t", "  AREN‘T ", "IsN't", 'arenʼt']) {
    const attempt = createAttempt([q]);
    for (const invalid of ['', '  ', 'is not', ' is\tthere ', 'a\u00a0b']) {
      assert.equal(attempt.submit(0, invalid), undefined);
      assert.equal(attempt.remaining, 1);
    }
    assert.ok(attempt.submit(0, word).correct);
  }
  for (const wrong of ['isnt', "isn't.", 'arent', 'ins']) {
    assert.equal(createAttempt([q]).submit(0, wrong).correct, false);
  }
});

test('appearance cycles through the three modes and excludes the previous colour', () => {
  assert.deepEqual(palette, ['#EAE5FA', '#E0EFFB', '#E3EDE4', '#FBE5D6', '#F5E1E8', '#FFF2CC', '#DBF1ED', '#F1E4F5']);
  let state = { mode: 'white' };
  for (let i = 0; i < 50; i++) {
    const next = nextAppearance(state);
    assert.equal(next.mode, 'colour');
    assert.ok(palette.includes(next.colour));
    assert.notEqual(next.colour, state.colour);
    const dark = nextAppearance(next);
    assert.equal(dark.mode, 'dark');
    state = nextAppearance(dark);
    assert.equal(state.mode, 'white');
    assert.equal(state.colour, next.colour);
  }
});

test('the title has no pulse icon and the appearance control advertises its next action', () => {
  const header = questionHeader(1, createAttempt(questions), 0);
  assert.doesNotMatch(header.match(/<h1>.*<\/h1>/)[0], /<svg/);
  const button = {
    addEventListener(type, callback) { this[type] = callback; },
    setAttribute(name, value) { this[name] = value; },
  };
  const root = { dataset: {}, style: { setProperty() {} }, querySelector: () => button };
  const setQuestion = setupAppearance(root);
  setQuestion(0);
  for (const [mode, icon, label] of [
    ['white', '🪄', 'Switch to a random colour'],
    ['colour', '🌙', 'Switch to dark mode'],
    ['dark', '⚪️', 'Switch to white mode'],
  ]) {
    assert.equal(root.dataset.mode, mode);
    assert.equal(button.textContent, icon);
    assert.equal(button.title, label);
    assert.equal(button['aria-label'], label);
    button.click();
  }
  assert.equal(root.dataset.mode, 'white');
});

test('colour mode assigns twenty distinct backgrounds, including jumps, revisits and retries', () => {
  const button = { addEventListener(type, callback) { this[type] = callback; }, setAttribute() {} };
  const style = { setProperty(name, value) { this[name] = value; } };
  const setQuestion = setupAppearance({ dataset: {}, style, querySelector: () => button });
  setQuestion(10);
  button.click();
  const colours = new Map();
  for (let step = 0; step < total; step++) {
    const index = (10 + step * 7) % total;
    setQuestion(index);
    assert.match(style['--ew-colour'], /^#[A-F0-9]{6}$/);
    colours.set(index, style['--ew-colour']);
  }
  assert.equal(new Set(colours.values()).size, total);
  for (const [index, value] of colours) {
    setQuestion(index);
    assert.equal(style['--ew-colour'], value);
  }
  const last = style['--ew-colour'];
  setQuestion(null);
  setQuestion(0);
  assert.notEqual(style['--ew-colour'], last);
});

test('a confirmed workout save shows the shared notification as well as the inline status', async () => {
  const source = app.slice(app.indexOf('async function logActivity('), app.indexOf('// ═══ MODAL', app.indexOf('async function logActivity(')));
  for (const error of [null, { message: 'Test failure' }]) {
    const notifications = [];
    let confirmed = false;
    const sandbox = {
      _currentUser: { id: 'member' },
      sb: { from: () => ({ insert: async () => ({ error }) }) },
      document: { getElementById: () => null },
      console: { error() {} },
      showToast: (message, failed) => notifications.push({ message, failed }),
    };
    vm.runInNewContext(source, sandbox);
    const pending = sandbox.logActivity('English Workout', 'Workout 01', 16, 20, {}, () => { confirmed = true; });
    assert.equal(notifications.length, 0);
    await pending;
    assert.equal(confirmed, !error);
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].failed, Boolean(error));
    assert.match(notifications[0].message, error ? /Save failed/ : /Progress saved.*English Workout.*Workout 01.*16\/20/);
  }
});
