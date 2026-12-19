import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(([, script]) => script);
const elements = new Map();
const reports = [];
const sandbox = vm.createContext({
  console, URLSearchParams, clearInterval, setTimeout() {},
  window: { location: { search: '' }, parent: { postMessage: (message) => reports.push(message) } },
  document: {
    getElementById(id) {
      if (id === 'menu-grid') return null;
      if (!elements.has(id)) elements.set(id, { style: {}, classList: { add() {} } });
      return elements.get(id);
    },
    querySelectorAll: () => [],
  },
});
vm.runInContext(scripts.join('\n'), sandbox);
const data = JSON.parse(vm.runInContext('JSON.stringify(testData)', sandbox));
const tasks = data['Test 42'];
const { Reading: reading, Listening: listening, Writing: writing, Speaking: speaking } =
  Object.groupBy(tasks, (task) => task.section);
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Test 42 follows Test 41 in Updated TOEFL Practice and preserves the first 41 tests', () => {
  assert.deepEqual([...sandbox.testCollections[1].tests.slice(10, 12)], ['Test 41', 'Test 42']);
  assert.deepEqual(tasks.map((task) => task.section), [
    ...Array(7).fill('Reading'), ...Array(10).fill('Listening'),
    ...Array(8).fill('Writing'), ...Array(2).fill('Speaking'),
  ]);
  assert.equal(digest(Object.fromEntries(Object.entries(data).slice(0, 41))),
    '5b8fb6d974a36837ae67636d42eb7ee96ecb9bfa6acab5470f3fb9771d88679c');
});

test('Test 42 renders all 20 locked suffixes with exact surrounding text and punctuation', () => {
  const sources = [
    'Fog often forms when air near the ground cools enough for water vapor to condense. Unlike clouds higher in the atmosphere, fog develops close to the surface and can reduce visibility along roads. At night, the ground may lose heat rapidly, cooling the air directly above it. If the air contains sufficient moisture, tiny droplets begin to form and remain suspended. Gentle winds sometimes help distribute this moisture, whereas stronger winds can mix the air and prevent fog from developing. Conditions often change after sunrise, when warming temperatures allow the droplets to evaporate. Meteorologists study these patterns to improve travel forecasts.',
    'Recycled paper is produced by recovering used paper and processing its fibers into new sheets. At a recycling facility, workers sort materials to remove contaminants such as plastic coatings or metal staples. The selected paper is mixed with water to create a pulp, which may be cleaned to separate unwanted particles. Machines spread the mixture into a thin layer and drain away much of the water. Pressing and heating remove additional moisture before the material is cut or rolled. Reusing fibers can reduce demand for new wood, although repeated processing gradually shortens them and may weaken the finished paper. Different products require different levels of strength and smoothness.',
  ];
  const splits = [
    'atmos/phere dev/elops visib/ility rap/idly dir/ectly suff/icient susp/ended distr/ibute sun/rise Meteo/rologists',
    'fac/ility conta/minants sele/cted part/icles mixt/ure Pres/sing mois/ture grad/ually short/ens smooth/ness',
  ];
  sources.forEach((source, i) => {
    const { type, text, answers } = reading[i];
    assert.equal(type, 'complete-words');
    assert.ok(text.startsWith(source.split('. ')[0] + '.'));
    assert.equal(answers.length, 10);
    const markup = sandbox.renderCompleteWordsText(text);
    const inputs = [...markup.matchAll(/<span class="incomplete-word">(\w+)<input [^>]*maxlength="(\d+)"/g)];
    assert.equal(inputs.length, 10);
    inputs.forEach(([, prefix, size], j) => {
      assert.equal(prefix + '/' + answers[j], splits[i].split(' ')[j]);
      assert.equal(Number(size), answers[j].length);
    });
    let n = 0;
    const completed = markup.replace(/<input [^>]*>/g, () => answers[n++]).replace(/<\/?span[^>]*>/g, '');
    assert.equal(completed, source);
  });
});

test('Test 42 keeps all 35 ordered choice sets, task keys and answer distributions', () => {
  const questions = (task) => task.questions ?? [task];
  const keys = (section) => section.map((task) => questions(task).map(({ options, correct }) => {
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < 4);
    return 'ABCD'[correct];
  }).join(''));
  const read = keys(reading.slice(2));
  const listen = keys(listening);
  assert.deepEqual(read, ['DB', 'AC', 'CAD', 'BDCAB', 'CABDC']);
  assert.deepEqual(listen, ['B', 'D', 'A', 'C', 'AD', 'BC', 'D', 'B', 'CADB', 'BCAD']);
  const counts = (groups) => Array.from('ABCD', (letter) => [...groups.join('')].filter((c) => c === letter).length);
  assert.deepEqual(counts(read), [4, 4, 5, 4]);
  assert.deepEqual(counts(listen), [4, 5, 4, 5]);
  assert.deepEqual(counts([...read, ...listen]), [8, 9, 9, 9]);
  const options = [...reading.slice(2), ...listening].flatMap(questions).map((q) => q.options);
  assert.equal(digest(options), 'b1b22374cf97a7224e02e9fd109becc6e5afcbb995bdafbb905eca18b6ce38b9');
});

