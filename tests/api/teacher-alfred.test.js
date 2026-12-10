import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import test from 'node:test';
import { createTeacherAlfredImageHandler, createTeacherAlfredPageHandler } from '../../api/_lib/teacher-alfred.js';
import { assetBucket, maxImageBytes } from '../../teacheralfred/data.js';

function response() {
  return {
    statusCode: 200, headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    end(body) { this.body = body; },
    json(body) { this.body = body; }
  };
}

function records(data) {
  return {
    select() { return this; }, eq() { return this; }, not() { return this; },
    order() { return this; }, limit() { return this; }, single() { return this; }, maybeSingle() { return this; },
    then(resolve) { return Promise.resolve({ data, error: null }).then(resolve); }
  };
}

test('public landing renders safe links and social artwork without a session', async () => {
  const logo = 'branding/logo-04439007-b60a-4cca-acba-16fcbcfe45b9.png';
  const entries = [
    { label: 'Clases 📚', destination_url: 'https://epeak.app/englishpeak', is_active: true },
    { label: '<em>Business</em>', destination_url: 'https://example.org/', is_active: true, open_in_new_tab: true },
    { label: 'Unconfigured', is_active: true },
    { label: 'Inactive', destination_url: 'https://example.org/', is_active: false },
    { label: 'Invalid', destination_url: 'javascript:void(0)', is_active: true }
  ];
  const client = {
    from: table => records(table === 'teacher_alfred_settings' ? { intro_text: 'Alfred & grupo', logo_path: logo } : entries),
    storage: { from: () => ({ getPublicUrl: path => ({ data: { publicUrl: 'https://assets.example.org/' + path } }) }) }
  };
  const res = response();
  await createTeacherAlfredPageHandler(client)({ method: 'GET' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.match(res.body, /og:image.*logo-04439007/);
  assert.match(res.body, /href="https:\/\/epeak\.app\/englishpeak">Clases 📚/);
  assert.match(res.body, /target="_blank" rel="noopener noreferrer">&lt;em&gt;Business&lt;\/em&gt;/);
  assert.match(res.body, /Alfred &amp; grupo/);
  assert.doesNotMatch(res.body, /Unconfigured|Inactive|javascript:/);
});

test('branding uploads check the admin profile and actual image bytes before writing', async () => {
  const png = readFileSync(new URL('../../images/teacheralfred/logo.png', import.meta.url));
  const saved = [];
  const client = {
    auth: { getUser: async token => ({ data: { user: { id: token } } }) },
    from: () => ({ select: () => ({ eq: (_, id) => records({ is_admin: id === 'admin' }) }) }),
    storage: { from: bucket => ({
      async upload(path, bytes, options) {
        saved.push({ bucket, path, bytes, options });
        return { error: null };
      }
    }) }
  };
  const handler = createTeacherAlfredImageHandler(client);
  async function upload({ token, kind = 'logo', bytes = png, length = bytes.length, parsed = true } = {}) {
    const req = Readable.from([bytes]);
    req.method = 'POST';
    req.query = { kind };
    req.headers = { 'content-type': 'application/octet-stream', 'content-length': String(length) };
    if (token) req.headers.authorization = 'Bearer ' + token;
    if (parsed) req.body = bytes;
    const res = response();
    await handler(req, res);
    return res;
  }

  assert.equal((await upload()).statusCode, 401);
  assert.equal((await upload({ token: 'member' })).statusCode, 403);
  assert.equal((await upload({ token: 'admin', bytes: Buffer.from('<html>not an image</html>') })).statusCode, 415);
  assert.equal((await upload({ token: 'admin', length: maxImageBytes + 1 })).statusCode, 413);
  assert.deepEqual(saved, []);

  const first = await upload({ token: 'admin' });
  const second = await upload({ token: 'admin', kind: 'profile', parsed: false });
  const replacement = await upload({ token: 'admin' });
  assert.equal(first.statusCode, 201);
  assert.equal(second.statusCode, 201);
  assert.match(first.body.path, /^branding\/logo-.*\.png$/);
  assert.match(second.body.path, /^branding\/profile-.*\.png$/);
  assert.notEqual(first.body.path, replacement.body.path);
  for (const object of saved) {
    assert.equal(object.bucket, assetBucket);
    assert.deepEqual(object.bytes, png);
    assert.deepEqual(object.options, { contentType: 'image/png', cacheControl: '31536000', upsert: false });
  }
});
