import { entryPath, maxLength } from './query.js';

const paths = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  clear: '<path d="m6 6 12 12M6 18 18 6"/>',
  history: '<path d="M3 4v5h5M3.5 9a9 9 0 1 1 .5 7M12 7v5l3 2"/>',
  link: '<path d="m9 15 6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3M17 12l2-2a4 4 0 0 0-6-6l-3 3"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
};

function icon(name) {
  return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}

// Only fixed UI markup uses HTML. Provider and storage values become text nodes.
export const layout = `
  <div class="dict-scroll">
    <div class="dict-page">
      <header class="dict-intro">
        <h1 class="ep-heading">ePeak Dictionary</h1>
        <p>No ads. No distractions. Just English.</p>
      </header>
      <div class="dict-toolbar">
        <form role="search" aria-label="Dictionary">
          ${icon('search')}
          <input type="search" autocomplete="off" autocapitalize="none" spellcheck="false"
            enterkeyhint="search" aria-label="English word or expression" placeholder="Search for an English word...">
          <button type="button" class="dict-clear" aria-label="Clear search" hidden>${icon('clear')}</button>
          <button type="submit" class="dict-submit" aria-label="Search"><span>Search</span>${icon('arrow')}</button>
        </form>
      </div>
      <div class="dict-announcement" role="status" aria-atomic="true"></div>
      <div class="dict-content"></div>
    </div>
  </div>
  <button type="button" class="ew-appearance"></button>`;

function make(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}

function button(action, label, symbol) {
  const element = make('button', 'dict-' + action);
  element.type = 'button';
  element.dataset.action = action;
  if (symbol) element.innerHTML = icon(symbol);
  if (label) element.append(label);
  return element;
}

function wordLink(word) {
  const link = make('a', 'dict-word', word);
  link.href = entryPath(word);
  link.dataset.word = word;
  return link;
}

export function start(words) {
  const group = make('section', 'dict-start');
  if (!words.length) {
    group.setAttribute('aria-label', 'Suggested words');
    const suggestions = make('div', 'dict-suggestions');
    for (const word of ['resilience', 'eloquent', 'serendipity', 'endeavour', 'ubiquitous']) {
      suggestions.append(wordLink(word));
    }
    group.append(suggestions);
  } else {
    const heading = make('h2');
    heading.innerHTML = icon('history') + 'Recent searches';
    const row = make('div', 'dict-row');
    row.append(heading, button('forget', 'Clear history'));
    group.append(row);
    for (const word of words) {
      const item = make('div', 'dict-row');
      const remove = button('remove', '', 'clear');
      remove.setAttribute('aria-label', 'Remove ' + word + ' from history');
      remove.dataset.term = word;
      item.append(wordLink(word), remove);
      group.append(item);
    }
  }
  return group;
}

const messages = {
  400: ['Check your search.', `Enter an English word or expression of up to ${maxLength} characters.`],
  404: ["We couldn't find that word.", 'Check your spelling or try another word or expression.'],
  429: ['The dictionary is receiving a high number of requests.', 'Please try again shortly.'],
  503: ['The dictionary is temporarily unavailable.', 'Please try again in a moment.'],
};

export function errorMessage(code) {
  const [title, hint] = messages[code] || messages[503];
  const error = make('div', 'dict-error');
  error.append(make('h1', '', title), make('p', '', hint));
  if (code === 503) error.append(button('retry', 'Try again'));
  return error;
}

export function loading() {
  const skeleton = make('div', 'dict-loading');
  skeleton.setAttribute('aria-hidden', 'true');
  skeleton.innerHTML = '<div></div><div></div><div></div><div></div>';
  return skeleton;
}

function addRelations(container, item) {
  for (const type of ['synonyms', 'antonyms']) {
    if (!item[type].length) continue;
    const line = make('div', 'dict-related');
    line.append(make('span', '', type === 'synonyms' ? 'Synonyms' : 'Antonyms'));
    for (const word of item[type]) line.append(wordLink(word));
    container.append(line);
  }
}

function meanings(senses) {
  const list = make('ol', 'dict-senses');
  for (const sense of senses) {
    const item = make('li');
    // Some glosses repeat the same parenthetical labels verbatim.
    const prefix = '(' + sense.labels.join(', ') + ') ';
    const repeated = sense.labels.length && sense.definition.startsWith(prefix);
    if (sense.labels.length) item.append(make('div', 'dict-labels', sense.labels.join(' · ')));
    if (sense.definition) {
      item.append(make('p', 'dict-definition', repeated ? sense.definition.slice(prefix.length) : sense.definition));
    }
    for (const example of sense.examples) item.append(make('p', 'dict-example', example));
    addRelations(item, sense);
    if (sense.children.length) item.append(meanings(sense.children));
    list.append(item);
  }
  return list;
}