test('Test 42 maps the locked transcripts to the 17 requested URLs in playback order', () => {
  const [repeat, interview] = speaking;
  const clips = [...listening, ...repeat.sentences];
  const filenames = [
    ...[8, 9, 10, 11, 15, 16, 18, 19, 20, 21].map((n) => 'task-' + n + '.mp3'),
    ...Array.from({ length: 7 }, (_, i) => 'sentence-' + (i + 1) + '.mp3'),
  ];
  assert.deepEqual(clips.map((clip) => clip.audioUrl ?? clip.audio),
    filenames.map((name) => '../audio/ibt/test-42/' + name));
  assert.equal(digest(clips.map(({ script }) => script)),
    '8e6537c0b8dc7cdb67ae6fc7ab2a4a0bb48cfe1451b087e56567ac8d458d0908');
  assert.ok(repeat.sentences.every(({ text, script }) => text === script));
  assert.equal(repeat.type, 'listen-repeat-updated');
  assert.equal(interview.type, 'take-interview');
  assert.equal(interview.audioUrl, undefined);
  assert.equal(interview.questions.length, 4);
  assert.equal(interview.responseTime, 45);
});

test('Test 42 writing uses the exact six mixed banks, four chunks per reply and timed prompts', () => {
  const banks = [
    ['repairs are', 'completed', 'will reopen', 'completing', 'after the'],
    ['arrived', 'whether the', 'did', 'safely', 'samples had'],
    ['until conditions', 'improving', 'the survey', 'improved', 'to postpone'],
    ['from those', 'results differed', 'differing', 'reported earlier', 'why the'],
    ['we return', 'provided that', 'returning', 'it tomorrow', 'the equipment'],
    ['approved', 'that the', 'approving', 'had been', 'revised proposal'],
  ];
  const replies = [
    'The museum will reopen after the repairs are completed.',
    'I asked whether the samples had arrived safely.',
    'The team decided to postpone the survey until conditions improved.',
    'She explained why the results differed from those reported earlier.',
    'We can borrow the equipment provided that we return it tomorrow.',
    'They confirmed that the revised proposal had been approved.',
  ];
  banks.forEach((bank, i) => {
    const task = writing[i];
    assert.equal(task.type, 'build-sentence');
    assert.equal(task.preserveChunkOrder, true);
    assert.deepEqual(task.words, bank);
    assert.equal(task.correctOrder.length, 4);
    assert.deepEqual(bank.filter((chunk) => !task.correctOrder.includes(chunk)), [task.distractor]);
    assert.equal(task.scaffold.replace(/(?: ______){4}/, ' ' + task.correctOrder.join(' ')), replies[i]);
    assert.equal(task.completedSentence, replies[i]);
  });
  assert.deepEqual(writing.slice(6).map(({ type, time }) => [type, time]),
    [['writing-email', 420], ['academic-discussion', 600]]);
});

test('Test 42 awards one point independently for each of its 61 objective items', () => {
  // One perfect run, then leave each individual answer out in turn.
  for (let omitted = -1; omitted < 61; omitted++) {
    sandbox.start('Test 42');
    let item = 0;
    const answer = () => item++ !== omitted;
    for (const task of tasks) {
      sandbox.document.querySelectorAll = (selector) => selector === '.fill-blank'
        ? task.answers.map((value) => ({ value: answer() ? value : '' }))
        : [];
      sandbox.document.querySelector = (selector) => {
        if (!answer()) return null;
        if (selector === '.selected') return { dataset: { idx: task.correct } };
        const index = Number(selector.match(/\.q(\d+)/)[1]);
        return { dataset: { choice: task.questions[index].correct } };
      };
      if (task.type === 'build-sentence') {
        sandbox.document.getElementById('d-area').children = answer()
          ? task.correctOrder.map((innerText) => ({ innerText })) : [];
      }
      sandbox.submitAnswer();
    }
    assert.equal(item, 61);
    assert.equal(reports.length, 1);
    const report = reports.pop();
    assert.equal(report.exerciseName, 'Test 42');
    assert.equal(report.maxScore, 61);
    assert.equal(report.score, omitted === -1 ? 61 : 60, 'omitted item ' + omitted);
  }
  assert.match(elements.get('score-display').innerHTML, /Practice Accuracy/);
  for (const { title } of [...writing.slice(6), ...speaking]) {
    assert.ok(!elements.get('feedback-display').innerHTML.includes('<h3>' + title + '</h3>'));
  }
});
