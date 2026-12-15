import { PracticeSession } from './session.js';
import { accessPanel, icon, practice, verbList } from './view.js';

function savedLevels(key) {
  try {
    return sessionStorage.getItem(key)?.split(',');
  } catch {
    return undefined;
  }
}

export function mountVerbPatterns(root, { getSession, showAuth, upgrade, saveScore }) {
  const find = selector => root.querySelector(selector);
  let account;
  let request;
  let session;
  let review;
  let feedbackTimer;
  const round = () => review ?? session;
  const levelKey = () => 'ep-verbpatterns-levels-' + account.id + (account.plus ? '-plus' : '-free');

  function render(focus = null) {
    clearTimeout(feedbackTimer);
    root.innerHTML = practice(session, review);
    if (focus) find(focus).focus({ preventScroll: true });
    if (focus === 'h1') find('.vp-wrap').scrollIntoView({ block: 'start' });
  }

  function clear(state) {
    clearTimeout(feedbackTimer);
    session = review = null;
    root.innerHTML = accessPanel(state);
  }

  // The shell supplies identity changes, but only the API can grant access.
  // Recheck when returning to the section without restarting a valid round.
  async function setAccess(user, profilePlus, refresh = false) {
    const id = user && !user.is_anonymous ? user.id : null;
    // The profile can arrive after the protected bank on initial sign-in.
    // A matching tier confirms the existing round rather than resetting it.
    if (account?.id === id && account.plus === profilePlus) account.profilePlus = profilePlus;
    const changed = account?.id !== id || account?.profilePlus !== profilePlus;
    if (!changed && !refresh) return;
    request?.abort();
    if (changed) {
      account = { id, profilePlus };
      clear(id ? 'loading' : 'signIn');
    }
    if (!id || !root.classList.contains('active')) return;
    if (!session && !changed) clear('loading');
    request = new AbortController();
    const { signal } = request;

    try {
      const auth = await getSession();
      if (signal.aborted) return;
      if (!auth?.access_token || auth.user?.id !== id || auth.user.is_anonymous) return clear('signIn');
      const response = await fetch('/api/verbpatterns', {
        cache: 'no-store', signal, headers: { Authorization: 'Bearer ' + auth.access_token },
      });
      if (signal.aborted) return;
      if (response.status === 401) return clear('signIn');
      if (!response.ok) throw new Error('Access check failed');
      const { userId, entries, plusAccess } = await response.json();
      if (signal.aborted) return;
      if (id !== userId || typeof plusAccess !== 'boolean' || !Array.isArray(entries) ||
          !entries.length || (!plusAccess && entries.some(entry => entry.level !== 'A1'))) {
        throw new Error('Invalid response');
      }
      if (!session || account.plus !== plusAccess) {
        account.plus = plusAccess;
        session = new PracticeSession(entries, savedLevels(levelKey()));
        review = null;
        render();
      }
    } catch {
      if (!signal.aborted) clear('error');
    }
  }

  function answer(button) {
    const currentRound = round();
    const pattern = button.dataset.pattern;
    const card = find('.vp-card');
    clearTimeout(feedbackTimer);
    if (!currentRound.answer(pattern)) {
      const previous = find('.vp-wrong');
      previous?.classList.remove('vp-wrong');
      previous?.querySelector('svg')?.remove();
      button.classList.add('vp-wrong');
      button.querySelector('.vp-pattern').insertAdjacentHTML('afterbegin', icon('cross'));
      const feedback = find('.vp-feedback');
      feedback.textContent = `“${currentRound.current.forms[pattern]}” doesn’t fit here. Try again.`;
      card.classList.add('vp-retry');
      feedbackTimer = setTimeout(() => {
        button.classList.remove('vp-wrong');
        button.querySelector('svg')?.remove();
        card.classList.remove('vp-retry');
      }, 950);
      return;
    }

    render();
    find('.vp-card').classList.add('vp-success');
    const feedback = find('.vp-feedback');
    feedback.classList.add('vp-correct');
    feedback.textContent = currentRound.remaining.length ? 'Correct!' : 'Correct! Session complete.';
    find('.vp-sentences').focus({ preventScroll: true });
    if (!currentRound.remaining.length) {
      saveScore({ ...currentRound.summary, levels: [...currentRound.levels], review: Boolean(review) });
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { action, level, verb, pattern } = button.dataset;
    if (action === 'login' || action === 'register') return showAuth(action);
    if (action === 'retry') return setAccess(account, account.profilePlus, true);
    if (!session) return;
    const current = round();
    if (level) {
      if (!session.available.includes(level)) return upgrade();
      if (!current.toggle(level)) {
        find('.vp-feedback').textContent = 'Keep at least one level selected.';
        return;
      }
      if (!review) {
        try { sessionStorage.setItem(levelKey(), session.levels.join(',')); } catch { /* In-memory selection still works. */ }
      }
      return render(`[data-level="${level}"]`);
    }
    if (pattern) return answer(button);
    if (verb) current.jump(verb);
    else if (action === 'previous') current.previous();
    else if (action === 'next') current.next();
    else if (action === 'shuffle') current.shuffle();
    else if (action === 'review') review = current.review();
    else if (action === 'return') review = null;
    else if (action === 'again') {
      session = new PracticeSession(session.order, session.levels);
      review = null;
    } else if (action === 'summary') {
      find('.vp-summary h2').focus();
      return find('.vp-summary').scrollIntoView({ block: 'nearest' });
    } else return;
    render('h1');
  });

  // Like the Word Families bank, use a native disclosure, search field and
  // scrollable results. Each row is also a keyboard-accessible jump target.
  root.addEventListener('toggle', event => {
    const bank = event.target;
    if (!bank.matches('.vp-bank') || !bank.open) return;
    const search = bank.querySelector('input');
    search.value = '';
    find('.vp-results').innerHTML = verbList(round());
    search.focus({ preventScroll: true });
    find('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, true);

  root.addEventListener('input', event => {
    if (!event.target.matches('.vp-bank input')) return;
    const results = find('.vp-results');
    results.innerHTML = verbList(round(), event.target.value);
    results.scrollTop = 0;
  });

  root.addEventListener('keydown', event => {
    const bank = event.target.closest('.vp-bank[open]');
    if (!bank || event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      bank.open = false;
      bank.querySelector('summary').focus();
    } else if (event.key === 'Enter' && event.target.matches('input')) {
      bank.querySelector('[data-verb]')?.click();
    } else if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const controls = [...bank.querySelectorAll('input, [data-verb]')];
      const index = controls.indexOf(event.target) + (event.key === 'ArrowUp' ? -1 : 1);
      controls[Math.max(0, Math.min(index, controls.length - 1))].focus();
    }
  });

  function closeOutside(event) {
    const bank = find('.vp-bank[open]');
    if (bank && !bank.contains(event.target)) bank.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  window.addEventListener('pageshow', event => {
    if (event.persisted && account) setAccess(account, account.profilePlus, true);
  });

  return { setAccess };
}
