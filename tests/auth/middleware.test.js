import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { renewSessionCookie } from '../../src/auth/middleware.js';

const OPTIONS = { auth_url: 'https://console.example.com', cookie_prefix: 'finopsbricks' };
const original_fetch = globalThis.fetch;

function makeRequest(cookie, url = 'https://ledger.example.com/orgs') {
  return new Request(url, { headers: cookie ? { cookie } : {} });
}

const SESSION = { session: { id: 's1' }, user: { id: 'u1' } };

function authReply(status, set_cookies = [], body = SESSION) {
  const headers = new Headers();
  for (const set_cookie of set_cookies) headers.append('set-cookie', set_cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/** The 8 deletions on https://ledger.finopsbricks.com: 4 names, host-only and .finopsbricks.com. */
const STALE_DELETIONS = ['', '; Domain=.finopsbricks.com'].flatMap((domain) => [
  'finopsbricks.session_token', 'finopsbricks.session_data',
  '__Secure-finopsbricks.session_token', '__Secure-finopsbricks.session_data',
].map((name) => `${name}=; Max-Age=0${domain}; Path=/; HttpOnly; SameSite=Lax; Secure`));

beforeEach(() => {
  globalThis.fetch = mock.fn(async () => authReply(200, [
    'finopsbricks.session_token=tok.sig; Max-Age=1209600; Domain=.example.com; Path=/; HttpOnly; Secure; SameSite=Lax',
    'finopsbricks.session_data=data; Max-Age=300; Domain=.example.com; Path=/; HttpOnly; Secure; SameSite=Lax',
  ]));
});

afterEach(() => {
  globalThis.fetch = original_fetch;
  mock.restoreAll();
});

describe('renewSessionCookie()', () => {
  it('copies console\'s Set-Cookie headers and sets the daily marker', async () => {
    const response = new Response(null);

    await renewSessionCookie(makeRequest('__Secure-finopsbricks.session_token=tok.sig'), response, OPTIONS);

    const set_cookies = response.headers.getSetCookie();
    assert.equal(set_cookies.length, 3);
    assert.match(set_cookies[0], /^finopsbricks\.session_token=tok\.sig; Max-Age=1209600; Domain=\.example\.com/);
    assert.match(set_cookies[1], /^finopsbricks\.session_data=/);
    assert.equal(set_cookies[2], 'finopsbricks.session_renewed=1; Max-Age=86400; Path=/; HttpOnly; SameSite=Lax; Secure');
  });

  it('forwards only session_token, keeping its full cookie name', async () => {
    const cookie = 'other=1; __Secure-finopsbricks.session_data=data; __Secure-finopsbricks.session_token=a=b.c==';

    await renewSessionCookie(makeRequest(cookie), new Response(null), OPTIONS);

    const [url, init] = fetch.mock.calls[0].arguments;
    assert.equal(url, 'https://console.example.com/api/auth/get-session');
    assert.deepEqual(init.headers, { Cookie: '__Secure-finopsbricks.session_token=a=b.c==' });
  });

  it('falls back to the unprefixed cookie name (local dev)', async () => {
    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok', 'http://localhost:4013/orgs'), new Response(null), OPTIONS);

    assert.deepEqual(fetch.mock.calls[0].arguments[1].headers, { Cookie: 'finopsbricks.session_token=tok' });
  });

  it('leaves Secure off the marker on http', async () => {
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok', 'http://localhost:4013/orgs'), response, OPTIONS);

    assert.equal(response.headers.getSetCookie().at(-1), 'finopsbricks.session_renewed=1; Max-Age=86400; Path=/; HttpOnly; SameSite=Lax');
  });

  it('uses max_age_sec for the marker', async () => {
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok'), response, { ...OPTIONS, max_age_sec: 60 });

    assert.match(response.headers.getSetCookie().at(-1), /Max-Age=60;/);
  });

  it('does nothing while the marker is present', async () => {
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok; finopsbricks.session_renewed=1'), response, OPTIONS);

    assert.equal(fetch.mock.callCount(), 0);
    assert.deepEqual(response.headers.getSetCookie(), []);
  });

  it('does nothing without a session cookie', async () => {
    const response = new Response(null);

    await renewSessionCookie(makeRequest('other=1'), response, OPTIONS);

    assert.equal(fetch.mock.callCount(), 0);
    assert.deepEqual(response.headers.getSetCookie(), []);
  });

  it('passes on the expiring cookies of a dead session', async () => {
    globalThis.fetch = mock.fn(async () => authReply(200, ['finopsbricks.session_token=; Max-Age=0; Path=/']));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=revoked'), response, OPTIONS);

    assert.equal(response.headers.getSetCookie()[0], 'finopsbricks.session_token=; Max-Age=0; Path=/');
  });

  it('sets nothing when console answers with an error', async () => {
    globalThis.fetch = mock.fn(async () => authReply(502, [], { error: 'bad gateway' }));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok'), response, OPTIONS);

    assert.deepEqual(response.headers.getSetCookie(), []);
  });

  it('deletes a stale cookie on the parent domain and sets no marker when console finds no session', async () => {
    globalThis.fetch = mock.fn(async () => authReply(200, [], null));
    const response = new Response(null);

    await renewSessionCookie(
      makeRequest('__Secure-finopsbricks.session_token=old.badsig; __Secure-finopsbricks.session_data=x', 'https://ledger.finopsbricks.com/orgs'),
      response,
      OPTIONS
    );

    const set_cookies = response.headers.getSetCookie();
    assert.deepEqual(set_cookies, STALE_DELETIONS);
    assert.ok(!set_cookies.some((c) => c.includes('session_renewed')));
  });

  it('deletes the session cookies on a 401 from console', async () => {
    globalThis.fetch = mock.fn(async () => authReply(401, [], { message: 'Unauthorized' }));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('__Secure-finopsbricks.session_token=old', 'https://ledger.finopsbricks.com/orgs'), response, OPTIONS);

    assert.deepEqual(response.headers.getSetCookie(), STALE_DELETIONS);
  });

  it('deletes on every parent domain and only plain names over http (local dev)', async () => {
    globalThis.fetch = mock.fn(async () => authReply(200, [], null));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=old', 'http://ledger.local.finopsbricks.com:4013/orgs'), response, OPTIONS);

    const domains = ['', '; Domain=.local.finopsbricks.com', '; Domain=.finopsbricks.com'];
    assert.deepEqual(response.headers.getSetCookie(), domains.flatMap((domain) => [
      `finopsbricks.session_token=; Max-Age=0${domain}; Path=/; HttpOnly; SameSite=Lax`,
      `finopsbricks.session_data=; Max-Age=0${domain}; Path=/; HttpOnly; SameSite=Lax`,
    ]));
  });

  it('deletes host-only on localhost', async () => {
    globalThis.fetch = mock.fn(async () => authReply(200, [], null));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=old', 'http://localhost:4013/orgs'), response, OPTIONS);

    assert.deepEqual(response.headers.getSetCookie(), [
      'finopsbricks.session_token=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax',
      'finopsbricks.session_data=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax',
    ]);
  });

  it('keeps the cookies when console fails with a 5xx', async () => {
    globalThis.fetch = mock.fn(async () => authReply(500, [], null));
    const response = new Response(null);

    await renewSessionCookie(makeRequest('__Secure-finopsbricks.session_token=tok'), response, OPTIONS);

    assert.deepEqual(response.headers.getSetCookie(), []);
  });

  it('sets nothing and does not throw when console is unreachable or times out', async () => {
    globalThis.fetch = mock.fn(async () => { throw new DOMException('timed out', 'TimeoutError'); });
    const response = new Response(null);

    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok'), response, OPTIONS);

    assert.deepEqual(response.headers.getSetCookie(), []);
  });

  it('gives the request a timeout', async () => {
    await renewSessionCookie(makeRequest('finopsbricks.session_token=tok'), new Response(null), OPTIONS);

    assert.ok(fetch.mock.calls[0].arguments[1].signal instanceof AbortSignal);
  });
});
