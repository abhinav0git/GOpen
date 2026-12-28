const http = require('http');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];
const SIGN_IN_TIMEOUT_MS = 5 * 60 * 1000;

function parseCredentials(json) {
  if (json?.installed?.client_id) {
    // Desktop clients accept any loopback port, so let the OS pick a free one.
    // Google issues a secret for them and expects it, but does not treat it as confidential.
    return {
      clientId: json.installed.client_id,
      clientSecret: json.installed.client_secret,
      host: '127.0.0.1',
      port: 0,
      path: '/',
    };
  }

  if (json?.web?.client_id) {
    // Web clients must use the exact redirect URI registered with Google.
    const redirect = new URL(json.web.redirect_uris?.[0] || 'http://localhost:3000/oauth2callback');
    if (redirect.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(redirect.hostname)) {
      throw new Error('The redirect URI in credentials.json must point to http://localhost');
    }
    return {
      clientId: json.web.client_id,
      clientSecret: json.web.client_secret,
      host: redirect.hostname,
      port: Number(redirect.port) || 80,
      path: redirect.pathname,
    };
  }

  throw new Error('Unrecognized credentials.json format');
}

function createClient({ clientId, clientSecret }) {
  return new OAuth2Client({ clientId, clientSecret });
}

function isMatchingState(received, expected) {
  const a = Buffer.from(received || '');
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sendPage(res, status, title, detail) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
  res.end(`<!doctype html><title>GOpen</title>
<body style="display:flex;justify-content:center;align-items:center;height:100vh;margin:0;font-family:system-ui">
<div style="text-align:center"><h1>${title}</h1><p>${detail}</p></div></body>`);
}

/**
 * Starts a temporary loopback server and prepares a Google sign-in.
 * Resolves once listening, with the URL to open, a `tokens` promise and `cancel()`.
 */
async function startSignIn({ client, credentials, timeoutMs = SIGN_IN_TIMEOUT_MS }) {
  const state = crypto.randomBytes(32).toString('base64url');
  const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();

  let redirectUri;
  let isExchanging = false;
  let settle;
  const tokens = new Promise((resolve, reject) => {
    settle = { resolve, reject };
  });
  // The caller may attach its handler later; this avoids an unhandled rejection meanwhile.
  tokens.catch(() => {});

  const server = http.createServer(async (req, res) => {
    let url;
    try {
      url = new URL(req.url, redirectUri);
    } catch {
      sendPage(res, 400, 'Bad request', 'You can close this window.');
      return;
    }

    if (req.method !== 'GET' || url.pathname !== credentials.path) {
      sendPage(res, 404, 'Not found', 'You can close this window.');
      return;
    }

    // Ignore anything that is not the reply to this sign-in, and keep waiting for the real one.
    if (isExchanging || !isMatchingState(url.searchParams.get('state'), state)) {
      sendPage(res, 400, 'Sign-in link not valid', 'Return to GOpen and try signing in again.');
      return;
    }
    isExchanging = true;

    try {
      const code = url.searchParams.get('code');
      if (!code) {
        throw new Error(
          url.searchParams.get('error') === 'access_denied'
            ? 'Google sign-in was cancelled.'
            : 'Google did not complete the sign-in. Please try again.'
        );
      }

      const response = await client.getToken({ code, codeVerifier, redirect_uri: redirectUri });
      sendPage(res, 200, 'Signed in', 'You can close this window and return to GOpen.');
      settle.resolve(response.tokens);
    } catch (error) {
      sendPage(res, 400, 'Sign-in failed', 'Return to GOpen and try again.');
      settle.reject(error);
    } finally {
      close();
    }
  });

  let timer;
  let closing;
  const close = () => {
    clearTimeout(timer);
    closing ||= new Promise((resolve) => {
      server.close(resolve);
      server.closeIdleConnections();
    });
    return closing;
  };

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    // Loopback only: other devices on the network must not reach this server.
    server.listen(credentials.port, '127.0.0.1', resolve);
  });

  redirectUri = `http://${credentials.host}:${server.address().port}${credentials.path}`;

  timer = setTimeout(() => {
    settle.reject(new Error('Google sign-in timed out. Please try again.'));
    close();
  }, timeoutMs);

  return {
    authUrl: client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: SCOPES,
      state,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    }),
    tokens,
    cancel: () => {
      const error = new Error('Sign-in replaced or cancelled');
      error.code = 'SIGN_IN_CANCELLED';
      settle.reject(error);
      server.closeAllConnections();
      return close();
    },
  };
}

module.exports = { parseCredentials, createClient, startSignIn };
