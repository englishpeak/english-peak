import { accessLabels, workoutAccess } from './access.js';
import { formatTime, levels, sections, total, twoDigits, workoutName } from './model.js';

const paths = {
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  back: 'M19 12H5m6-6-6 6 6 6',
  next: 'M5 12h14m-6-6 6 6-6 6',
  retry: 'M3 5v6h6 M3.5 11a8.5 8.5 0 1 1 1 6',
  check: 'M4 12l5 5L20 6',
  cross: 'M6 6l12 12M18 6 6 18',
};

function icon(name) {
  return `<svg class="ew-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

// Escape typed words and exercise text before inserting them into the markup.
function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function library(workouts, canStart, scores) {
  return `<div class="ew-library">
    <header>
      <h1 tabindex="-1">English Workout</h1>
      <p>Train your English. One question at a time.</p>
    </header>
    <div class="ew-grid">
      ${workouts.map(({ number }) => {
        const name = workoutName(number);
        const last = scores[name]?.score;
        const completed = Number.isInteger(last);
        const action = !canStart(number) ? 'Unlock' : completed ? 'Retry' : 'Start';
        return `<article class="ew-card">
          <div class="ew-row">
            <h2>${name}</h2>
            <span class="ew-badge">${completed ? icon('check') + 'Completed' : 'Not started'}</span>
          </div>
          <span class="ew-badge ew-access">${accessLabels[workoutAccess(number)]}</span>
          <p>${total} questions <span aria-hidden="true">·</span> CEFR ${levels[0]}–${levels.at(-1)}</p>
          <ul>${sections.map(section => `<li>${section.name}<span>${section.count}</span></li>`).join('')}</ul>
          ${completed ? `<p class="ew-row">Previous score <strong>${last} / ${total}</strong></p>` : ''}
          <button class="ew-primary" data-start="${number}" aria-label="${action} ${name}">${action} Workout ${icon(action === 'Retry' ? 'retry' : 'next')}</button>
        </article>`;
      }).join('')}
    </div>
    <p class="ew-load-error" role="alert"></p>
  </div>`;
}

export function questionHeader(number, attempt, index) {
  const { section, part } = attempt.questions[index];
  return `<div class="ew-row ew-header">
    <h1><span class="ew-mobile-brand">English </span>${workoutName(number)}</h1>
    <div class="ew-metrics">
      <span aria-label="Question ${index + 1} of ${total}"><b>${twoDigits(index + 1)}</b> / ${total}</span>
      <span class="ew-clock">${icon('clock')}<span role="timer" aria-label="Elapsed time">${formatTime(attempt.elapsed)}</span></span>
    </div>
  </div>
  <progress class="ew-progress" max="${total}" value="${total - attempt.remaining}" aria-label="Questions answered"></progress>
  <div class="ew-instructions">
    <p class="ew-label">Part ${part} · ${section.name}</p>
    <p id="ew-instruction">${section.instruction}</p>
  </div>`;
}

const letter = index => 'ABCD'[index];

function optionState(q, answer, index) {
  if (!answer) return '';
  if (index === q.answer) return 'correct';
  return index === answer.value ? 'incorrect' : '';
}

function option(q, answer, index, punctuation = '') {
  const segment = q.section.type === 'error';
  const state = optionState(q, answer, index);
  const label = segment ? letter(index) : letter(index).toLowerCase() + '.';
  const text = escapeText(q.options[index]);
  const mark = state ? icon(state === 'correct' ? 'check' : 'cross') : '';
  return `<button class="${segment ? 'ew-segment' : 'ew-option'}" data-option="${index}" data-state="${state}"
    ${segment ? '' : `aria-keyshortcuts="${letter(index)}"`}
    aria-label="${label} ${text}${state ? ', ' + state : ''}" ${answer ? 'disabled' : ''}>
    <span class="ew-letter">${label}${segment ? mark : ''}</span> ${segment
      ? `<span class="ew-fragment">${text}</span>${punctuation}`
      : text + mark}
  </button>`;
}

export function questionBody(q, answer, draft) {
  if (q.parts) {
    let sentence = escapeText(q.parts[0]);
    q.options.forEach((_, i) => {
      // Keep trailing punctuation on the same line as the selectable phrase.
      const after = q.parts[2 * i + 2];
      const punctuation = after.match(/^[.,!?]*/)[0];
      sentence += option(q, answer, i, punctuation);
      sentence += escapeText(after.slice(punctuation.length));
    });
    return `<div class="ew-prompt ew-sentence" role="group" aria-labelledby="ew-instruction" tabindex="-1">${sentence}</div>`;
  }
  const prompt = escapeText(q.text).replace(/_+/, '<span class="ew-blank" role="img" aria-label="blank"></span>');
  return `<h2 class="ew-prompt" id="ew-prompt" tabindex="-1">${prompt}</h2>` +
    (q.options
      ? `<div class="ew-options" role="group" aria-labelledby="ew-prompt">
          ${q.options.map((_, i) => option(q, answer, i)).join('')}
        </div>`
      : `<form class="ew-cloze">
          <input aria-label="Missing word" aria-describedby="ew-instruction ew-prompt ew-feedback" placeholder="Type one word"
            autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"
            value="${escapeText(answer?.value ?? draft)}" ${answer ? `disabled data-state="${answer.correct ? 'correct' : 'incorrect'}"` : ''}>
          <button type="submit" class="ew-primary" ${answer ? 'disabled' : ''}>Submit Answer</button>
        </form>`);
}

function answerText(q, value) {
  if (!q.options) return escapeText(value);
  const label = q.parts ? letter(value) : letter(value).toLowerCase();
  return label + '. ' + escapeText(q.options[value]);
}

function expected(q) {
  return q.accepted ? q.accepted.map(escapeText).join(' / ') : answerText(q, q.answer);
}

export function feedback(q, answer) {
  if (!answer) return '';
  let detail = '';
  if (q.parts) {
    detail = `${expected(q)} <span aria-label="should be">→</span> <strong>${escapeText(q.correction)}</strong>`;
  } else if (!answer.correct) {
    const word = q.accepted ? `You wrote “${answerText(q, answer.value)}”. ` : '';
    detail = `${word}The correct answer is <strong>${expected(q)}</strong>.`;
  }
  return `<strong>${icon(answer.correct ? 'check' : 'cross')}${answer.correct ? 'Correct' : 'Incorrect'}</strong>
    ${detail ? `<span>${detail}</span>` : ''}`;
}

export function navigator(attempt, index) {
  return `<div class="ew-row ew-nav-title"><span>Questions</span><span>${total - attempt.remaining} of ${total} answered</span></div>
    <div class="ew-numbers">
      ${attempt.answers.map((answer, i) => `<button data-go="${i}" class="${answer ? 'ew-answered' : ''}"
        aria-label="Question ${i + 1}, ${answer ? 'answered' : 'unanswered'}"
        ${index === i ? 'aria-current="step"' : ''}>${i + 1}</button>`).join('')}
    </div>`;
}

export function questionActions(index) {
  const last = index === total - 1;
  return `<button class="ew-secondary ew-prev" data-go="${index - 1}" aria-label="Previous question" ${index ? '' : 'disabled'}>
      ${icon('back')}<span>Previous</span>
    </button>
    <button class="${last ? 'ew-primary' : 'ew-quiet'} ew-finish" data-finish>Finish Workout</button>
    ${last ? '' : `<button class="ew-primary ew-next" data-go="${index + 1}" aria-label="Next question">
      <span>Next</span>${icon('next')}
    </button>`}`;
}

function breakdown(title, rows) {
  return `<section class="ew-breakdown">
    <h2>${title}</h2>
    ${rows.map(({ label, correct, count }) => `<div>
      <span>${label}</span>
      <progress max="${count}" value="${correct}" aria-label="${label}"></progress>
      <b>${correct} / ${count}</b>
    </div>`).join('')}
  </section>`;
}

function review(q, index, answer) {
  const state = !answer ? 'Unanswered' : answer.correct ? 'Correct' : 'Incorrect';
  const original = q.parts ? q.parts.map((part, i) => i % 2 ? `<u>${escapeText(part)}</u>` : escapeText(part)).join('') : escapeText(q.text);
  return `<article class="ew-review" data-result="${state}">
    <div class="ew-row">
      <h3>Question ${twoDigits(index + 1)} <span class="ew-badge">${q.level}</span></h3>
      <strong data-state="${state.toLowerCase()}">${answer ? icon(answer.correct ? 'check' : 'cross') : ''}${state}</strong>
    </div>
    <p class="ew-topic">${escapeText(q.topic)}</p>
    <p class="ew-original">${original}</p>
    <dl>
      <div><dt>Your answer</dt><dd>${answer ? answerText(q, answer.value) : 'Unanswered'}</dd></div>
      <div><dt>Correct answer</dt><dd>${expected(q)}${q.parts ? ' → ' + escapeText(q.correction) : ''}</dd></div>
    </dl>
    <h4>${q.parts ? 'Corrected' : 'Completed'} sentence</h4>
    <p>${escapeText(q.completed)}</p>
    <h4>Explanation</h4>
    <p>${escapeText(q.explanation)}</p>
  </article>`;
}

export function results(number, attempt, result) {
  const { score, percentage, incorrect, unanswered, seconds, bySection, byLevel } = result;
  const filters = { All: total, Correct: score, Incorrect: incorrect };
  if (unanswered) filters.Unanswered = unanswered;
  return `<header>
      <div class="ew-row">
        <p class="ew-label">${workoutName(number)}</p>
        <p class="ew-saved" role="status"></p>
      </div>
      <h1 tabindex="-1">Workout results</h1>
    </header>
    <div class="ew-summary">
      <div class="ew-score">${score}<span>/ ${total}</span><b>${percentage}%</b></div>
      <dl>${Object.entries({ Correct: score, Incorrect: incorrect, Unanswered: unanswered, 'Total time': formatTime(seconds) })
        .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
    </div>
    <div class="ew-breakdowns">
      ${breakdown('By section', bySection)}
      ${breakdown('By CEFR level', byLevel)}
    </div>
    <p class="ew-note">These results describe this workout only. They do not certify a CEFR level.</p>
    <h2 class="ew-review-heading">Answer review</h2>
    <div class="ew-filters" role="group" aria-label="Filter questions">
      ${Object.entries(filters).map(([label, count]) => `<button data-filter="${label}" aria-pressed="${label === 'All'}">${label} · ${count}</button>`).join('')}
    </div>
    <div class="ew-reviews">${attempt.questions.map((q, i) => review(q, i, attempt.answers[i])).join('')}</div>
    <p class="ew-empty" role="status" hidden></p>`;
}

export const resultsActions = `<button class="ew-secondary" data-library>${icon('back')} All workouts</button>
  <button class="ew-primary" data-retry>${icon('retry')} Retry<span> Workout</span></button>`;
