import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { TOEFL_DICTIONARY } from '../api/_lib/toefl-dictionary-data.js';
import { filterEntries } from './dictionary.js';

// Keep the original English content frozen independently of translations and levels.
const englishContent = entries => entries.map(({ spanish, cefrLevel, ...entry }) => entry);

test('Set 1 contains exactly the 30 requested distinct words with complete entries', () => {
  const expected = 'Analyze Assess Assume Benefit Coherent Compile Comprehensive Consequently Considerable Contribute Crucial Decline Demonstrate Derive Diverse Emphasize Empirical Enhance Establish Evident Fluctuate Furthermore Generate Hypothesis Indicate Interpret Justify Maintain Significant Undergo'.split(' ');
  const original = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-1-'));
  assert.deepEqual(original.map(entry => entry.word).sort(), expected.sort());
  // Freeze every original ID and content field while future sets are appended.
  assert.equal(createHash('sha256').update(JSON.stringify(englishContent(original))).digest('hex'), 'b96e64a282ca0da7c35721ddb5aa3b765ccda364221d0e0617dc0fc4e161d63c');
});

test('the combined dictionary contains 140 unique, complete entries including all Set 2 words', () => {
  const expected = 'Allocate Ambiguous Attribute Bias Capacity Constraint Contradict Correlate Diminish Distinguish Emerge Facilitate Inhibit Inevitable Prevalent Retain Subsequent Sustain Valid Widespread'.split(' ');
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-2-'));
  assert.deepEqual(added.map(entry => entry.word), expected);
  assert.equal(createHash('sha256').update(JSON.stringify(englishContent(added))).digest('hex'), '5e37808f6d5d20198742a7dc35d59749c4944ec2c1c038bd5a8f803bcdafd71d');
  assert.equal(TOEFL_DICTIONARY.length, 140);
  for (const entry of added) {
    assert.equal(entry.id, 'set-2-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
  }
  assert.equal(new Set(TOEFL_DICTIONARY.map(entry => entry.id)).size, TOEFL_DICTIONARY.length);
  assert.equal(new Set(TOEFL_DICTIONARY.map(entry => entry.word.toLowerCase())).size, TOEFL_DICTIONARY.length);
  for (const entry of TOEFL_DICTIONARY) {
    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.ok(['noun', 'verb', 'adjective', 'adverb'].includes(entry.partOfSpeech));
    assert.match(entry.cefrLevel, /^[ABC][12]$/, entry.word);
    assert.ok(entry.definition.trim());
    assert.equal(entry.examples.length, 2, entry.word);
    for (const example of entry.examples) assert.ok(typeof example === 'string' && example.trim(), entry.word);
    assert.ok(Array.isArray(entry.collocations));
    for (const collocation of entry.collocations) assert.ok(collocation.trim());
    assert.doesNotMatch(entry.definition, /organised|recognised/);
  }
  assert.deepEqual(TOEFL_DICTIONARY.filter(entry => !entry.collocations.length).map(entry => entry.word), ['Consequently', 'Furthermore']);
});

test('Set 3 contains exactly the 20 requested words with stable IDs', () => {
  const expected = 'Abundant Adapt Advocate Aggregate Arbitrary Cease Constitute Detect Deviate Elaborate Exclude Infer Integrate Modify Persist Proportion Reinforce Relevant Substitute Verify'.split(' ');
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-3-'));
  assert.deepEqual(added.map(entry => entry.word), expected);
  assert.equal(createHash('sha256').update(JSON.stringify(englishContent(added))).digest('hex'), '39530cee0100e8f3994402a8bbe45aeb6634e737d396ac846904422d6c775045');
  for (const entry of added) {
    assert.equal(entry.id, 'set-3-' + entry.word.toLowerCase());
    assert.equal(entry.examples.length, 2, entry.word);
    assert.equal(entry.collocations.length, 3, entry.word);
  }
});

test('Set 4 contains the 20 requested words with exact content and stable IDs', () => {
  const expected = 'Accumulate Adequate Alter Anticipate Approximate Attain Catalyst Coincide Controversial Deduce Deteriorate Discrete Disperse Exceed Exploit Fundamental Imply Innovative Parameter Simulate'.split(' ');
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-4-'));
  assert.deepEqual(added.map(entry => entry.word), expected);
  assert.equal(createHash('sha256').update(JSON.stringify(englishContent(added))).digest('hex'), 'b895cd2bed52c0eb32a31de96c437d22690abda29f497b60d98c72c24945924d');
  for (const entry of added) {
    assert.equal(entry.id, 'set-4-' + entry.word.toLowerCase());
    assert.equal(entry.examples.length, 2, entry.word);
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.deepEqual(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `), [entry]);
  }
});

test('Set 5 contains the 10 requested words with stable IDs and the supplied CEFR levels', () => {
  const expected = [
    ['Alleviate', 'C1'], ['Analogous', 'C1'], ['Ascertain', 'C1'],
    ['Discrepancy', 'C1'], ['Feasible', 'C1'], ['Illustrate', 'B2'],
    ['Mitigate', 'C1'], ['Pervasive', 'C2'], ['Preliminary', 'C1'], ['Reliable', 'B2'],
  ];
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-5-'));
  assert.deepEqual(added.map(({ word, cefrLevel }) => [word, cefrLevel]), expected);
  for (const entry of added) {
    assert.equal(entry.id, 'set-5-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.deepEqual(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `), [entry]);
  }
});

