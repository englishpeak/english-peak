import { mountAppearance } from '../src/appearance.js';
import { cleanWord, entryPath, maxLength, validWord } from './query.js';
import { recentSearches } from './history.js';
import * as view from './view.js';

export function mountDictionary(root) {
  root.innerHTML = view.layout;
  mountAppearance(root, 'ep-dictionary-appearance');
  const scroll = root.querySelector('.dict-scroll');
  const content = root.querySelector('.dict-content');
  const status = root.querySelector('[role="status"]');
  const form = root.querySelector('form');
  const input = form.querySelector('input');
  const clear = form.querySelector('.dict-clear');
  const recent = recentSearches();
  const synth = window.speechSynthesis;
  let voices = [];
  let speaking;
  let request;
  let retryAt = 0;
  let headword;
  let copyTimer;

  input.maxLength = maxLength;
  function updateInput() {
    clear.hidden = !input.value && root.dataset.screen === 'start';
    form.querySelector('[type="submit"]').disabled = !input.value.trim();
  }

  function refreshVoices() {
    const panel = content.querySelector('.dict-speech');
    if (!panel || !synth || !window.SpeechSynthesisUtterance) return;
    const available = synth.getVoices();
    voices = [];
    for (const [region, language] of [['US', 'en-us'], ['UK', 'en-gb']]) {
      const voice = available.find(v => v.lang.replace('_', '-').toLowerCase() === language);
      if (voice) voices.push({ region, voice });
    }
    view.speechControls(panel, voices);
  }
  synth?.addEventListener?.('voiceschanged', refreshVoices);

  function speak(region) {
    const voice = voices.find(item => item.region === region)?.voice;
    if (!voice || !headword) return;
    if (speaking) synth.cancel();
    const utterance = new SpeechSynthesisUtterance(headword);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    speaking = utterance;
    utterance.onend = utterance.onerror = event => {
      if (speaking !== utterance) return;
      speaking = null;
      if (event.type === 'error') status.textContent = 'Synthetic pronunciation is unavailable.';
    };
    synth.speak(utterance);
  }

  function close() {
    request?.controller.abort();
    request = null;
    headword = null;
    if (speaking) {
      speaking = null;
      synth.cancel();
    }
    clearTimeout(copyTimer);
  }

  function showStart() {
    root.dataset.screen = 'start';
    content.replaceChildren(view.start(recent.latest()));
    status.textContent = '';
    content.removeAttribute('aria-busy');
    updateInput();
  }

  function showError(code) {
    const error = view.errorMessage(code);
    content.replaceChildren(error);
    content.removeAttribute('aria-busy');
    status.textContent = error.querySelector('h1').textContent + ' ' + error.querySelector('p').textContent;
  }

  async function openRoute() {
    const raw = new URLSearchParams(location.search).get('word') || '';
    const word = cleanWord(raw);
    const key = word.toLowerCase();
    input.value = word;
    if (request?.key === key) {
      updateInput();
      return;
    }
    close();
    scroll.scrollTop = 0;
    document.title = 'ePeak Dictionary';
    if (!raw.trim()) {
      showStart();
      if (matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true });
      return;
    }
    root.dataset.screen = 'entry';
    updateInput();
    if (!validWord(word)) return showError(400);
    if (Date.now() < retryAt) return showError(429);

    const controller = new AbortController();
    request = { controller, key };
    const timer = setTimeout(() => controller.abort(), 12000);
    content.setAttribute('aria-busy', 'true');
    content.replaceChildren(view.loading());
    status.textContent = 'Looking up ' + word + '…';
    try {
      const response = await fetch('/api/dictionary?word=' + encodeURIComponent(key), {
        signal: controller.signal, credentials: 'omit',
      });
      if (request?.controller !== controller) return;
      if (response.status === 429) retryAt = Date.now() + (Number(response.headers.get('Retry-After')) || 60) * 1000;
      if (!response.ok) return showError([400, 404, 429].includes(response.status) ? response.status : 503);
      const data = await response.json();
      if (request?.controller !== controller) return;
      if (typeof data.word !== 'string' || !data.entries?.length) return showError(503);
      const article = view.article(data);
      content.replaceChildren(article);
      content.removeAttribute('aria-busy');
      headword = data.word;
      document.title = headword + ' | ePeak Dictionary';
      recent.add(headword);
      status.textContent = 'Showing definitions for ' + headword + '.';
      refreshVoices();
      if (document.activeElement !== input) article.querySelector('h1').focus({ preventScroll: true });
    } catch {
      if (request?.controller === controller) showError(503);
    } finally {
      clearTimeout(timer);
      if (request?.controller === controller) request = null;
    }
  }

  function navigate(word) {
    const path = entryPath(word);
    if (path !== location.pathname + location.search) history.pushState({ exercise: 'dictionary' }, '', path);
    openRoute();
  }

  input.addEventListener('input', updateInput);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const word = cleanWord(input.value);
    if (!word) return;
    input.blur();
    navigate(word);
  });
  clear.addEventListener('click', () => {
    navigate('');
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      clear.click();
    }
  });

  async function copy(button) {
    const url = location.origin + entryPath(new URLSearchParams(location.search).get('word'));
    try {
      await navigator.clipboard.writeText(url);
      if (!button.isConnected) return;
      status.textContent = 'Link copied.';
      button.lastChild.textContent = 'Copied';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { button.lastChild.textContent = 'Copy link'; }, 2000);
    } catch {
      if (button.isConnected) window.prompt('Copy this link', url);
    }
  }

  content.addEventListener('click', event => {
    const link = event.target.closest('[data-word]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(cleanWord(link.dataset.word));
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    switch (button.dataset.action) {
      case 'retry': openRoute(); break;
      case 'copy': copy(button); break;
      case 'speak': speak(button.dataset.region); break;
      case 'remove':
      case 'forget':
        if (button.dataset.term) recent.remove(button.dataset.term);
        else recent.clear();
        showStart();
        input.focus({ preventScroll: true });
        break;
    }
  });

  return { openRoute, close };
}
