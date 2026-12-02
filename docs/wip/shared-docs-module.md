# One Docs Module in lib-ui Instead of 17 Copies

## Status: DONE - all 16 apps on `@fob/lib-ui/docs`, verified in production
## Priority: P3: the copies have already drifted; 11 apps still carry a docs 404 fixed in 4, and nobody is hitting it today
## Bet: none

Move the docs engine (`src/lib/docs.js`) and the `/llms.txt` builder (`src/lib/llms.js`) out of the apps and into lib-ui as a server-only `@fob/lib-ui/docs` export. Apps keep their content, `site.js`, the thin routes and the route tests, and they import the logic. A fix then reaches every app as a version bump, not as 17 hand-copied edits.

---

## Problem Statement

Every app with docs has its own copy of two files from `finopsbricks/apps/app-template`:

| File | What it does | Copies | Variants |
|---|---|---|---|
| `src/lib/docs.js` | `getDocBySlug`, `getAllDocs`, `getNavigation`, `extractHeadings` over `content/docs` | 17 | 7 |
| `src/lib/llms.js` | `buildLlmsTxt`, `docsSections` for `/llms.txt` and `/docs/md/sitemap` | 17 | 2 (the second is the no-sidebar `docsSections` in assemblyline.sh and internalops.ai) |

`docs.js` has already drifted. On 2026-12-01 both orchestrators served 404 for `api/endpoints/tags`: `getAllDocs()` lists `tags/index.mdx` at the slug `tags`, but `getDocBySlug(['…', 'tags'])` only looked for `tags.mdx`. statements.finopsbricks.com had fixed this already, by itself. The fix is now in app-template (`a107f30`), statements and both orchestrators, but not in the 11 other copies (mdm, mail, documents, ledger, snapshots, tally, txn, vendors, timelog, tne.internalops.ai, finopsbricks.com). None of those 11 has a nested `index.mdx` today, so it's latent: the first section home any of them adds will 404 from `/docs`, `/docs/md` and `/llms.txt`.

The other variants are small: a different comment, `// @ts-check` and `node:` imports (assemblyline.sh, internalops.ai), and an exported `slugify` (finopsbricks.com). `llms.js` hasn't drifted yet, but it's copied the same way. It was moved to one pattern in `alex/marketing-standards` WIP `llms-txt-one-pattern` (done 2026-12-01), which deferred this step until the copies diverged.

## Proposed Solution

**Home: lib-ui, as a subpath export** (`./docs`), the way `./umami/server` ships server-only code. 14 of the 17 apps already install `@fob/lib-ui`, so most apps get no new dependency. lib-ui gains `gray-matter` as a dependency.

