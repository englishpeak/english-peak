import { canAccessWorkout, workoutAccess } from './access.js';
import { createAttempt, formatTime, nextAppearance, pickQuestionColour, prepareQuestions, questionPalette, total, twoDigits, workoutName, workouts } from './model.js';
import * as view from './views.js';

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  return null;
}

function save(key, data) {
  // A private browser can block storage. The session still works in memory.
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

const appearanceKey = 'ep-workouts-appearance';
const appearanceActions = {
  white: ['🪄', 'Switch to a random colour'],
  colour: ['🌙', 'Switch to dark mode'],
  dark: ['⚪️', 'Switch to white mode'],
};

export function setupAppearance(root) {
  const button = root.querySelector('.ew-appearance');
  let currentQuestion = null;
  let colours = [];
  let appearance = read(appearanceKey);
  if (!appearance || !Object.hasOwn(appearanceActions, appearance.mode) ||
      (appearance.colour != null && !questionPalette.includes(appearance.colour))) {
    appearance = { mode: 'white' };
  }

  function apply() {
    const [icon, label] = appearanceActions[appearance.mode];
    root.dataset.mode = appearance.mode;
    root.style.setProperty('--ew-colour', appearance.colour || questionPalette[0]);
    button.textContent = icon;
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  apply();
  button.addEventListener('click', () => {
    appearance = nextAppearance(appearance);
    if (appearance.mode === 'colour' && currentQuestion !== null) {
      colours = [];
      colours[currentQuestion] = appearance.colour;
    }
    apply();
    save(appearanceKey, appearance);
  });

  return function setQuestion(index) {
    currentQuestion = index;
    if (index === null) {
      colours = [];
      return;
    }
    if (appearance.mode !== 'colour') return;
    colours[index] ??= pickQuestionColour(colours, appearance.colour);
    appearance.colour = colours[index];
    apply();
    save(appearanceKey, appearance);
  };
}

export function mountWorkouts(root, { signIn, upgrade, getSession, loadHistory, saveScore }) {
  root.innerHTML = `
    <div class="ew-scroll"><div class="ew-content"></div></div>
    <footer class="ew-footer"><div class="ew-actions"></div></footer>
    <button type="button" class="ew-appearance"></button>
    <dialog class="ew-confirm" aria-labelledby="ew-confirm-title" aria-describedby="ew-remaining">
      <h2 id="ew-confirm-title">Finish Workout?</h2>
      <p id="ew-remaining"></p>
      <form method="dialog">
        <button class="ew-secondary" autofocus>Keep going</button>
        <button class="ew-primary" data-confirm>Finish Workout</button>
      </form>
    </dialog>`;
  const setAppearanceQuestion = setupAppearance(root);

  const scroll = root.querySelector('.ew-scroll');
  const content = root.querySelector('.ew-content');
  const actions = root.querySelector('.ew-actions');
  const dialog = root.querySelector('dialog');
  window.addEventListener('popstate', () => dialog.close());
  let userId;
  let user;
  let profile;
  let request = 0;
  let loading = false;
  let scores;
  let workout;
  let attempt;
  let drafts;
  let index;
  let timer;

  const canStart = number => canAccessWorkout(number, user, profile);
  const scoreKey = () => 'ep-workouts-scores:' + (userId || 'guest');

  function showLibrary(focus = false) {
    request++;
    loading = false;
    clearInterval(timer);
    dialog.close();
    workout = attempt = drafts = null;
    setAppearanceQuestion(null);
    root.dataset.screen = 'library';
    content.innerHTML = view.library(workouts, canStart, scores);
    actions.replaceChildren();
    scroll.scrollTop = 0;
    if (focus) content.querySelector('h1').focus({ preventScroll: true });
  }

  function returnToLibrary() {
    if (location.pathname.startsWith('/workouts/')) {
      history.replaceState({ exercise: 'workouts' }, '', '/workouts');
    }
    showLibrary(true);
  }

  async function setAccess(account, details) {
    const id = account && !account.is_anonymous ? account.id : null;
    const changed = userId !== id;
    if (!changed && profile === details) return;
    const previousUser = userId;
    userId = id;
    user = account;
    profile = details;
    if (changed) scores = read(scoreKey()) || {};
    if (!workout) showLibrary();
    else if ((changed && previousUser) || (!loading && !canStart(workout.number))) returnToLibrary();
    if (!changed || !id) return;

    // Synchronize signed-in results without blocking practice or replacing a newer local score.
    try {
      const { data } = await loadHistory(id);
      if (!data?.length || id !== userId) return;
      for (const { number } of workouts) {
        const name = workoutName(number);
        const last = data.find(row => row.exercise_name === name);
        if (last && Number.isInteger(last.score) && (!scores[name] || Date.parse(last.completed_at) > scores[name].time)) {
          scores[name] = { score: last.score, time: Date.parse(last.completed_at) };
        }
      }
      if (!workout) showLibrary();
    } catch (error) {
      console.warn('Could not read workout scores.', error);
    }
  }

  function openRoute() {
    const number = Number(location.pathname.split('/')[2]);
    if (workout?.number === number && !loading) return;
    const selected = workouts.find(item => item.number === number);
    if (workout) showLibrary();
    if (selected) start(selected);
    else if (number) returnToLibrary();
  }

  async function loadSet(number) {
    if (workoutAccess(number) === 'public') return { set: (await import('./sets/01.js')).default };
    const session = await getSession();
    if (!session?.access_token || session.user.id !== userId) return { status: 401 };
    const response = await fetch('/api/workouts?workout=' + number, {
      headers: { Authorization: 'Bearer ' + session.access_token },
      cache: 'no-store',
    });
    if (response.status === 401 || response.status === 403) return { status: response.status };
    if (!response.ok) throw new Error('Could not fetch workout');
    const data = await response.json();
    if (data.userId !== userId) throw new Error('Workout account changed');
    return { set: data.set };
  }

  async function start(selected) {
    if (!selected) return;
    const { number } = selected;
    const access = workoutAccess(number);
    // A profile may still be loading on a deep link. The API always verifies protected sets.
    if (!canStart(number) && (!userId || profile)) {
      returnToLibrary();
      return access === 'plus' ? upgrade() : signIn();
    }
    workout = selected;
    loading = true;
    const pending = ++request;
    const path = location.pathname;
    try {
      const { set, status } = await loadSet(number);
      if (pending !== request || location.pathname !== path) return;
      loading = false;
      if (status) {
        returnToLibrary();
        return status === 401 ? signIn() : upgrade();
      }
      attempt = createAttempt(prepareQuestions(set));
      drafts = [];
      root.dataset.screen = 'practice';
      content.innerHTML = `<header></header>
        <div class="ew-exercise">
          <div class="ew-body"></div>
          <div id="ew-feedback" role="status" aria-atomic="true"></div>
        </div>
        <nav class="ew-navigator" aria-label="Jump to question"></nav>`;
      goTo(0);
      if (!Number(path.split('/')[2])) {
        history.pushState({ exercise: 'workouts' }, '', '/workouts/' + twoDigits(number));
      }
      clearInterval(timer);
      timer = setInterval(() => {
        content.querySelector('[role="timer"]').textContent = formatTime(attempt.elapsed);
      }, 1000);
    } catch (error) {
      if (pending !== request || location.pathname !== path) return;
      console.warn('Could not start workout.', error);
      returnToLibrary();
      content.querySelector('.ew-load-error').textContent = 'This workout could not load. Please try again.';
    }
  }

  function goTo(position) {
    if (!attempt.questions[position]) return;
    index = position;
    setAppearanceQuestion(index);
    content.querySelector('header').innerHTML = view.questionHeader(workout.number, attempt, index);
    actions.innerHTML = view.questionActions(index);
    renderAnswer();
    scroll.scrollTop = 0;
    const target = content.querySelector('input:enabled') || content.querySelector('.ew-prompt');
    target.focus({ preventScroll: true });
  }

  function renderAnswer() {
    const q = attempt.questions[index];
    const answer = attempt.answers[index];
    content.querySelector('.ew-body').innerHTML = view.questionBody(q, answer, drafts[index] || '');
    const feedback = content.querySelector('#ew-feedback');
    feedback.dataset.state = !answer ? '' : answer.correct ? 'correct' : 'incorrect';
    feedback.innerHTML = view.feedback(q, answer);
    content.querySelector('progress').value = total - attempt.remaining;
    content.querySelector('nav').innerHTML = view.navigator(attempt, index);
  }

  function submit(value) {
    if (attempt.answers[index]) return;
    if (!attempt.submit(index, value)) {
      const input = content.querySelector('input');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      content.querySelector('#ew-feedback').textContent = 'Enter exactly one word.';
      return;
    }
    renderAnswer();
    const next = actions.querySelector('.ew-next') || actions.querySelector('[data-finish]');
    next.focus({ preventScroll: true });
    content.querySelector('#ew-feedback').scrollIntoView({ block: 'nearest' });
  }

  function finish() {
    if (root.dataset.screen !== 'practice') return;
    dialog.close();
    clearInterval(timer);
    const result = attempt.finish();
    setAppearanceQuestion(null);
    root.dataset.screen = 'results';
    content.innerHTML = view.results(workout.number, attempt, result);
    actions.innerHTML = view.resultsActions;
    scroll.scrollTop = 0;
    content.querySelector('h1').focus({ preventScroll: true });

    const name = workoutName(workout.number);
    scores[name] = { score: result.score, time: Date.now() };
    save(scoreKey(), scores);
    if (userId) {
      const status = content.querySelector('.ew-saved');
      saveScore(name, result, () => { status.textContent = 'Saved to My Progress'; });
    }
  }

  function filterReview(filter) {
    content.querySelectorAll('[data-filter]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.filter === filter);
    });
    const reviews = content.querySelectorAll('[data-result]');
    reviews.forEach(review => {
      review.hidden = filter !== 'All' && review.dataset.result !== filter;
    });
    const empty = content.querySelector('.ew-empty');
    empty.hidden = !!content.querySelector('[data-result]:not([hidden])');
    empty.textContent = empty.hidden ? '' : `No ${filter.toLowerCase()} answers.`;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const data = button.dataset;
    if (data.start) start(workouts.find(item => item.number === Number(data.start)));
    if (data.go) goTo(Number(data.go));
    if (data.option) submit(Number(data.option));
    if (data.filter) filterReview(data.filter);
    if ('library' in data) returnToLibrary();
    if ('retry' in data) start(workout);
    if ('confirm' in data) {
      event.preventDefault();
      finish();
    }
    if ('finish' in data) {
      const count = attempt.remaining;
      if (!count) return finish();
      dialog.querySelector('p').textContent = count === 1
        ? '1 question is unanswered. It will receive no points.'
        : `${count} questions are unanswered. They will receive no points.`;
      dialog.showModal();
    }
  });

  content.addEventListener('input', event => {
    drafts[index] = event.target.value;
    event.target.removeAttribute('aria-invalid');
    content.querySelector('#ew-feedback').textContent = '';
  });

  content.addEventListener('submit', event => {
    event.preventDefault();
    submit(event.target.querySelector('input').value);
  });

  root.addEventListener('keydown', event => {
    if (root.dataset.screen !== 'practice' || attempt.questions[index].section.type !== 'choice' ||
        dialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
        event.target.matches('input, textarea, [contenteditable]') || !/^[a-d]$/i.test(event.key)) return;
    event.preventDefault();
    submit('abcd'.indexOf(event.key.toLowerCase()));
  });

  return { setAccess, openRoute };
}
