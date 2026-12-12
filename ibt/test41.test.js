import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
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
const evaluate = (source) => vm.runInContext(source, sandbox);
evaluate(scripts.join('\n'));
const tasks = JSON.parse(evaluate('JSON.stringify(testData["Test 41"])'));
const { Reading: reading, Listening: listening, Writing: writing, Speaking: speaking } =
  Object.groupBy(tasks, (task) => task.section);

test('Test 41 follows Test 40 with all four sections and preserves Tests 1–40', () => {
  assert.deepEqual([...sandbox.testCollections[1].tests.slice(9, 11)], ['Test 40', 'Test 41']);
  assert.deepEqual(tasks.map((task) => task.section), [
    ...Array(7).fill('Reading'), ...Array(10).fill('Listening'),
    ...Array(8).fill('Writing'), ...Array(2).fill('Speaking'),
  ]);
  const previous = evaluate('JSON.stringify(Object.fromEntries(Object.entries(testData).slice(0, 40)))');
  assert.equal(createHash('sha256').update(previous).digest('hex'),
    '269577c1a05b7640edfe403c79f30371c9f4a1f794ffefcd29a42e521d755e77');
});

test('Test 41 renders the 20 specified suffixes directly after their prefixes at the right occurrences', () => {
  const passages = [
    "Thermal cameras produce images by detecting infrared energy emitted by objects. Every object above absolute zero emits some infrared radiation, but warmer surfaces generally emit more energy than cooler ones. A sensor measures differences in the incoming radiation and converts them into electrical signals. Software then assigns visible colors or shades to represent estimated temperatures across the scene. Such cameras can help technicians locate areas where heat escapes from a building. However, reflective materials may distort readings because the camera can detect radiation reflected from nearby surfaces. For reliable results, operators must consider surface properties and measurement conditions.",
    "Yeast helps bread dough rise by producing gas during fermentation. When yeast cells consume sugars in the dough, they release carbon dioxide and other substances. The gas becomes trapped in a network of proteins formed as flour mixes with water. As bubbles expand, the dough increases in volume and develops a lighter texture. Bakers often allow the dough to rest before shaping it, giving the yeast time to remain active. Temperature affects the process: warm conditions generally speed fermentation, while excessive heat can damage the yeast. During baking, the expanding gas contributes to the bread's final structure.",
  ];
  const splits = [
    'surf/aces cool/er sen/sor meas/ures conv/erts elec/trical assi/gns esti/mated techni/cians reflec/tive',
    'cons/ume rel/ease trap/ped prot/eins bubb/les exp/and vol/ume text/ure exce/ssive struc/ture',
  ];
  passages.forEach((passage, index) => {
    const { type, text, answers } = reading[index];
    assert.equal(type, 'complete-words');
    assert.ok(text.startsWith(passage.split('. ')[0] + '.'));
    const markup = sandbox.renderCompleteWordsText(text);
    const blanks = [...markup.matchAll(/<span class="incomplete-word">(\w+)<input [^>]*maxlength="(\d+)"/g)];
    assert.equal(blanks.length, 10);
    assert.equal(answers.length, 10);
    blanks.forEach(([, prefix, size], n) => {
      assert.equal(prefix + '/' + answers[n], splits[index].split(' ')[n]);
      assert.equal(Number(size), answers[n].length);
    });
    let blank = 0;
    const completed = markup.replace(/<input [^>]*>/g, () => answers[blank++]).replace(/<\/?span[^>]*>/g, '');
    assert.equal(completed, passage);
  });
  assert.match(reading[0].text, /warmer surf\[4\].*nearby surfaces\./);
  assert.match(reading[1].text, /As bubb\[3\] exp\[3\],.*the expanding gas/);
});

test('Test 41 preserves the 35 answer positions and section distributions', () => {
  const keys = (section) => section.map((task) => (task.questions ?? [task]).map(({ correct, options }) => {
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < 4);
    return 'ABCD'[correct];
  }).join(''));
  const read = keys(reading.slice(2));
  const listen = keys(listening);
  assert.deepEqual(read, ['BD', 'AC', 'DCA', 'BCADB', 'CDBAC']);
  assert.deepEqual(listen, ['C', 'A', 'D', 'B', 'DB', 'AC', 'D', 'B', 'CADB', 'DCAB']);
  const counts = (groups) => Array.from('ABCD', (letter) => [...groups.join('')].filter((c) => c === letter).length);
  assert.deepEqual(counts(read), [4, 4, 5, 4]);
  assert.deepEqual(counts(listen), [4, 5, 4, 5]);
  assert.deepEqual(counts([...read, ...listen]), [8, 9, 9, 9]);
});

