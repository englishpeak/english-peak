// Opt-in provider contract check. Run with node tests/api/dictionary-live.js.
// Keep the default node --test suite offline and never log definitions or examples.
import assert from 'node:assert/strict';
import { freeDictionary } from '../../api/_lib/free-dictionary.js';

const terms = [
  'apple', 'run', 'set', 'resilient', 'resilience', 'ubiquitous', 'eloquent', 'serendipity',
  'colour', 'color', 'schedule', 'lead', 'children', 'went', 'look after', 'give up',
  'break the ice', 'state-of-the-art',
];
const misses = ['resillliience', 'qzxwvplmnonword'];
function flatten(senses) {
  return senses.flatMap(sense => [sense, ...flatten(sense.children)]);
}

let found = 0;
for (const query of [...terms, ...misses]) {
  const { status, entry } = await freeDictionary(query);
  if (status === 429) throw new Error('Provider rate limit reached. Stopping the suite.');
  if (status === 404) {
    console.log(query, '— no provider entry');
    continue;
  }
  assert.equal(status, 200, query);
  assert(!misses.includes(query), 'Unexpected provider match for ' + query);
  assert.equal(entry.source.license.name, 'CC BY-SA 4.0');
  const senses = entry.entries.flatMap(e => flatten(e.senses));
  assert(senses.length > 0, query);
  console.log(query, entry.entries.map(e => e.category).join(', '),
    senses.length, 'senses,', entry.entries[0].pronunciations.length, 'transcriptions,',
    entry.entries[0].forms.length, 'forms,', senses.filter(s => s.examples.length).length, 'with examples');
  found++;
}
assert(found > 0, 'No known words found');
console.log(found, 'of', terms.length, 'known expressions found');
