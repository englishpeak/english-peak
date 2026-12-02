import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { DEBATE_SETS } from './sets/index.js';

const { rewrites } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

function activity(sets = DEBATE_SETS, connection) {
  const elements = new Map();
  const preloaded = [];
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {
        listeners: {}, children: [],
        addEventListener(event, handler) { this.listeners[event] = handler; },
        append(child) { this.children.push(child); },
        getAttribute(name) { return this[name]; }
      });
      return elements.get(id);
    },
    createElement() { return {}; }
  };
  const source = fs.readFileSync(new URL('./app.js', import.meta.url), 'utf8')
    .replace(/^import .*;\n/, '').replace('export function resetActivity()', 'function resetActivity()');
  vm.runInNewContext(`${source}\nresetActivity();`, {
    document, DEBATE_SETS: sets, navigator: { connection },
    Image: class { set src(value) { preloaded.push(value); } }
  });
  return Object.assign(id => document.getElementById(id), { preloaded });
}

function expectedImage(set, index) {
  if (set.id === 'set-3') return `/images/set-3/${index + 21}.jpg`;
  if (set.id === 'set-4') return `/images/debates/set-4/${index + 31}.${index === 9 ? 'png' : 'jpg'}`;
  if (set.id === 'set-5') return `/images/set-5/${index + 41}.jpg`;
  return `${set.imageDirectory}/${String(index + 1).padStart(2, '0')}.jpg`;
}

for (const set of DEBATE_SETS) {
  test(`${set.title}: all ten slides retain the matching question and numbered image through Next, Back, and Start Over`, () => {
    const $ = activity();
    $('debate-set').value = set.id;
    $('debate-set').listeners.change();
    assert.equal(set.debates.length, 10);
    const checkSlide = index => {
      const image = expectedImage(set, index);
      assert.equal($('debate-title').textContent, set.debates[index].title);
      assert.equal($('debate-question').textContent, set.debates[index].question);
      assert.equal($('debate-image').src, image);
      assert.equal($('progress').textContent, `${index + 1} / 10`);
      assert.equal($('back').disabled, index === 0);
      assert.equal($('next').disabled, index === 9);
      let imagePath = image;
      if (set.id === 'set-5') {
        const rewrite = rewrites.find(route => route.source === '/images/set-5/:filename');
        assert.ok(rewrite, 'The Set 5 image URLs must resolve through Vercel');
        imagePath = rewrite.destination.replace(':filename', `${index + 41}.jpg`);
        assert.match($('debate-title').textContent, new RegExp(`^Debate ${index + 41}: `));
      }
      const bytes = fs.readFileSync(new URL(`..${imagePath}`, import.meta.url));
      if (image.endsWith('.png')) assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${image} must be a PNG`);
      else assert.equal(bytes.readUInt16BE(0), 0xffd8, `${image} must be a JPEG`);
    };
    checkSlide(0);
    $('back').listeners.click();
    checkSlide(0);
    for (let i = 1; i < 10; i += 1) {
      $('next').listeners.click();
      checkSlide(i);
    }
    $('next').listeners.click();
    checkSlide(9);
    for (let i = 8; i >= 0; i -= 1) {
      $('back').listeners.click();
      checkSlide(i);
    }
    $('next').listeners.click();
    $('start-over').listeners.click();
    checkSlide(0);
  });
}

test('all five registered sets can be selected repeatedly and reset to their first slide', () => {
  const $ = activity();
  assert.deepEqual($('debate-set').children.map(option => [option.value, option.textContent]), [
    ['set-1', 'Set 1'], ['set-2', 'Set 2'], ['set-3', 'Set 3'], ['set-4', 'Set 4'], ['set-5', 'Set 5']
  ]);
  for (const id of ['set-2', 'set-3', 'set-4', 'set-5', 'set-1', 'set-5', 'set-4', 'set-3', 'set-2', 'set-1']) {
    $('next').listeners.click();
    $('debate-set').value = id;
    $('debate-set').listeners.change();
    const set = DEBATE_SETS.find(set => set.id === id);
    assert.equal($('debate-title').textContent, set.debates[0].title);
    assert.equal($('debate-question').textContent, set.debates[0].question);
    assert.equal($('debate-image').src, expectedImage(set, 0));
    assert.equal($('progress').textContent, '1 / 10');
    assert.equal($('back').disabled, true);
    assert.equal($('next').disabled, false);
  }
});

test('switching sets resets progress and uses that set’s images and slide count', () => {
  const second = { ...DEBATE_SETS[0], id: 'test-set', title: 'Test set', imageDirectory: '/images/test-set', debates: DEBATE_SETS[0].debates.slice(0, 2) };
  const $ = activity([DEBATE_SETS[0], second]);
  assert.equal($('debate-set').children.length, 2);
  $('next').listeners.click();
  $('debate-set').value = second.id;
  $('debate-set').listeners.change();
  assert.equal($('progress').textContent, '1 / 2');
  assert.equal($('debate-image').src, '/images/test-set/01.jpg');
  assert.equal($('back').disabled, true);
  $('next').listeners.click();
  assert.equal($('next').disabled, true);
  $('start-over').listeners.click();
  assert.equal($('progress').textContent, '1 / 2');
  $('debate-set').value = DEBATE_SETS[0].id;
  $('debate-set').listeners.change();
  assert.equal($('progress').textContent, '1 / 10');
  assert.equal($('debate-image').src, '/images/debates/set-1/01.jpg');
});

test('only the next image is preloaded after the current image loads', () => {
  const set = DEBATE_SETS.find(set => set.id === 'set-3');
  const $ = activity([set]);
  assert.deepEqual($.preloaded, []);
  $('debate-image').listeners.load();
  assert.deepEqual($.preloaded, ['/images/set-3/22.jpg']);
  for (let index = 1; index < set.debates.length; index++) $('next').listeners.click();
  $('debate-image').listeners.load();
  assert.deepEqual($.preloaded, ['/images/set-3/22.jpg']);

  const dataSaver = activity([set], { saveData: true });
  dataSaver('debate-image').listeners.load();
  assert.deepEqual(dataSaver.preloaded, []);
});

test('arrow keys move between slides while keeping native set selection', () => {
  const $ = activity();
  const keydown = $('practice-content').listeners.keydown;
  let prevented = false;
  const event = { key: 'ArrowRight', preventDefault() { prevented = true; } };
  keydown({ ...event, target: $('debate-set') });
  assert.equal(prevented, false);
  assert.equal($('progress').textContent, '1 / 10');
  keydown(event);
  assert.equal(prevented, true);
  assert.equal($('progress').textContent, '2 / 10');
  keydown({ ...event, key: 'ArrowLeft' });
  assert.equal($('progress').textContent, '1 / 10');
});
