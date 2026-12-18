import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const appHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
const testNumbers = Array.from({ length: 42 }, (_, i) => i + 1);

function loadPage(search = '') {
  const elements = new Map();
  const makeElement = () => ({
    innerHTML: '', textContent: '', style: {}, children: [],
    classList: { add() {}, remove() {} },
    appendChild(child) { this.children.push(child); },
  });
  const element = id => {
    if (!elements.has(id)) elements.set(id, makeElement());
    return elements.get(id);
  };
  const messages = [];
  const sandbox = {
    console, URLSearchParams,
    setInterval: () => 1, clearInterval() {},
    window: {
      location: { search, origin: 'https://example.com' },
      parent: { postMessage: (message, origin) => messages.push({ message, origin }) },
    },
    document: {
      getElementById: element,
      createElement: makeElement,
      querySelectorAll: () => [],
      body: { style: {} },
    },
  };
  vm.createContext(sandbox);
  // Execute both complete scripts so pasted syntax errors prevent the test from passing.
  scripts.forEach(script => vm.runInContext(script, sandbox));
  return { sandbox, element, messages, run: source => vm.runInContext(source, sandbox) };
}

test('ITP renders the complete menu and locks tests after the first three for guests', () => {
  const page = loadPage();
  const buttons = page.element('menu').children;
  assert.deepEqual(buttons.map(button => button.textContent),
    testNumbers.map(n => n <= 3 ? `Test ${n}` : `🔒 Test ${n}`));
  let prevented = false;
  buttons.at(-1).onclick({ preventDefault() { prevented = true; } });
  assert.ok(prevented);
  assert.equal(page.messages[0].message.type, 'showModal');
});

for (const [testNumber, firstQuestion] of [
  [35, /Not until the early twentieth century/],
  [36, /The earliest instruments were designed/],
  [37, /The laboratory continued to produce inconsistent results/],
  [38, /Scarcely ______ when the monitoring screens went blank/],
  [39, /The review panel could not agree on/],
  [40, /For the past eight months, the conservation team/],
  [41, /By next June, the volunteers ______ water quality/],
  [42, /After several months of working early shifts/],
]) {
  test(`Test ${testNumber} opens, renders all 20 questions, reports its score, and returns to the menu`, () => {
    const page = loadPage(`?allowed=1,${testNumber}`);
    const buttons = page.element('menu').children;
    assert.equal(buttons[testNumber - 1].textContent, `Test ${testNumber}`);
    buttons[testNumber - 1].onclick();
    assert.match(page.element('app').innerHTML, firstQuestion);
    assert.equal(page.run(`tests[${testNumber}].mc.length`), 10);
    assert.equal(page.run(`tests[${testNumber}].ed.length`), 10);
    for (let question = 0; question < 20; question++) {
      if (question > 0) page.run(`index = ${question}; render();`);
      assert.match(page.element('app').innerHTML, new RegExp(`Question ${question + 1} of 20`));
      if (question >= 10) assert.equal(page.element('app').innerHTML.match(/class="error-segment"/g)?.length, 4);
      page.run(`check((index < 10 ? tests[${testNumber}].mc[index] : tests[${testNumber}].ed[index - 10]).a, (index < 10 ? tests[${testNumber}].mc[index] : tests[${testNumber}].ed[index - 10]).a, {classList: {add() {}}});`);
      if (question === 9) {
        page.run('showTransition();');
        assert.match(page.element('app').innerHTML, /Ready for Section 2/);
      }
    }
    page.run('index = 20; render();');
    assert.match(page.element('app').innerHTML, /Test Complete!/);
    assert.match(page.element('app').innerHTML, /Score: 20\/20/);
    assert.equal(page.messages.at(-1).message.exerciseType, 'TOEFL ITP');
    assert.equal(page.messages.at(-1).message.exerciseName, `Test ${testNumber}`);
    assert.equal(page.messages.at(-1).message.score, 20);
    assert.equal(page.messages.at(-1).message.maxScore, 20);
    page.run('backToMenu();');
    assert.equal(page.element('app').children.length, testNumbers.length);
    assert.equal(page.element('app').children[testNumber - 1].textContent, `Test ${testNumber}`);
  });
}

test('the public ITP routes serve the current catalog and every tier gets its allowed tests', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const source of ['/itp', '/itp/:path*']) {
    assert.equal(config.rewrites.find(rule => rule.source === source).destination, '/itp/index.html');
  }
  const tierSource = appHtml.slice(appHtml.indexOf('var ITP_TOTAL ='), appHtml.indexOf('function getEffectiveTier'));
  const sandbox = {};
  vm.runInNewContext(tierSource, sandbox);
  assert.equal(sandbox.ITP_TOTAL, testNumbers.length);
  for (const tier of ['admin', 'premium', 'teacher', 'student', 'courtesy']) {
    assert.deepEqual([...sandbox.TIERS[tier].itpTests], testNumbers, tier);
  }
  assert.deepEqual([...sandbox.TIERS.visitor.itpTests], testNumbers.slice(0, 3));
  assert.deepEqual([...sandbox.TIERS.free.itpTests], testNumbers.slice(0, 6));
});