test('Test 41 pairs all 17 uploads with the locked scripts and keeps the interview silent', () => {
  const [repeat, interview] = speaking;
  const filenames = [
    ...[8, 9, 10, 11, 15, 16, 18, 19, 20, 21].map((n) => 'task-' + n + '.mp3'),
    ...Array.from({ length: 7 }, (_, i) => 'sentence-' + (i + 1) + '.mp3'),
  ];
  const clips = [...listening, ...repeat.sentences];
  assert.deepEqual(clips.map((clip) => clip.audioUrl ?? clip.audio),
    filenames.map((name) => '../audio/ibt/test-41/' + name));
  for (const clip of clips) {
    assert.ok(statSync(new URL(clip.audioUrl ?? clip.audio, import.meta.url)).size > 0);
  }
  // Exact supplied transcripts in playback order, including the speaker labels and line breaks.
  const transcripts = JSON.stringify(clips.map(({ script }) => script));
  assert.equal(createHash('sha256').update(transcripts).digest('hex'),
    '412684e1d7687b81f91248abf384adf10fef6782041d38826802fcd332cc2ea7');
  assert.ok(repeat.sentences.every(({ text, script }) => text === script));
  assert.equal(interview.audioUrl, undefined);
  assert.equal(interview.questions.length, 4);
  assert.equal(interview.responseTime, 45);
});

test('Test 41 keeps the supplied writing banks, complete sentences and response times', () => {
  const banks = [
    ['receiving', 'the maps', 'by now', 'should have', 'received'],
    ['repaired', 'the projector', 'repairing', 'as soon as', 'has been'],
    ['a conflict', 'laboratory session', 'avoiding', 'to avoid', 'with the'],
    ['sent yesterday', 'that our adviser', 'through', 'sending', 'a message'],
    ['supplies arrive', 'until the', 'arriving', 'postpone', 'the experiment'],
    ['the updated', 'reviewing', 'to review', 'figures', 'for the committee'],
  ];
  const replies = [
    'They should have received the maps by now.',
    'She can present as soon as the projector has been repaired.',
    'They changed it to avoid a conflict with the laboratory session.',
    'I heard about it through a message that our adviser sent yesterday.',
    "We'll have to postpone the experiment until the supplies arrive.",
    'They were waiting for the committee to review the updated figures.',
  ];
  banks.forEach((bank, index) => {
    const task = writing[index];
    assert.equal(task.type, 'build-sentence');
    assert.equal(task.preserveChunkOrder, true);
    assert.deepEqual(task.words, bank);
    assert.equal(task.correctOrder.length, 4);
    assert.deepEqual(bank.filter((chunk) => !task.correctOrder.includes(chunk)), [task.distractor]);
    assert.equal(task.scaffold.replace(/(?: ______){4}/, ' ' + task.correctOrder.join(' ')), replies[index]);
    assert.equal(task.completedSentence, replies[index]);
  });
  assert.deepEqual(writing.slice(6).map(({ type, time }) => [type, time]),
    [['writing-email', 420], ['academic-discussion', 600]]);
});

test('Test 41 reports 61 objective items with partial credit for grouped tasks', () => {
  sandbox.start('Test 41');
  for (const task of tasks) {
    // Miss one blank, one Reading question, one Listening question and one sentence.
    sandbox.document.querySelectorAll = (selector) => selector === '.fill-blank'
      ? task.answers.map((value, i) => ({ value: task === reading[0] && i === 0 ? '' : value }))
      : [];
    sandbox.document.querySelector = (selector) => {
      if (selector === '.selected') return { dataset: { idx: task.correct } };
      const index = Number(selector.match(/\.q(\d+)/)[1]);
      if (index === 0 && (task === reading[2] || task === listening[4])) return null;
      return { dataset: { choice: task.questions[index].correct } };
    };
    if (task.type === 'build-sentence') {
      assert.match(elements.get('exercise-content').innerHTML, /sentence-construction/, task.title);
      sandbox.document.getElementById('d-area').children =
        task === writing[0] ? [] : task.correctOrder.map((innerText) => ({ innerText }));
    }
    sandbox.submitAnswer();
  }
  assert.equal(reports.length, 1);
  assert.equal(reports[0].exerciseName, 'Test 41');
  assert.equal(reports[0].score, 57);
  assert.equal(reports[0].maxScore, 61);
  assert.match(elements.get('score-display').innerHTML, /Practice Accuracy/);
  for (const { title } of [...writing.slice(6), ...speaking]) {
    assert.ok(!elements.get('feedback-display').innerHTML.includes('<h3>' + title + '</h3>'));
  }
});
