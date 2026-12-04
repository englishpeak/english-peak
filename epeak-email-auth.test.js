import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const redirect = html.match(/^const AUTH_EMAIL_REDIRECT_URL = .*;$/m)[0];
const start = html.indexOf('function authEmailErrorMessage(');
const end = html.indexOf('function returnToSpellingBeeAfterGoogle(', start);
const authScript = new vm.Script(`${redirect}\n${html.slice(start, end)}`);

function openEmailAuth(auth) {
  const elements = new Map();
  function getElementById(id) {
    if (!elements.has(id)) elements.set(id, { value: '', style: {}, disabled: false });
    return elements.get(id);
  }
  getElementById('registerName').value = ' Sample Student ';
  getElementById('registerEmail').value = ' student@example.test ';
  getElementById('registerPassword').value = 'sample-password';
  getElementById('forgotEmail').value = ' student@example.test ';

  const modal = { closed: false };
  const context = vm.createContext({
    document: { getElementById },
    sb: { auth },
    closeAuthModal() { modal.closed = true; }
  });
  authScript.runInContext(context);
  return { ...context, getElementById, modal };
}

test('signup sends one request and keeps the form usable when Supabase throttles email', async () => {
  let finishSignup;
  const response = new Promise(resolve => { finishSignup = resolve; });
  let requests = 0;
  const { doRegister, getElementById } = openEmailAuth({
    signUp() {
      requests += 1;
      return response;
    }
  });

  const signup = doRegister();
  assert.equal(getElementById('registerBtn').disabled, true);
  await doRegister();
  assert.equal(requests, 1);
  finishSignup({ error: { code: 'over_email_send_rate_limit', status: 429 } });
  await signup;

  assert.match(getElementById('registerError').textContent, /wait and try again/i);
  assert.equal(getElementById('registerError').style.display, 'block');
  assert.equal(getElementById('registerSuccess').style.display, 'none');
  assert.equal(getElementById('registerPassword').value, 'sample-password');
  assert.equal(getElementById('registerBtn').disabled, false);
});

test('signup tells users to confirm their email and uses the production return URL', async () => {
  let request;
  const { doRegister, getElementById, modal } = openEmailAuth({
    async signUp(credentials) {
      request = credentials;
      return { data: { session: null }, error: null };
    }
  });

  await doRegister();

  assert.equal(request.email, 'student@example.test');
  assert.equal(request.password, 'sample-password');
  assert.equal(request.options.data.full_name, 'Sample Student');
  assert.equal(request.options.emailRedirectTo, 'https://epeak.app/');
  assert.match(getElementById('registerSuccess').textContent, /confirm your account/i);
  assert.equal(getElementById('registerPassword').value, '');
  assert.equal(modal.closed, false);
});

test('a failed connection leaves signup available for another attempt', async () => {
  const { doRegister, getElementById } = openEmailAuth({
    async signUp() { throw new Error('Failed to fetch'); }
  });

  await doRegister();

  assert.match(getElementById('registerError').textContent, /could not create/i);
  assert.equal(getElementById('registerBtn').disabled, false);
});

test('a password reset reports the shared email throttle without claiming a link was sent', async () => {
  const { doForgotPassword, getElementById } = openEmailAuth({
    async resetPasswordForEmail() {
      return { error: { message: 'email rate limit exceeded', status: 429 } };
    }
  });

  await doForgotPassword();

  assert.match(getElementById('forgotError').textContent, /wait and try again/i);
  assert.equal(getElementById('forgotSuccess').style.display, 'none');
  assert.equal(getElementById('forgotBtn').disabled, false);
});

const confirmationPage = readFileSync(new URL('./confirm-signup.html', import.meta.url), 'utf8');
const confirmationScript = new vm.Script(confirmationPage.match(/<script>([\s\S]+?)<\/script>/)[1]);

function openConfirmationPage(confirmationUrl) {
  const navigations = [];
  const historyUpdates = [];
  const button = {
    hidden: true,
    addEventListener(event, callback) {
      assert.equal(event, 'click');
      this.click = callback;
    }
  };
  confirmationScript.runInNewContext({
    URL,
    URLSearchParams,
    location: {
      hash: `#${new URLSearchParams({ confirmation_url: confirmationUrl })}`,
      pathname: '/confirm-signup.html',
      replace(url) { navigations.push(url); }
    },
    history: { replaceState(_state, _title, url) { historyUpdates.push(url); } },
    document: { getElementById(id) { return id === 'confirmEmail' ? button : {}; } }
  });
  return { button, historyUpdates, navigations };
}

test('opening a signup email waits for a click before handing off to Supabase', () => {
  const { button, historyUpdates, navigations } = openConfirmationPage(
    'https://jnqekougzmihjqffhuva.supabase.co/auth/v1/verify?token=test-token&type=signup&redirect_to=https%3A%2F%2Finvalid.example%2F'
  );
  assert.deepEqual(historyUpdates, ['/confirm-signup.html']);
  assert.equal(button.hidden, false);
  assert.deepEqual(navigations, []);

  button.click();
  const [destination] = navigations.map(url => new URL(url));
  assert.equal(destination.origin, 'https://jnqekougzmihjqffhuva.supabase.co');
  assert.equal(destination.pathname, '/auth/v1/verify');
  assert.equal(destination.searchParams.get('token'), 'test-token');
  assert.equal(destination.searchParams.get('type'), 'signup');
  assert.equal(destination.searchParams.get('redirect_to'), 'https://epeak.app/');
});

test('the signup confirmation page ignores other hosts, recovery links, and malformed links', () => {
  const links = [
    'https://invalid.example/auth/v1/verify?token=test-token&type=signup',
    'https://jnqekougzmihjqffhuva.supabase.co/auth/v1/verify?token=test-token&type=recovery',
    'broken-link'
  ];
  for (const link of links) {
    const { button, navigations } = openConfirmationPage(link);
    assert.equal(button.hidden, true);
    assert.deepEqual(navigations, []);
  }
});
