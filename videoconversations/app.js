import { mountCatalogue, mountLesson } from './view.js';

const route = /^\/videoconversations(?:\/([1-9]\d*))?\/?$/.exec(location.pathname);
if (route) mountRoute(route[1]);

function mountRoute(lessonId) {
  const dashboard = document.getElementById('screen-dashboard');
  const screen = document.createElement('section');
  screen.id = 'screen-video-conversations';
  screen.className = 'screen vc-screen';
  dashboard.after(screen);

  const auth = window.sb?.auth;
  const endpoint = '/api/videoconversations' + (lessonId ? `?lesson=${lessonId}` : '');
  let request;
  let verifiedUserId;
  let checkedToken;
  let openedGate;

  const isActive = () => screen.classList.contains('active');
  const status = {
    loading: { message: 'Checking your access…' },
    signIn: { message: 'Sign in to access Video Conversations with ePeak+.', label: 'Sign in', action: () => window.showAuthModal('login') },
    upgrade: { message: 'Video Conversations is included with ePeak+.', label: 'Get ePeak+', action: () => window.showModal() },
    retry: { message: 'We could not check your access. Please try again.', label: 'Try again', action: refresh },
    missing: { message: 'This conversation could not be found.' },
  };

  function showStatus(kind, openDialog = false) {
    verifiedUserId = undefined;
    const { message, label, action } = status[kind];
    screen.innerHTML = `
      <div class="vc-wrap">
        <div class="vc-status ep-card">
          <h1 class="vc-title">Video Conversations</h1>
          <p role="status"></p>
          <button type="button" class="vc-button vc-primary" hidden></button>
          <a class="vc-back" href="/videoconversations" hidden>Back to Conversations</a>
        </div>
      </div>`;
    screen.querySelector('p').textContent = message;
    const button = screen.querySelector('button');
    if (action) {
      button.hidden = false;
      button.textContent = label;
      button.addEventListener('click', action);
    }
    if (kind === 'missing') screen.querySelector('a').hidden = false;
    if (openDialog && openedGate !== kind) {
      openedGate = kind;
      action();
    }
  }

  async function refresh() {
    if (!isActive()) return;
    request?.abort();
    const controller = new AbortController();
    request = controller;
    const { signal } = controller;

    try {
      if (!auth) throw new Error('Authentication unavailable');
      const { data, error } = await auth.getSession();
      if (signal.aborted || !isActive()) return;
      if (error) throw error;
      const session = data.session;
      checkedToken = session?.access_token;
      if (!checkedToken || session.user?.is_anonymous) return showStatus('signIn', true);
      if (verifiedUserId && verifiedUserId !== session.user?.id) showStatus('loading');

      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${checkedToken}` }, cache: 'no-store', signal,
      });
      if (signal.aborted || !isActive()) return;
      if (response.status === 401) return showStatus('signIn', true);
      if (response.status === 403) return showStatus('upgrade', true);
      if (response.status === 404) return showStatus('missing');
      if (!response.ok) throw new Error('Access check failed');
      const payload = await response.json();
      if (signal.aborted || !isActive()) return;
      if (!payload.userId || payload.userId !== session.user?.id) throw new Error('Invalid account response');
      if (verifiedUserId === payload.userId) return;

      if (lessonId) mountLesson(screen, payload.lesson);
      else mountCatalogue(screen, payload.conversations);
      verifiedUserId = payload.userId;
      openedGate = undefined;
    } catch {
      if (!signal.aborted && isActive()) showStatus('retry');
    }
  }

  function deactivate() {
    request?.abort();
    verifiedUserId = undefined;
    checkedToken = undefined;
    openedGate = undefined;
    screen.replaceChildren();
  }

  function activate() {
    document.querySelectorAll('.screen.active, .exercise-screen.active').forEach(view => view.classList.remove('active'));
    screen.classList.add('active');
    document.getElementById('topbarTitle').textContent = lessonId ? 'Video Conversations' : '';
    document.getElementById('topbarSub').textContent = '';
    window.closeMobileSidebar?.();
    showStatus('loading');
    refresh();
  }

  // Shell navigation hides the active screen. Release the lesson and restore the dashboard URL.
  new MutationObserver(() => {
    if (isActive()) return;
    deactivate();
    if (location.pathname === route[0]) history.pushState({}, '', '/');
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });

  auth?.onAuthStateChange((event, session) => {
    if (!isActive() || event === 'INITIAL_SESSION') return;
    if (event === 'SIGNED_OUT') {
      deactivate();
      openedGate = 'signIn';
      showStatus('signIn');
      return;
    }
    if (event === 'SIGNED_IN' && session?.access_token === checkedToken) return;
    request?.abort();
    if (verifiedUserId && session?.user?.id !== verifiedUserId) {
      deactivate();
      showStatus('loading');
    }
    // Supabase holds its auth lock while notifying subscribers.
    setTimeout(refresh, 0);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh();
  });
  window.addEventListener('pagehide', deactivate);
  window.addEventListener('pageshow', event => {
    if (event.persisted && isActive()) activate();
  });
  window.addEventListener('popstate', () => {
    if (location.pathname === route[0]) activate();
    else if (isActive()) window.showDashboard();
  });
  activate();
}
