// @ts-check

const DAY_SEC = 60 * 60 * 24;
const TIMEOUT_MS = 2000;

/**
 * Renew the shared session cookie from an app's middleware.
 *
 * Apps check sessions from their server, so when console's `get-session` extends a session it
 * sends the renewed `session_token` cookie to the app's server, never to the browser, and the
 * browser cookie expires 14 days after sign-in however much the user uses the apps. This asks
 * console once a day (per browser, per app) and copies its `Set-Cookie` headers onto the
 * response, so the browser's cookie slides forward with the database session.
 *
 * Only `session_token` is forwarded, never `session_data`, so console reads the database (and
 * renews) instead of answering from its cookie cache.
 *
 * When console finds no session for the cookie (it answers `null`, or 401), it sets no marker, so
 * the next request asks again. It does not delete the cookie: the app sends the user to console's
 * login, and console deletes it on the domain it set it on (its `COOKIE_DOMAIN`). Never throws:
 * on a network error, timeout or other non-2xx answer it leaves `response` untouched and the
 * next request tries again.
 *
 * @param {Request} request - The incoming request (NextRequest works)
 * @param {Response} response - The response the middleware returns (e.g. NextResponse.next())
 * @param {{ auth_url: string, cookie_prefix: string, max_age_sec?: number }} options
 *   `auth_url`: console's URL; `cookie_prefix`: 'finopsbricks' or 'internalops';
 *   `max_age_sec`: how long to wait between renewals, default one day (console's updateAge)
 * @returns {Promise<void>}
 */
export async function renewSessionCookie(request, response, { auth_url, cookie_prefix, max_age_sec = DAY_SEC }) {
  const cookies = Object.fromEntries(
    (request.headers.get('cookie') || '')
      .split(';')
      .map((pair) => pair.trim())
      .filter(Boolean)
      .map((pair) => [pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1)])
  );

  const marker_name = `${cookie_prefix}.session_renewed`;
  if (cookies[marker_name]) return;

  const token_name = [`__Secure-${cookie_prefix}.session_token`, `${cookie_prefix}.session_token`]
    .find((name) => cookies[name]);
  if (!token_name) return;

  try {
    const auth_response = await fetch(`${auth_url}/api/auth/get-session`, {
      headers: { Cookie: `${token_name}=${cookies[token_name]}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!auth_response.ok) return;

    for (const set_cookie of auth_response.headers.getSetCookie()) {
      response.headers.append('set-cookie', set_cookie);
    }
    if ((await auth_response.json()) === null) return;
    const url = new URL(request.url);
    const secure = url.protocol === 'https:' ? '; Secure' : '';
    response.headers.append(
      'set-cookie',
      `${marker_name}=1; Max-Age=${max_age_sec}; Path=/; HttpOnly; SameSite=Lax${secure}`
    );
  } catch {
    // Console unreachable or slow: keep the request going, retry on the next one.
  }
}