function addForms(section, forms) {
  if (!forms.length) return;
  const details = make('details', 'dict-forms');
  const list = make('ul');
  for (const form of forms) {
    const row = make('li');
    row.append(make('strong', '', form.word), make('span', '', form.labels.join(' · ')));
    list.append(row);
  }
  details.append(make('summary', '', 'Word forms'), list);
  section.append(details);
}

function addPronunciations(parent, pronunciations) {
  if (!pronunciations.length) return;
  const group = make('div', 'dict-phonetics');
  const more = make('details');
  more.append(make('summary', '', 'More pronunciations'));
  // Keep the original dialect labels. Put the common US/UK variants first.
  const variants = new Map();
  for (const { notation, value, labels } of pronunciations) {
    const regions = labels.map(label => {
      if (label === 'General American') return 'US (General American)';
      if (label === 'Received Pronunciation') return 'UK (Received Pronunciation)';
      return label;
    });
    if (notation === 'enpr') regions.push('enPR');
    const region = regions.join(', ');
    if (!variants.has(region)) variants.set(region, []);
    variants.get(region).push(value);
  }
  const priority = ([region]) => /\b(US|UK)\b/.test(region) ? 0 : 1;
  const groups = [...variants].sort((a, b) => priority(a) - priority(b));
  groups.forEach(([region, values], index) => {
    const variant = make('span', 'dict-variant');
    if (region) variant.append(make('span', '', region));
    variant.append(make('span', 'dict-ipa', values.join(' · ')));
    (index < 3 ? group : more).append(variant);
  });
  if (groups.length > 3) group.append(more);
  parent.append(group);
}

export function speechControls(container, voices) {
  container.replaceChildren();
  if (!voices.length) return;
  container.append(make('span', '', 'Synthetic voice'));
  for (const { region } of voices) {
    const play = button('speak', region, 'sound');
    play.dataset.region = region;
    play.setAttribute('aria-label', 'Play synthetic ' + region + ' pronunciation');
    container.append(play);
  }
}

function attribution(source) {
  const footer = make('footer', 'dict-attribution');
  function link(name, url) {
    const anchor = make('a', '', name);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }
  footer.append('Dictionary data provided by ', link(source.providerName, source.provider), ' and ',
    link('Wiktionary', source.url), '. Adapted and reformatted under ',
    link(source.license.name, source.license.url), '.');
  return footer;
}

export function article({ word, entries, source }) {
  const page = make('article');
  const heading = make('div', 'dict-row');
  const title = make('h1', '', word);
  title.tabIndex = -1;
  heading.append(title, button('copy', 'Copy link', 'link'));
  page.append(heading);
  const first = JSON.stringify(entries[0].pronunciations);
  const shared = entries.every(e => JSON.stringify(e.pronunciations) === first);
  if (shared) addPronunciations(page, entries[0].pronunciations);
  page.append(make('div', 'dict-speech'));

  const jump = make('nav', 'dict-index');
  jump.setAttribute('aria-label', 'Jump to a dictionary entry');
  if (entries.length > 1) page.append(jump);
  const totals = new Map();
  for (const { category } of entries) totals.set(category, (totals.get(category) || 0) + 1);
  const counts = new Map();
  for (const entry of entries) {
    const section = make('section', 'dict-entry');
    const category = entry.category || 'Entry';
    const number = (counts.get(category) || 0) + 1;
    counts.set(category, number);
    const repeat = totals.get(entry.category) > 1;
    const label = category + (repeat ? ' ' + number : '');
    const h2 = make('h2', '', label);
    h2.tabIndex = -1;
    if (entries.length > 1) {
      const go = button('jump', label);
      go.addEventListener('click', () => {
        h2.focus({ preventScroll: true });
        h2.scrollIntoView({ block: 'start' });
      });
      jump.append(go);
    }
    section.append(h2);
    if (!shared) addPronunciations(section, entry.pronunciations);
    addForms(section, entry.forms);
    section.append(meanings(entry.senses));
    addRelations(section, entry);
    page.append(section);
  }
  page.append(attribution(source));
  return page;
}
