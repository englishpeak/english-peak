import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { mountVerbPatterns } from './app.js';
import { VERB_PATTERNS } from '../api/_lib/verbpatterns-data.js';

const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const loader = shell.slice(shell.indexOf('function isVerbPatternsRoute('), shell.indexOf('async function openVerbPatterns('));
const member = { id: 'member' };

function fixture() {
  const requests = [];
  const cards = ['new', 'general'].map(() => ({
    badge: {}, button: {},
    querySelector(selector) { return selector === '.card-access' ? this.badge : this.button; },
  }));
  const session = { user: member, access_token: 'member-token' };
  const page = {
    location: { pathname: '/' }, _currentUser: member, _currentProfile: { tier: 'premium' },
    getEffectiveTier: profile => profile.tier, hasFullAccessTier: tier => tier === 'premium',
    sb: { auth: { getSession: async () => ({ data: { session } }) } },
    window: { addEventListener() {} },
    document: { addEventListener() {}, querySelectorAll: selector => selector === '.verbpatterns-card' ? cards : [] },
    AbortController, Date: { now: () => 0 }, setTimeout() {}, clearTimeout() {},
    fetch(url, options) {
      assert.equal(url, '/api/verbpatterns');
      assert.equal(options.cache, 'no-store');
      let resolve;
      const response = new Promise(done => { resolve = done; });
      requests.push({ ...options, resolve });
      return response;
    },
  };
  vm.runInNewContext(loader, page);
  const open = (token = session.access_token) => page.requestVerbPatterns(token, new AbortController().signal);
  return { page, requests, session, open, cards };
}

test('New Practice and General English both open Verb Patterns and reflect account changes', () => {
  for (const [start, end] of [['New Practice', 'Free Exercises'], ['General English', 'Business']]) {
    const section = shell.slice(shell.indexOf('<h2>' + start + '</h2>'), shell.indexOf('<h2>' + end + '</h2>'));
    assert.equal(section.match(/href="\/verbpatterns"/g)?.length, 1);
    const card = section.split('class="ex-card verbpatterns-card"')[1].split('</a>')[0];
    assert.ok(card.includes(VERB_PATTERNS.length + ' verbs'));
    assert.match(section, /class="ex-card verbpatterns-card"[^>]*href="\/verbpatterns" onclick="openVerbPatterns\(event\)"/);
  }
  const { page, cards } = fixture();
  for (const [tier, badge, label] of [
    ['premium', '✓ ePeak+', 'Start Practice →'],
    ['free', 'Free account · A1', 'Start Practice →'],
    [null, 'Free account · A1', 'Create a free account →'],
  ]) {
    page._currentUser = tier ? member : null;
    page._currentProfile = tier ? { tier } : null;
    page.updateVerbPatternsAccess();
    for (const card of cards) {
      assert.equal(card.badge.textContent, badge);
      assert.equal(card.button.textContent, label);
    }
  }
});

test('preparation skips guests, anonymous users and mismatched sessions', async () => {
  const { page, requests } = fixture();
  for (const user of [null, { ...member, is_anonymous: true }, { id: 'different' }]) {
    page._currentUser = user;
    await page.prepareVerbPatterns();
  }
  assert.equal(requests.length, 0);
});

test('the first open shares a single prepared response and later visits recheck access', async () => {
  const { page, requests, open } = fixture();
  await Promise.all([page.prepareVerbPatterns(), page.prepareVerbPatterns()]);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].headers.Authorization, 'Bearer member-token');
  const response = { ok: true };
  requests[0].resolve(response);
  assert.equal(await open(), response);
  open();
  assert.equal(requests.length, 2);
});

test('a sign-out, tier change, refreshed token or expiry discards the prepared bank', async () => {
  for (const change of ['sign-out', 'downgrade', 'refresh', 'expiry']) {
    const { page, requests, session, open } = fixture();
    await page.prepareVerbPatterns();
    if (change === 'sign-out') page._currentUser = null;
    if (change === 'downgrade') page._currentProfile = { tier: 'free' };
    if (change === 'refresh') session.access_token = 'new-token';
    if (change === 'expiry') page.Date.now = () => 60_000;
    page.updateVerbPatternsAccess();
    if (change === 'sign-out') page._currentUser = member;
    open();
    assert.ok(requests[0].signal.aborted, change);
    assert.equal(requests.length, 2, change);
    assert.equal(requests[1].headers.Authorization, 'Bearer ' + session.access_token);
  }
});

test('a failed background check allows a fresh request on click', async () => {
  const { page, requests, open } = fixture();
  await page.prepareVerbPatterns();
  requests[0].resolve({ ok: false, status: 503 });
  await new Promise(resolve => setImmediate(resolve));
  open();
  assert.equal(requests.length, 2);
});

test('a fast error during direct navigation waits for an explicit retry', async () => {
  const { page, requests, open } = fixture();
  page.location.pathname = '/verbpatterns';
  await page.prepareVerbPatterns();
  requests[0].resolve({ ok: false, status: 503 });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal((await open()).status, 503);
  assert.equal(requests.length, 1);
  open();
  assert.equal(requests.length, 2);
});

test('a late initial profile leaves the in-flight check intact and logout still cancels it', async t => {
  const { page, requests, session } = fixture();
  globalThis.document = page.document;
  globalThis.window = page.window;
  t.after(() => { delete globalThis.document; delete globalThis.window; });
  const root = { addEventListener() {}, classList: { contains: () => true } };
  const app = mountVerbPatterns(root, { getSession: async () => session, requestBank: page.requestVerbPatterns });
  await page.prepareVerbPatterns();
  const first = app.setAccess(member, null);
  await app.setAccess(member, true);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].signal.aborted, false);
  assert.doesNotMatch(root.innerHTML, /vp-question/);
  const response = { ok: true, json: async () => ({ userId: member.id, entries: VERB_PATTERNS, plusAccess: true }) };
  requests[0].resolve(response);
  await first;
  assert.match(root.innerHTML, /300 verbs available/);
  const refresh = app.setAccess(member, true, true);
  await Promise.resolve();
  await app.setAccess(null, null);
  assert.ok(requests[1].signal.aborted);
  requests[1].resolve(response);
  await refresh;
  assert.doesNotMatch(root.innerHTML, /vp-question/);
  assert.match(root.innerHTML, /Create a free account to practise 55 A1 verbs.*all 300 verbs/);
});
