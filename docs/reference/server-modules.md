# Server Modules: Auth, Docs and Analytics

Each is its own entry in `package.json` `exports`, and each has unit tests (`npm run test:unit`).

- **`./auth/middleware`** (proxy or middleware only): `renewSessionCookie(request, response,
  { auth_url, cookie_prefix, max_age_sec })`. An app calls it in its proxy (`src/proxy.js`; an app
  before Next 16 in `src/middleware.js`) once it has seen a session cookie. About once a day it
  asks Console's `get-session` and copies the renewed `session_token` cookie onto the response,
  so the cookie moves forward while the user uses any app. When Console finds no session for the
  cookie (`null` or 401) it deletes `session_token` and `session_data` (plain and `__Secure-`) on
  the host and each parent domain, and sets no marker. A 5xx or network error changes nothing.
  Tests: `tests/auth/`.
- **`./docs`** (server only): `createDocs(docs_path)` (`getDocBySlug`, `getAllDocs`,
  `getNavigation`, `getReadingOrder`), `docPath`, `docMarkdownPath`, `docAsMarkdown`,
  `extractHeadings`, `slugify`, `readingOrder`, `pagesMissingFromNavigation`, `buildLlmsTxt`,
  `docsSections`: the docs engine and `/llms.txt` builder that every app with docs uses through
  its `src/lib/docs.js`. Tests: `tests/docs/`.
- **`./umami`, `./umami/server`**: `UmamiAnalytics`, `UmamiIdentify`, `trackEvent`,
  `trackServerEvent` for self-hosted Umami. Tests: `tests/umami/`.
