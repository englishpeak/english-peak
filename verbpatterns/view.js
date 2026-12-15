import { LEVELS, PATTERNS } from './session.js';

const paths = {
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  shuffle: '<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3.5-1 5-3.2m4-5.6C15.5 7 17 6 19 6h2m-3-3 3 3-3 3"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  next: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  previous: '<path d="M20 12H4m6 6-6-6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  book: '<path d="M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
};

export function icon(name) {
  return `<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function accessPanel(state) {
  const messages = {
    loading: 'Checking your account…',
    signIn: 'Create a free account to practise the 15 A1 verbs. With ePeak+, you can practise all 60 verbs from A1 to C2.',
    error: 'We couldn’t load the verbs. Check your connection and try again.',
  };
  return `<div class="vp-wrap"><section class="ep-card vp-access">
    <h1 class="ep-heading">Verb Patterns</h1>
    <p role="status">${messages[state]}</p>
    ${state === 'signIn' ? `<div class="vp-actions">
      <button class="ep-btn-primary" data-action="register">Create a free account</button>
      <button class="vp-secondary" data-action="login">Sign in</button>
    </div>` : ''}
    ${state === 'error' ? '<button class="ep-btn-primary" data-action="retry">Try again</button>' : ''}
  </section></div>`;
}

function filters(session, review) {
  const buttons = LEVELS.map(level => {
    const locked = !session.available.includes(level);
    const absent = review && !review.available.includes(level);
    const selected = (review ?? session).levels.includes(level);
    const status = locked ? 'aria-label="' + level + ', unlock with ePeak+"' :
      absent ? 'disabled title="No mistakes at this level"' : '';
    return `<button data-level="${level}" aria-pressed="${selected}" ${status}>
      ${level}${locked ? icon('lock') : ''}</button>`;
  });
  const count = (review ?? session).pool.length;
  return `<div class="vp-filters">
    <span id="vp-filter-label">CEFR levels</span>
    <div class="vp-levels" role="group" aria-labelledby="vp-filter-label">${buttons.join('')}</div>
    <span class="vp-count">${count} ${count === 1 ? 'verb' : 'verbs'} available</span>
  </div>`;
}

export function verbList(session, search = '') {
  const query = search.trim().toLowerCase();
  const rows = session.pool
    .filter(entry => entry.verb.includes(query))
    .sort((a, b) => a.verb.localeCompare(b.verb, 'en'))
    .map(({ id, verb, level }) => `
      <button data-verb="${escape(id)}" aria-current="${session.current.id === id}">
        <span class="ep-badge vp-tag">${escape(level)}</span>${escape(verb)}
        ${session.answered.has(id) ? icon('check') + '<span class="vp-sr">Answered</span>' : ''}
      </button>`);
  return rows.join('') || '<p role="status">No matching verbs.</p>';
}

function toolbar(session) {
  const total = session.pool.length;
  const done = session.summary.total;
  return `<div class="vp-toolbar">
    <div class="vp-progress">
      <span><strong>${done} / ${total}</strong> completed</span>
      <progress value="${done}" max="${total}" aria-label="Verbs completed"></progress>
    </div>
    <details class="vp-bank">
      <summary>${icon('list')} Verb list ${icon('chevron')}</summary>
      <div class="vp-menu">
        <input type="search" placeholder="Search verbs" aria-label="Search verbs" spellcheck="false" autocomplete="off">
        <div class="vp-results" role="group" aria-label="Verbs in alphabetical order">${verbList(session)}</div>
      </div>
    </details>
    <button data-action="shuffle" aria-label="Shuffle" title="Shuffle remaining verbs"
      ${session.nextEntry ? '' : 'disabled'}>
      ${icon('shuffle')}<span>Shuffle</span>
    </button>
  </div>`;
}

/** @param {import('./session.js').Comparison[]} comparisons */
export function meaningChanges(comparisons) {
  return `<section class="vp-comparison">
    <h3>Meaning changes</h3>
    <div>${comparisons.map(({ pattern, meaning, example }) => `
      <div><h4>${escape(pattern)}</h4><p>${escape(meaning)}</p><p><em>${escape(example)}</em></p></div>
    `).join('')}</div>
  </section>`;
}

function grammarNote(entry) {
  return `<section class="vp-note" aria-labelledby="vp-note-heading">
    <h2 id="vp-note-heading">${icon('book')} Grammar note</h2>
    ${entry.definition ? `<p><strong>${escape(entry.verb)}</strong> — ${escape(entry.definition)}</p>` : ''}
    <p>${escape(entry.note)}</p>
    ${entry.context ? `<p>${escape(entry.context)}</p>` : ''}
    ${entry.comparison ? meaningChanges(entry.comparison) : ''}
  </section>`;
}

function sentences(entry, chosen) {
  const [start, end] = entry.template.split('________').map(escape);
  if (!chosen) return `<p>${start}<span class="vp-blank"><span class="vp-sr">blank</span></span>${end}</p>`;
  const completed = pattern => `<p>${start}<strong>${escape(entry.answers[pattern])}</strong>${end}</p>`;
  return completed(chosen) + Object.keys(entry.answers).filter(pattern => pattern !== chosen)
    .map(pattern => `<span class="vp-also">Also correct</span>${completed(pattern)}`).join('');
}

function exercise(entry, chosen) {
  const buttons = Object.entries(PATTERNS).map(([pattern, label]) => {
    const right = chosen && Object.hasOwn(entry.answers, pattern);
    const form = escape(entry.forms[pattern]);
    const result = right ? `class="vp-right" aria-label="${form}, ${label}, correct"` : '';
    return `<button data-pattern="${pattern}" ${chosen ? 'disabled' : ''} ${result}>
      <span class="vp-form">${form}</span>
      <span class="vp-pattern">${right ? icon('check') : ''}${label}</span>
    </button>`;
  });
  return `<div class="vp-question">
    <span class="ep-badge vp-tag">${escape(entry.level)}</span>
    <h1 tabindex="-1">${escape(entry.verb)}</h1>
    <p id="vp-instruction">Choose a form of <strong>${escape(entry.complement)}</strong> that fits the sentence.</p>
    <div class="vp-options" role="group" aria-labelledby="vp-instruction">${buttons.join('')}</div>
    <div class="vp-sentences" tabindex="-1">${sentences(entry, chosen)}</div>
    <p class="vp-feedback" role="status" aria-atomic="true"></p>
  </div>
  ${chosen ? grammarNote(entry) : ''}`;
}

function summary({ total, first, accuracy, retries }) {
  return `<section class="vp-summary" aria-labelledby="vp-summary-heading">
    <h2 class="ep-heading" id="vp-summary-heading" tabindex="-1">Session summary</h2>
    <dl>
      <div><dt>Verbs practised</dt><dd>${total}</dd></div>
      <div><dt>Correct on first try</dt><dd>${first}</dd></div>
      <div><dt>First-attempt accuracy</dt><dd>${accuracy}%</dd></div>
      <div><dt>Needed another try</dt><dd>${retries}</dd></div>
    </dl>
    <div class="vp-actions">
      <button class="ep-btn-primary" data-action="again">Practise again</button>
      <button class="vp-secondary" data-action="review" ${retries ? '' : 'disabled'}>Review mistakes</button>
    </div>
  </section>`;
}

/** @param {import('./session.js').PracticeSession} session @param {import('./session.js').PracticeSession | null} review */
export function practice(session, review) {
  const round = review ?? session;
  const chosen = round.answered.get(round.current.id);
  const complete = !round.remaining.length;
  return `<div class="vp-wrap">
    ${review ? '<div class="vp-review"><strong>Reviewing mistakes</strong><button data-action="return">Back to session</button></div>' : ''}
    ${filters(session, review)}
    <article class="ep-card vp-card">
      ${toolbar(round)}
      ${exercise(round.current, chosen)}
      <div class="vp-navigation">
        <button data-action="previous" ${round.history.length ? '' : 'disabled'}>${icon('previous')} Previous</button>
        ${complete ? '<button class="ep-btn-primary" data-action="summary">View summary</button>' :
          `<button class="ep-btn-primary" data-action="next" ${chosen ? '' : 'disabled'}>Next verb ${icon('next')}</button>`}
      </div>
      ${complete ? summary(round.summary) : ''}
    </article>
  </div>`;
}
