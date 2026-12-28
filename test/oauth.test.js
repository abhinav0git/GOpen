const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { OAuth2Client } = require('google-auth-library');
const { parseCredentials, startSignIn } = require('../electron/oauth');
const { createTokenStore } = require('../electron/token-store');

const DESKTOP = { installed: { client_id: 'id', client_secret: 'shh', redirect_uris: ['http://localhost'] } };

async function setup(t, json = DESKTOP, options = {}) {
  const requests = [];
  const google = http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    requests.push(new URLSearchParams(body));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ access_token: 'a', refresh_token: 'r', expires_in: 3600 }));
  });
  await new Promise((resolve) => google.listen(0, '127.0.0.1', resolve));

  const credentials = parseCredentials(json);
  const client = new OAuth2Client({
    clientId: credentials.clientId,
    clientSecret: credentials.clientSecret,
    endpoints: { oauth2TokenUrl: `http://127.0.0.1:${google.address().port}/token` },
  });
  const signIn = await startSignIn({ client, credentials, ...options });
  t.after(async () => {
    await signIn.cancel();
    google.closeAllConnections();
    google.close();
  });

  const params = new URL(signIn.authUrl).searchParams;
  const callback = (query) => fetch(`${params.get('redirect_uri')}?${new URLSearchParams(query)}`);
  return { signIn, params, callback, requests };
}

test('desktop sign-in completes with PKCE, secret and a matching redirect', async (t) => {
  const { signIn, params, callback, requests } = await setup(t);
  assert.match(params.get('redirect_uri'), /^http:\/\/127\.0\.0\.1:\d+\/$/);
  assert.equal(params.get('scope'), 'https://www.googleapis.com/auth/drive.file');

  const response = await callback({ code: 'good', state: params.get('state') });
  assert.equal(response.status, 200);
  assert.equal((await signIn.tokens).refresh_token, 'r');

  const [sent] = requests;
  assert.equal(sent.get('code'), 'good');
  assert.equal(sent.get('client_secret'), 'shh');
  assert.equal(sent.get('redirect_uri'), params.get('redirect_uri'));
  const challenge = crypto.createHash('sha256').update(sent.get('code_verifier')).digest('base64url');
  assert.equal(challenge, params.get('code_challenge'));
});

test('forged callbacks are refused and do not break the real sign-in', async (t) => {
  const { signIn, params, callback, requests } = await setup(t);
  assert.equal((await callback({ code: 'evil' })).status, 400);
  assert.equal((await callback({ code: 'evil', state: 'wrong' })).status, 400);
  assert.equal(requests.length, 0);

  assert.equal((await callback({ code: 'good', state: params.get('state') })).status, 200);
  await signIn.tokens;
  assert.equal(requests.length, 1);
});

test('declining access, cancelling and timing out all reject', async (t) => {
  const declined = await setup(t);
  await declined.callback({ error: 'access_denied', state: declined.params.get('state') });
  await assert.rejects(declined.signIn.tokens, /cancelled/);

  const cancelled = await setup(t);
  await cancelled.signIn.cancel();
  await assert.rejects(cancelled.signIn.tokens, { code: 'SIGN_IN_CANCELLED' });

  const slow = await setup(t, DESKTOP, { timeoutMs: 20 });
  await assert.rejects(slow.signIn.tokens, /timed out/);
});

test('web clients keep their registered redirect URI', () => {
  const web = { client_id: 'id', client_secret: 's', redirect_uris: ['http://localhost:3000/oauth2callback'] };
  const { host, port, path: callbackPath } = parseCredentials({ web });
  assert.deepEqual([host, port, callbackPath], ['localhost', 3000, '/oauth2callback']);
  assert.throws(() => parseCredentials({ web: { ...web, redirect_uris: ['https://example.com/cb'] } }));
  assert.throws(() => parseCredentials({}));
});

test('saved tokens are encrypted, private, and migrated from plain text', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gopen-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const filePath = path.join(dir, 'token.json');
  const flip = (buffer) => Buffer.from(buffer.map((byte) => byte ^ 0xff));
  const safeStorage = {
    isEncryptionAvailable: () => true,
    encryptString: (text) => flip(Buffer.from(text)),
    decryptString: (buffer) => flip(buffer).toString(),
  };
  const store = createTokenStore({ filePath, safeStorage });

  fs.writeFileSync(filePath, JSON.stringify({ refresh_token: 'old' }), { mode: 0o644 });
  assert.equal(store.load().refresh_token, 'old');
  assert.ok(!fs.readFileSync(filePath, 'utf8').includes('refresh_token'));
  if (process.platform !== 'win32') {
    assert.equal(fs.statSync(filePath).mode & 0o777, 0o600);
  }
  assert.equal(store.load().refresh_token, 'old');

  store.clear();
  assert.equal(store.load(), null);
});
