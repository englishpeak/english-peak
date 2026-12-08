import assert from 'node:assert/strict';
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

test('the initial 50 pairs have unique prompts, and every Easy question has one accepted option', () => {
  assert.equal(OPPOSITES.length, 50);
  assert.equal(new Set(OPPOSITES.map(entry => entry.id)).size, OPPOSITES.length);
  assert.equal(new Set(OPPOSITES.map(entry => entry.word.toLowerCase())).size, OPPOSITES.length);

  for (const entry of OPPOSITES) {
    assert.equal(entry.opposite.toLowerCase(), entry.prefix + entry.word.toLowerCase());
    const choices = answerOptions(entry);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices.map(choice => choice.toLowerCase())).size, 4);
    const correct = choices.filter(choice => createRound([entry]).submit(choice));
    assert.deepEqual(correct, [entry.opposite]);
  }
});

test('shuffling can put the correct option in any position', () => {
  const entry = OPPOSITES[0];
  const positions = [0, 0.3, 0.4, 0.99].map(value => answerOptions(entry, () => value).indexOf(entry.opposite));
  assert.equal(new Set(positions).size, 4);
});

test('typed answers accept case, surrounding whitespace and the defined spelling variant', () => {
  const entry = OPPOSITES.find(({ word }) => word === 'Organized');
  for (const value of ['disorganized', '   dIsOrGaNiSeD  ']) {
    assert.equal(createRound([entry]).submit(value), true);
  }
  for (const value of ['unorganized', 'disorginized', 'dis organized']) {
    assert.equal(createRound([entry]).submit(value), false);
  }
  const conventional = { word: 'Hot', opposite: 'Cold', prefix: null };
  assert.equal(createRound([conventional]).submit('cold'), true);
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
