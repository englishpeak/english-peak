import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { OPPOSITES } from '../api/_lib/opposites-data.js';
import { answerOptions, createRound, SESSION_SIZE } from './practice.js';

test('Opposites has one New Practice entry and direct links serve the application shell', () => {
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const section = index.slice(index.indexOf('id="new-practice-section"'), index.indexOf('<h2>Free Exercises</h2>'));
  assert.equal(index.split('id="card-opposites"').length - 1, 1);
  assert.match(section, /id="card-opposites" href="\/opposites"/);
  assert.match(index, /<section class="exercise-screen" id="exercise-opposites"/);
  for (const source of ['/opposites', '/opposites/']) {
    assert.equal(config.rewrites.find(route => route.source === source)?.destination, '/index.html');
  }
  assert.equal(config.rewrites.find(route => route.source === '/api/opposites')?.destination, '/api/word-families?exercise=opposites');
});

test('the original 50 pairs retain their prompts, answers, variants and distractors', () => {
  const original = JSON.stringify(OPPOSITES.slice(0, 50));
  assert.equal(createHash('sha256').update(original).digest('hex'), 'd18589f96d6470a2398bbfad63fd087f5181d21a005beff1ecf1536151cc43b2');
});

test('all 100 pairs have unique lowercase prompts and one accepted Easy option', () => {
  assert.equal(OPPOSITES.length, 100);
  assert.equal(new Set(OPPOSITES.map(entry => entry.word)).size, OPPOSITES.length);

  for (const [index, entry] of OPPOSITES.entries()) {
    assert.equal(entry.id, index + 1);
    if (entry.prefix) assert.equal(entry.opposite, entry.prefix + entry.word);
    else assert.deepEqual([entry.word, entry.opposite], ['encourage', 'discourage']);
    const choices = answerOptions(entry);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices).size, 4);
    for (const text of [entry.word, ...choices, ...(entry.variants ?? [])]) {
      assert.match(text, /^[a-z]+(?:-[a-z]+)*$/);
    }
    const correct = choices.filter(choice => createRound([entry]).submit(choice));
    assert.deepEqual(correct, [entry.opposite]);
  }
});

test('shuffling can put the correct option in any position', () => {
  const entry = OPPOSITES[0];
  const positions = [0, 0.3, 0.4, 0.99].map(value => answerOptions(entry, () => value).indexOf(entry.opposite));
  assert.equal(new Set(positions).size, 4);
});

test('typed answers accept case, surrounding whitespace and defined variants', () => {
  const entry = OPPOSITES.find(({ word }) => word === 'organized');
  for (const value of ['disorganized', '   dIsOrGaNiSeD  ']) {
    assert.equal(createRound([entry]).submit(value), true);
  }
  for (const value of ['unorganized', 'disorginized', 'dis organized']) {
    assert.equal(createRound([entry]).submit(value), false);
  }
  for (const pair of OPPOSITES.slice(50)) {
    for (const value of [pair.opposite, ...(pair.variants ?? [])]) {
      assert.equal(createRound([pair]).submit(`  ${value.toUpperCase()}  `), true, value);
    }
  }
  const conventional = { word: 'Hot', opposite: 'Cold', prefix: null };
  assert.equal(createRound([conventional]).submit('cold'), true);
});

test('round shuffling can select each pair from the full bank', () => {
  for (const [index, entry] of OPPOSITES.entries()) {
    let shuffleIndex = OPPOSITES.length;
    const round = createRound(OPPOSITES, () => {
      shuffleIndex--;
      return shuffleIndex === index ? 0 : (shuffleIndex + 0.5) / (shuffleIndex + 1);
    });
    assert.equal(round.current, entry);
  }
});

test('rounds sample ten unique words, count one attempt per question and retry only mistakes', () => {
  const round = createRound(OPPOSITES, () => 0);
  const other = createRound(OPPOSITES, () => 0.99);
  assert.notEqual(round.current.id, other.current.id);
  assert.equal(round.size, SESSION_SIZE);
  const seen = new Set();
  const missed = [];
  for (let index = 0; index < SESSION_SIZE; index++) {
    const entry = round.current;
    seen.add(entry.id);
    assert.equal(round.number, index + 1);
    assert.equal(round.completed, index);
    assert.equal(round.advance(), false);
    assert.equal(round.submit('   '), null);
    if (index % 2) {
      assert.equal(round.submit(entry.distractors[0]), false);
      missed.push(entry);
    } else assert.equal(round.submit(entry.opposite), true);
    assert.equal(round.submit(entry.opposite), null);
    assert.equal(round.completed, index + 1);
    assert.equal(round.advance(), true);
  }
  assert.equal(seen.size, SESSION_SIZE);
  assert.equal(round.current, undefined);
  assert.equal(round.score, 5);
  assert.equal(round.completed, SESSION_SIZE);
  assert.deepEqual(round.mistakes, missed);

  const retry = createRound(round.mistakes);
  const retried = new Set();
  while (retry.current) {
    retried.add(retry.current.id);
    assert.equal(retry.submit(retry.current.opposite), true);
    retry.advance();
  }
  assert.deepEqual(retried, new Set(missed.map(({ id }) => id)));
  assert.equal(retry.score, missed.length);
  assert.deepEqual(retry.mistakes, []);
});