test('Set 6 contains the 10 requested words with stable IDs and dictionary CEFR levels', () => {
  const expected = [
    ['Adverse', 'C1'], ['Deplete', 'C2'], ['Equilibrium', 'C2'],
    ['Expenditure', 'C1'], ['Impart', 'C2'], ['Intrinsic', 'C2'],
    ['Notion', 'B2'], ['Outcome', 'B2'], ['Predominant', 'C2'], ['Ubiquitous', 'C2'],
  ];
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-6-'));
  assert.deepEqual(added.map(({ word, cefrLevel }) => [word, cefrLevel]), expected);
  for (const entry of added) {
    assert.equal(entry.id, 'set-6-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.deepEqual(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `), [entry]);
  }
});

test('Set 7 contains the 10 requested words with stable IDs and the supplied CEFR levels', () => {
  const expected = [
    ['Consolidate', 'C1', 'verb'], ['Elicit', 'C1', 'verb'], ['Encompass', 'C1', 'verb'],
    ['Exacerbate', 'C2', 'verb'], ['Hinder', 'B2', 'verb'], ['Inherent', 'C1', 'adjective'],
    ['Plausible', 'C1', 'adjective'], ['Resilient', 'C1', 'adjective'],
    ['Scrutinize', 'C2', 'verb'], ['Viable', 'C1', 'adjective'],
  ];
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-7-'));
  assert.deepEqual(added.map(({ word, cefrLevel, partOfSpeech }) => [word, cefrLevel, partOfSpeech]), expected);
  for (const entry of added) {
    assert.equal(entry.id, 'set-7-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.ok(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `).includes(entry), entry.word);
  }
});

test('Set 8 contains the 10 requested words with stable IDs and the supplied CEFR levels', () => {
  const expected = [
    ['Anomaly', 'C1', 'noun'], ['Bolster', 'C1', 'verb'], ['Convey', 'B2', 'verb'],
    ['Detrimental', 'C1', 'adjective'], ['Distinct', 'B2', 'adjective'],
    ['Formulate', 'C1', 'verb'], ['Impede', 'C1', 'verb'], ['Nuance', 'C1', 'noun'],
    ['Substantiate', 'C2', 'verb'], ['Tentative', 'C1', 'adjective'],
  ];
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-8-'));
  assert.deepEqual(added.map(({ word, cefrLevel, partOfSpeech }) => [word, cefrLevel, partOfSpeech]), expected);
  for (const entry of added) {
    assert.equal(entry.id, 'set-8-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.ok(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `).includes(entry), entry.word);
  }
});

test('Set 9 contains the 10 requested words with stable IDs and the supplied CEFR levels', () => {
  const expected = [
    ['Causal', 'C1', 'adjective'],
    ['Compensate', 'B2', 'verb'],
    ['Criterion', 'B2', 'noun'],
    ['Eliminate', 'B2', 'verb'],
    ['Extrapolate', 'C2', 'verb'],
    ['Hierarchy', 'C1', 'noun'],
    ['Incentive', 'C1', 'noun'],
    ['Marginal', 'C1', 'adjective'],
    ['Offset', 'C1', 'verb'],
    ['Underlying', 'C1', 'adjective'],
  ];
  const added = TOEFL_DICTIONARY.filter(entry => entry.id.startsWith('set-9-'));
  assert.deepEqual(added.map(({ word, cefrLevel, partOfSpeech }) => [word, cefrLevel, partOfSpeech]), expected);
  for (const entry of added) {
    assert.equal(entry.id, 'set-9-' + entry.word.toLowerCase());
    assert.equal(entry.collocations.length, 3, entry.word);
    assert.ok(filterEntries(TOEFL_DICTIONARY, `  ${entry.word.toUpperCase()}  `).includes(entry), entry.word);
  }
});

test('search ignores capitalization, sorts unsorted input, and does not mutate the bank', () => {
  const input = [...TOEFL_DICTIONARY].reverse();
  const before = [...input];
  assert.deepEqual(filterEntries(input).map(entry => entry.word), TOEFL_DICTIONARY.map(entry => entry.word).sort((a, b) => a.localeCompare(b, 'en-US')));
  assert.deepEqual(filterEntries(input, '  eMPiR  ').map(entry => entry.word), ['Empirical']);
  assert.deepEqual(filterEntries(input, '  aLLoC  ').map(entry => entry.word), ['Allocate']);
  assert.deepEqual(filterEntries(input, 'WIDESPREAD').map(entry => entry.word), ['Widespread']);
  assert.deepEqual(filterEntries(input, 'con').map(entry => entry.word), ['Consequently', 'Considerable', 'Consolidate', 'Constitute', 'Constraint', 'Contradict', 'Contribute', 'Controversial', 'Convey', 'Offset', 'Reliable', 'Retain', 'Substantiate']);
  for (const [query, word] of [['  aBUn  ', 'Abundant'], ['CONSTITU', 'Constitute'], ['proportion', 'Proportion'], ['VERIFY', 'Verify']]) {
    assert.deepEqual(filterEntries(input, query).map(entry => entry.word), [word]);
  }
  assert.deepEqual(filterEntries(input, 'zzzzz'), []);
  assert.deepEqual(input, before);
});

test('future entries are counted and sorted without changes to presentation code', () => {
  const next = { ...TOEFL_DICTIONARY[0], id: 'future-abstract', word: 'Abstract' };
  const result = filterEntries([...TOEFL_DICTIONARY, next]);
  assert.equal(result.length, TOEFL_DICTIONARY.length + 1);
  assert.equal(result.find(entry => entry.word === 'Abstract'), next);
  assert.deepEqual(result.map(entry => entry.word), result.map(entry => entry.word).sort((a, b) => a.localeCompare(b, 'en-US')));
});

test('every word has a Spanish equivalent for its existing meaning', () => {
  for (const entry of TOEFL_DICTIONARY) {
    assert.equal(typeof entry.spanish, 'string', entry.word);
    assert.ok(entry.spanish.trim(), entry.word);
    assert.doesNotMatch(entry.spanish, /TODO|TBD|undefined|translation pending/i, entry.word);
  }
  // Guard against false friends and the wrong part of speech.
  for (const [word, expected] of [
    ['Assume', 'suponer'], ['Comprehensive', 'exhaustivo; integral'],
    ['Advocate', 'defender; propugnar'], ['Elaborate', 'explicar en detalle; ampliar'],
    ['Discrete', 'separado; distinto'], ['Approximate', 'aproximado'],
  ]) assert.equal(TOEFL_DICTIONARY.find(entry => entry.word === word).spanish, expected);
});

test('Spanish search ignores accents, case and surrounding whitespace', () => {
  for (const [query, word] of [
    ['  hIPOTESIS  ', 'Hypothesis'], ['PARÁMETRO', 'Parameter'],
    ['sesgo', 'Bias'], ['explicar en detalle', 'Elaborate'],
  ]) assert.deepEqual(filterEntries(TOEFL_DICTIONARY, query).map(entry => entry.word), [word]);
  for (const entry of TOEFL_DICTIONARY) {
    for (const equivalent of entry.spanish.split('; ')) {
      assert.ok(filterEntries(TOEFL_DICTIONARY, equivalent).includes(entry), entry.word);
    }
  }
});
