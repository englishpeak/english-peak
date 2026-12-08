export const SESSION_SIZE = 10;

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function normalizeAnswer(answer) {
  return answer.trim().toLowerCase();
}

export function answerOptions(entry, random = Math.random) {
  return shuffle([entry.opposite, ...entry.distractors], random);
}

export function createRound(pool, random = Math.random) {
  const entries = shuffle(pool, random).slice(0, SESSION_SIZE);
  const mistakes = [];
  let index = 0;
  let score = 0;
  let answered = false;

  return {
    get current() { return entries[index]; },
    get number() { return index + 1; },
    get size() { return entries.length; },
    get completed() { return index + Number(answered); },
    get score() { return score; },
    mistakes,
    submit(answer) {
      const entry = entries[index];
      const guess = normalizeAnswer(answer);
      if (!entry || answered || !guess) return null;

      answered = true;
      const correct = [entry.opposite, ...(entry.variants ?? [])].some(word => normalizeAnswer(word) === guess);
      if (correct) score++;
      else mistakes.push(entry);
      return correct;
    },
    advance() {
      if (!answered) return false;
      index++;
      answered = false;
      return true;
    },
  };
}

export function mountOpposites(root, entries) {
  const template = document.getElementById('opposites-template');
  root.replaceChildren(template.content.cloneNode(true));

  const find = name => root.querySelector(`#opposites-${name}`);
  const modes = root.querySelectorAll('[data-mode]');
  const question = find('round');
  const word = find('word');
  const choices = find('options');
  const form = find('form');
  const input = find('answer');
  const check = find('check');
  const feedback = find('feedback');
  const next = find('next');
  const summary = find('summary');
  const retry = find('retry-mistakes');
  const progress = find('progress');
  const score = find('score');
  let mode = 'easy';
  let round;

  function updateTally() {
    progress.max = round.size;
    progress.value = round.completed;
    score.textContent = `Score ${round.score} / ${round.size}`;
  }

  function submit(answer, selection) {
    const correct = round.submit(answer);
    if (correct === null) return;

    const opposite = round.current.opposite.toLowerCase();
    if (selection) {
      for (const choice of choices.children) {
        choice.disabled = true;
        if (choice.textContent === opposite) choice.dataset.result = 'correct';
      }
      if (!correct) selection.dataset.result = 'incorrect';
    } else {
      input.readOnly = true;
      input.dataset.result = correct ? 'correct' : 'incorrect';
      input.setAttribute('aria-invalid', String(!correct));
      check.disabled = true;
    }

    updateTally();
    feedback.dataset.result = correct ? 'correct' : 'incorrect';
    feedback.textContent = correct ? 'Well done!' : `Keep practising! The correct opposite is ${opposite}.`;
    next.textContent = round.number === round.size ? 'See Results' : 'Next Word';
    next.hidden = false;
    next.focus();
  }

  function renderQuestion(focus) {
    const entry = round.current;
    const isEasy = mode === 'easy';
    word.textContent = entry.word.toLowerCase();
    find('question-number').textContent = `Question ${round.number} of ${round.size}`;
    updateTally();
    feedback.textContent = '';
    next.hidden = true;

    choices.replaceChildren();
    choices.hidden = !isEasy;
    form.hidden = isEasy;
    if (isEasy) {
      for (const option of answerOptions(entry)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = option.toLowerCase();
        button.addEventListener('click', () => submit(option, button));
        choices.append(button);
      }
    } else {
      input.value = '';
      input.readOnly = false;
      delete input.dataset.result;
      input.removeAttribute('aria-invalid');
      check.disabled = true;
      find('answer-label').textContent = entry.prefix ? 'Add a negative prefix to form the opposite.' : 'Type the opposite.';
    }

    if (focus) {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        word.animate?.([{ opacity: 0.6 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
      }
      (isEasy ? word : input).focus();
    }
  }

  function renderSummary() {
    question.hidden = true;
    summary.hidden = false;
    find('final-score').textContent = `${round.score} / ${round.size} correct`;
    find('accuracy').textContent = `${Math.round(round.score / round.size * 100)}% accuracy`;

    const hasMistakes = round.mistakes.length > 0;
    const list = find('mistakes');
    list.replaceChildren();
    for (const entry of round.mistakes) {
      const item = document.createElement('li');
      const opposite = document.createElement('strong');
      opposite.textContent = entry.opposite.toLowerCase();
      item.append(`${entry.word.toLowerCase()} → `, opposite);
      list.append(item);
    }
    find('review').hidden = !hasMistakes;
    retry.hidden = !hasMistakes;
    find('summary-title').focus();
  }

  function startRound(pool, focus = true) {
    round = createRound(pool);
    summary.hidden = true;
    question.hidden = false;
    renderQuestion(focus);
  }

  for (const button of modes) {
    button.addEventListener('click', () => {
      if (mode === button.dataset.mode) return;
      mode = button.dataset.mode;
      for (const toggle of modes) toggle.setAttribute('aria-pressed', String(toggle === button));
      startRound(entries);
    });
  }

  input.addEventListener('input', () => { check.disabled = !normalizeAnswer(input.value); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    submit(input.value);
  });
  next.addEventListener('click', () => {
    if (!round.advance()) return;
    if (round.current) renderQuestion(true);
    else renderSummary();
  });
  find('play-again').addEventListener('click', () => startRound(entries));
  retry.addEventListener('click', () => startRound(round.mistakes));

  startRound(entries, false);
}
