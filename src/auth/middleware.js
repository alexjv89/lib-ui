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
 * When console finds no session for the cookie (it answers `null`, or 401), the cookie is stale:
 * a rotated secret, a revoked or expired session. Then it deletes `session_token` and
 * `session_data` (plain and `__Secure-` names) on the request's host and on each parent domain,
 * so the copy console set on the shared parent domain is gone, and sets no marker. Never throws:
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
    const signed_out = auth_response.status === 401
      || (auth_response.ok && (await auth_response.json()) === null);
    if (!signed_out && !auth_response.ok) return;

    for (const set_cookie of auth_response.headers.getSetCookie()) {
      response.headers.append('set-cookie', set_cookie);
    }
    const url = new URL(request.url);
    const secure = url.protocol === 'https:' ? '; Secure' : '';
    if (signed_out) {
      deleteSessionCookies(response, cookie_prefix, url.hostname, secure);
      return;
    }
    response.headers.append(
      'set-cookie',
      `${marker_name}=1; Max-Age=${max_age_sec}; Path=/; HttpOnly; SameSite=Lax${secure}`
    );
  } catch {
    // Console unreachable or slow: keep the request going, retry on the next one.
  }
}

/**
 * Delete the session cookies on `hostname` and on each parent domain above it. The browser sent
 * them, so their domain is one of these; deleting where none exists does nothing.
 * `__Secure-` names only over https, where the browser accepts them.
 *
 * @param {Response} response - Gets one `Set-Cookie` per name and domain
 * @param {string} cookie_prefix - 'finopsbricks' or 'internalops'
 * @param {string} hostname - The request's host, e.g. 'ledger.finopsbricks.com'
 * @param {string} secure - '; Secure' over https, '' otherwise
 * @returns {void}
 */
function deleteSessionCookies(response, cookie_prefix, hostname, secure) {
  const names = [`${cookie_prefix}.session_token`, `${cookie_prefix}.session_data`];
  if (secure) names.push(...names.map((name) => `__Secure-${name}`));

  const labels = hostname.split('.');
  const parent_domains = labels.slice(1, -1).map((_, i) => `; Domain=.${labels.slice(i + 1).join('.')}`);

  for (const domain of ['', ...parent_domains]) {
    for (const name of names) {
      response.headers.append('set-cookie', `${name}=; Max-Age=0${domain}; Path=/; HttpOnly; SameSite=Lax${secure}`);
    }
  }
}