**API: the docs folder is an argument** ([No Ambient Configuration](https://github.com/alexjv89/engineering-standards/blob/main/principles/no-ambient-configuration.md)). Today `docs.js` reads `process.cwd()` at load. The module takes `docs_path` instead, and each app passes `path.join(process.cwd(), 'content/docs')` from one place, `src/lib/docs.js`, which shrinks to that one line plus re-exports. The exact shape (`createDocs(docs_path)` returning the four functions, or `docs_path` as a first argument) is decided in Phase 1 against the call sites.

**What stays in each app:** `content/docs/` and `_meta.json`, `src/lib/site.js`, the routes (`src/app/llms.txt/route.js`, `docs/md/[...slug]/route.js`, `docs/md/sitemap/route.js`, the docs pages), and `tests/app/llmsTxt.test.js`. The route test is the one that checks the app's own content: every link resolves, and the count equals the doc pages.

**What moves to lib-ui:** the logic, its unit tests (`tests/lib/llms.test.js`, `tests/lib/docs.test.js` with the `tests/fixtures/docs-site` fixture), and the JSDoc types.

Out of scope:
- The docs page components (`src/app/docs/**/page.jsx`, layout, TOC): also copied, but no drift has been seen in them yet.
- `/llms-full.txt`.

## Implementation Phases

### Phase 1: Module in lib-ui ✅
- [x] Read the `docs.js` variants: the 15 template-shaped copies differ only by the index fallback and a comment. finopsbricks.com adds `slugify` and `getReadingOrder`; assemblyline.sh and internalops.ai are a different engine (`getDoc`, `docPath`, `docAsMarkdown`), handled in Phase 4
- [x] Add `src/docs/` (`docs.js`, `llms.js`, `index.js`), the `./docs` export and `gray-matter`; `// @ts-check` and JSDoc. Shape: `createDocs(docs_path)` returns the three file-reading functions; `extractHeadings`, `buildLlmsTxt` and `docsSections(site_url, navigation, docs)` are pure
- [x] Port the template's unit tests to `node --test` (`tests/docs/`, fixture `tests/docs/fixtures/docs-site`); 40/40 unit tests green
- [x] CHANGELOG, version `0.11.0`, tag

### Phase 2: app-template ✅ (`e2b9ada`)
- [x] Bump `@fob/lib-ui`; `src/lib/docs.js` becomes the `docs_path` binding; delete `src/lib/llms.js` and the moved tests
- [x] The two routes import `buildLlmsTxt`, `docsSections` from `@fob/lib-ui/docs` and pass `getNavigation()`, `getAllDocs()`; `site.js` types from `@fob/lib-ui/docs`
- [x] `jest.config.js`: add `@fob/lib-ui` to `transformIgnorePatterns`, or jest can't parse its ES modules (tally already does)
- [x] Route test still green; CI green (77 tests, `next build` passes)

### Phase 3: Apps that already install lib-ui ✅
Same change as Phase 2, scripted. Jest, typecheck and lint green in each; CI and deploy green; production `/llms.txt` byte-identical to before:
- [x] mdm.finopsbricks.com (from `v0.10.0`) `7118af7`
- [x] mail.finopsbricks.com `20206d7`
- [x] documents.finopsbricks.com `09e04df`
- [x] ledger.finopsbricks.com `bafd360`
- [x] orchestrator.finopsbricks.com `07f21120`
- [x] snapshots.finopsbricks.com `21d1ae7`
- [x] statements.finopsbricks.com (from `v0.10.0`) `1e7ecc14`
- [x] txn.finopsbricks.com `79e40137`
- [x] vendors.finopsbricks.com (from `v0.10.0`) `2999d29`
- [x] orchestrator.assemblyline.sh `6bb74e5a`
- [x] timelog `b5ea773`
- [x] tne.internalops.ai `71735cd`
- [x] tally.finopsbricks.com (from `v0.9.3`, after its Umami migration, Phase 4) `d2863f2`

### Phase 4: One engine for every app ✅
**Decision (Alex, 2026-12-01): (a).** All 16 apps run the lib-ui engine (the template's model: `_meta.json` sidebar, any depth, groups free of folders), with the best of the assemblyline.sh engine added. Not the other way round: the API-heavy apps have 16 sidebar groups that mix folders, 63 folders without `index.mdx` and 3-level nesting, which the folder-and-`order` model can't express without a content migration of ~400 pages.

- [x] lib-ui `0.12.0`–`0.12.1`: `docPath`/`docMarkdownPath` (one URL per page; a trailing `index` dropped), `readingOrder`/`getReadingOrder`, `docAsMarkdown` (mirrors start with `# <title>`; `<Callout>` becomes a blockquote, as mdm did), `.md` pages, `pagesMissingFromNavigation`, `slugify`; `getDocBySlug` stays inside the docs folder
- [x] app-template: bump; mirror route returns `docAsMarkdown(doc)`; route test requires `pagesMissingFromNavigation` to be empty `e29db30`
- [x] The 12 Phase 3 apps: bump; mirror route returns `docAsMarkdown(doc)` (mdm's own title and Callout code removed). No missing-pages test where the sidebar has known gaps (orchestrators, statements: Alex, 2026-12-01, leave those gaps)
- [x] finopsbricks.com: install lib-ui (`transpilePackages`); `src/lib/docs.js` binds `createDocs`; `slugify` and `getReadingOrder` come from lib-ui; route test checks every link resolves `d0543d7`
- [x] assemblyline.sh: install lib-ui; `content/docs/_meta.json` generated from the old section order; pages, nav, mirror, sitemap and llms routes on lib-ui. Built before and after: all 45 pages and 45 mirrors identical (build ids aside); `/llms.txt` heads the top-level pages `## Overview` (was `## Docs`). Content tests kept, plus every page in `_meta.json` `706811b`
- [x] internalops.ai: same as assemblyline.sh (flat, keeps its `[slug]` routes); pages and mirrors identical before and after `76d9da1`
- [x] tally.finopsbricks.com: Umami website and env (devops `a690350`); Amplitude out, `UmamiAnalytics`/`UmamiIdentify`, lib-ui `v0.12.2` (`09fef07`), which collapses a Tally GUID (UUID plus `-<8 hex>`) to one `[id]` (`f1bb386`); then the Phase 3 change plus the mirror route (`d2863f2`). `/llms.txt` byte-identical; mirrors lose only their leading blank line

Proposal, not in this WIP: previous/next links on the docs pages of the template-based apps (`getReadingOrder` makes the data available; finopsbricks.com and assemblyline.sh already show them). It's a visible UI change, so it goes to the `ux-designer`.

### Phase 5: Ship and verify ✅
- [x] Ship each changed app (CI, deploy, production smoke check): all 16; CI and deploy green for every commit. tally: smoke OK (iPhone WebKit, desktop Chromium, signed in), Umami records its pageviews with id-free paths
- [x] Run the `/llms.txt` **Check** (`alex/marketing-standards` `discoverability/llms-txt.md`) on every production domain: first lines name the product, every link `200`, link count equals doc pages (all 16 domains pass)
- [x] Mirrors compared with a snapshot taken before the rollout: all 425 return `200`; 377 changed, each only by the intended `docAsMarkdown` change (leading blank line, title, Callout), none otherwise
- [x] Point `discoverability/llms-txt.md` and `markdown-mirrors.md` in marketing-standards at the lib-ui module as the reference (`f89e696`)

## Known Limitations

- An app that pins an old lib-ui tag keeps the old docs logic until it bumps. The drift moves from "edited copies" to "unbumped versions", which is visible in `package.json`.
- Mirrors still carry `<Video>` (15) and `<Screenshot>` (5) tags, in finopsbricks.com and a few apps. Proposal: convert them in `docAsMarkdown` as Callouts are, once someone decides what an agent should get for a video.
- In assemblyline.sh and internalops.ai the frontmatter `order` no longer sets the sidebar (`_meta.json` does); it only sorts pages missing from `_meta.json`, which their tests forbid.
- Proposal: previous/next links on the template-based apps' docs pages (above), for the `ux-designer`.

## Related Files

- `src/docs/` (`docs.js`, `llms.js`, `index.js`) and `tests/docs/`: the shared module and its tests
- `finopsbricks/apps/app-template/src/lib/docs.js`: the one-line binding every app copies
- `finopsbricks/apps/app-template/tests/app/llmsTxt.test.js`: route test that stays in each app
- `assemblyline/apps/assemblyline.sh/tests/docs.test.js`: content checks for a docs site without a jest route test
- `src/umami/server.js` and the `./umami/server` export: the precedent for server-only code in lib-ui
- `alex/marketing-standards/discoverability/llms-txt.md`: the standard that names the reference implementation
