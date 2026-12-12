import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(([, script]) => script);
const elements = {
  'screen-results': { classList: { add() {} } },
  'score-display': {},
  'feedback-display': {},
};
const sandbox = vm.createContext({
  console,
  URLSearchParams,
  clearInterval,
  window: { location: { search: '' } },
  document: { getElementById: (id) => elements[id] ?? null, querySelectorAll: () => [] },
});
const evaluate = (script) => vm.runInContext(script, sandbox);
evaluate(scripts.join('\n'));
const { Reading: reading, Listening: listening, Writing: writing, Speaking: speaking } =
  Object.groupBy(JSON.parse(evaluate('JSON.stringify(testData["Test 40"])')), ({ section }) => section);

test('Test 40 follows Test 39 and preserves all 39 previous test definitions', () => {
  assert.deepEqual([...sandbox.testCollections[1].tests.slice(8, 10)], ['Test 39', 'Test 40']);
  const previous = evaluate('JSON.stringify(Object.fromEntries(Object.entries(testData).slice(0, 39)))');
  assert.equal(createHash('sha256').update(previous).digest('hex'),
    '11abf2856c68dd62fc567bf978f971c730ea5c256da5efc8afc1f925a1418366');
  assert.deepEqual(JSON.parse(evaluate('JSON.stringify(testData["Test 40"].map(task => task.section))')), [
    ...Array(7).fill('Reading'), ...Array(10).fill('Listening'),
    ...Array(8).fill('Writing'), ...Array(2).fill('Speaking'),
  ]);
});

test('both Complete the Words passages reconstruct exactly from the 20 locked suffixes', () => {
  const passages = [
    'Composting turns food scraps and garden waste into a material that can improve soil. When microorganisms break down organic matter, they release heat as they consume available nutrients. A healthy compost pile needs enough moisture and oxygen for these organisms to remain active. Turning the pile introduces fresh air and distributes materials more evenly. If a pile becomes too wet, oxygen levels may fall and decomposition can slow. Dry leaves or shredded paper can help restore the balance. Once the original scraps are no longer recognizable, the finished compost can be mixed into garden soil to support plant growth.',
    'Rust is a reddish-brown material that can form when iron reacts with water and oxygen. During this reaction, the metal gradually changes into compounds called iron oxides. Humid conditions accelerate the process because moisture helps chemical reactions occur. Salt can increase corrosion, which is why bridges near the sea often require additional protection. Paint creates a barrier between iron and its surroundings, while certain coatings offer another defense. Engineers regularly inspect structures to identify damage before it affects their strength. Stainless steel resists rust because it contains elements that form a thin, protective surface layer.',
  ];
  const splits = [
    [['microor', 'ganisms'], ['org', 'anic'], ['nutr', 'ients'], ['mois', 'ture'], ['Turn', 'ing'],
      ['intro', 'duces'], ['even', 'ly'], ['decom', 'position'], ['shred', 'ded'], ['recog', 'nizable']],
    [['grad', 'ually'], ['comp', 'ounds'], ['Hum', 'id'], ['accel', 'erate'], ['corro', 'sion'],
      ['addi', 'tional'], ['bar', 'rier'], ['surro', 'undings'], ['regu', 'larly'], ['protec', 'tive']],
  ];
  const tasks = reading.filter(({ type }) => type === 'complete-words');
  assert.equal(tasks.length, 2);
  tasks.forEach(({ text, answers }, index) => {
    assert.ok(text.startsWith(passages[index].split('. ')[0] + '.'));
    const blanks = [...text.matchAll(/([A-Za-z]+)\[(\d+)\]/g)];
    assert.equal(blanks.length, 10);
    assert.deepEqual(answers, splits[index].map(([, suffix]) => suffix));
    const markup = sandbox.renderCompleteWordsText(text);
    blanks.forEach(([, prefix, length], blank) => {
      assert.equal(prefix, splits[index][blank][0]);
      assert.equal(Number(length), answers[blank].length);
      assert.ok(markup.includes(`class="incomplete-word">${prefix}<input`));
    });
    let blank = 0;
    assert.equal(text.replace(/\[\d+\]/g, () => answers[blank++]), passages[index]);
  });
});

test('the 35 multiple-choice items preserve the authoritative keys and answer distribution', () => {
  const key = (tasks) => tasks.map((task) => (task.questions ?? [task]).map(({ options, correct }) => {
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length);
    return 'ABCD'[correct];
  }).join(''));
  const readingKeys = key(reading.slice(2));
  const listeningKeys = key(listening);
  assert.deepEqual(readingKeys, ['DB', 'CA', 'BDC', 'ACBDA', 'CBDAC']);
  assert.deepEqual(listeningKeys, ['A', 'C', 'D', 'B', 'DC', 'BA', 'C', 'D', 'BADC', 'BDAC']);
  const counts = (keys) => Array.from('ABCD', (letter) => [...keys.join('')].filter((answer) => answer === letter).length);
  assert.deepEqual(counts(readingKeys), [4, 4, 5, 4]);
  // The corrected answer key takes precedence over the brief's distribution target.
  assert.deepEqual(counts(listeningKeys), [4, 4, 5, 5]);
  assert.deepEqual(counts([...readingKeys, ...listeningKeys]), [8, 8, 10, 9]);
});

