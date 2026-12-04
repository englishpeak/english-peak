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