test('audio URLs point to the 17 uploaded files and the interview has no audio', () => {
  const audioNames = [
    ...[8, 9, 10, 11, 15, 16, 18, 19, 20, 21].map((number) => `task-${number}.mp3`),
    ...Array.from({ length: 7 }, (_, index) => `sentence-${index + 1}.mp3`),
  ];
  const [repeat, interview] = speaking;
  const paths = [...listening.map(({ audioUrl }) => audioUrl), ...repeat.sentences.map(({ audio }) => audio)];
  assert.deepEqual(paths, audioNames.map((name) => `../audio/ibt/test-40/${name}`));
  const directory = new URL('../audio/ibt/test-40/', import.meta.url);
  assert.deepEqual(readdirSync(directory).filter((name) => name.endsWith('.mp3')).sort(), [...audioNames].sort());
  paths.forEach((path) => assert.ok(statSync(new URL(path, import.meta.url)).size > 0, path));
  for (const { script } of listening) {
    assert.ok(script.trim());
    assert.ok(sandbox.renderScriptControl(script).includes(`class="practice-transcript" hidden>${script}</div>`));
  }
  assert.ok(repeat.sentences.every(({ text, script }) => text && text === script));
  assert.equal(interview.audioUrl, undefined);
  assert.equal(interview.questions.length, 4);
  assert.equal(interview.responseTime, 45);
});

test('Build a Sentence preserves the mixed order, four required chunks and final punctuation', () => {
  const displayOrders = [
    ['by the office', 'confirming', 'this morning', 'should have', 'been confirmed'],
    ['the figures', 'making', 'were accurate', 'to make', 'sure that'],
    ['different locations', 'collecting', 'that we', 'from several', 'collect samples'],
    ['reviewing', 'final report', 'reviewed', 'until the', 'has been'],
    ['until the frame', 'repairing', 'it in storage', 'is repaired', 'to keep'],
    ['before the', 'mailing', 'were emailed', 'first session', 'to all participants'],
  ];
  const replies = [
    'It should have been confirmed by the office this morning.',
    'I wanted to make sure that the figures were accurate.',
    'She suggested that we collect samples from several different locations.',
    'We should wait until the final report has been reviewed.',
    'The museum decided to keep it in storage until the frame is repaired.',
    'Yes, they were emailed to all participants before the first session.',
  ];
  const tasks = writing.filter(({ type }) => type === 'build-sentence');
  assert.equal(tasks.length, 6);
  tasks.forEach(({ words, preserveChunkOrder, correctOrder, distractor, scaffold, completedSentence }, index) => {
    assert.deepEqual(words, displayOrders[index]);
    assert.equal(preserveChunkOrder, true);
    assert.equal(correctOrder.length, 4);
    assert.equal(scaffold.match(/______/g).length, 4);
    assert.deepEqual(words.filter((chunk) => !correctOrder.includes(chunk)), [distractor]);
    assert.equal(scaffold.replace(/(?: ______){4}/, ' ' + correctOrder.join(' ')), replies[index]);
    assert.equal(completedSentence, replies[index]);
  });
  assert.equal(writing.find(({ type }) => type === 'writing-email').time, 420);
  assert.equal(writing.find(({ type }) => type === 'academic-discussion').time, 600);
});

test('Practice Accuracy scores 61 individual objective items and omits the four open tasks', () => {
  sandbox.testResults = [...reading, ...listening, ...writing, ...speaking].map((task) => {
    const result = { type: task.type, title: task.title, isCorrect: true };
    if (task.type === 'complete-words') {
      Object.assign(result, { ui: [...task.answers], ans: task.answers, raw: task.text });
    } else if (task.questions && task.section !== 'Speaking') {
      result.qs = task.questions.map(({ q, options, correct }) => ({ qText: q, isC: true, cVal: options[correct] }));
    }
    return result;
  });
  sandbox.testResults[0].ui[0] = 'wrong';
  sandbox.testResults[2].qs[0].isC = false;
  evaluate('_currentTestKey = "Test 40"; results = testResults; finish();');
  assert.match(elements['score-display'].innerHTML, /Practice Accuracy/);
  assert.match(elements['score-display'].innerHTML, /<strong>59<\/strong> correct out of <strong>61<\/strong>/);
  for (const { title } of [...writing.slice(-2), ...speaking]) {
    assert.ok(!elements['feedback-display'].innerHTML.includes(`<h3>${title}</h3>`), title);
  }
});
