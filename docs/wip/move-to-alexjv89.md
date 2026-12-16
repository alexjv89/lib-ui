# Move lib-ui from finopsbricks to alexjv89

## Status: IN PROGRESS (~99%): every live app is on `@alexjv89/lib-ui` ^0.17.1 and pushed (checked 2026-12-16); only gst-india, 3 suspended apps and small leftovers below
## Priority: P4: no user is affected; it decides who owns the library, and nothing is broken today
## Bet: none

Move `lib-ui` from the `finopsbricks` GitHub org to Alex's own account (`alexjv89`),
so it becomes Alex's personal UI kit (his coding pattern) that FinOpsBricks, InternalOps, Assembly Line
and his professional work all use, instead of a FinOpsBricks library the others borrow. Nothing has
The repo moved to `alexjv89/lib-ui` and the folder to `~/ec2code/alex/lib-ui` on 2026-12-11 (option B), and every live consumer installs from the new URL. Only the leftovers remain.

---

## Problem Statement

`@fob/lib-ui` lives at `github.com/finopsbricks/lib-ui` and in `~/ec2code/finopsbricks/lib/lib-ui`, but
it isn't only FinOpsBricks code any more:

- **Who uses it** (`package.json` files that depend on it, checked 2026-12-11):
  - finopsbricks: 22 apps (16 live, 6 in `_suspended`) and `lib-tally-mirror`
  - internalops: 4 apps (`console.internalops.ai`, `tne.internalops.ai`, `timelog`, `timelog-ready-time-range`)
  - assemblyline: 3 apps (`assemblyline.sh`, `orchestrator.assemblyline.sh`, `control-room`)
  - alex: `design-standards`
- **What it encodes** is mostly Alex's way of building apps: shadcn primitives, DataTable conventions,
  the docs engine and `llms.txt` builder, Umami analytics, page and settings layouts. The standards that
  govern it (`engineering-standards`, `design-standards`) already live under `alexjv89`.
- **The goal:** use the same kit for professional work outside FinOpsBricks, under Alex's own name.

## Facts Found

1. **The repo is already public.** `finopsbricks/lib-ui` is `PUBLIC`, MIT licensed. "Publish it as a
   public repo" is already true. The move is about **ownership, name and identity**, not visibility.
   (`finopsbricks/lib-worker` is public too; the other `lib-*` repos are private.)
2. **Everything is public already**, including `docs/wip/` and `docs/issues/` (internal planning for
   FinOpsBricks apps) and the git history. The history has an Amplitude browser key
   (the old Amplitude component, before the switch to Umami). It's a client-side key, already public in app bundles,
   so the risk is low, but check it again if the repo is promoted.
3. **Consumers pin by git URL.** Specs are `github:finopsbricks/lib-ui#vX.Y.Z` (14 on `v0.16.0`, the rest
   on versions from `v0.4.2` to `v0.13.1`). Lockfiles pin
   `git+ssh://git@github.com/finopsbricks/lib-ui.git#<sha>`.
4. **GitHub redirects a transferred repo** (web, git clone/fetch, API), so old specs and lockfiles keep
   installing after a transfer. The redirect breaks if anyone later creates a new `finopsbricks/lib-ui`.
   Relying on it for long is fragile, so consumers should move to the new URL over time.
5. **The package name is FinOpsBricks-branded:** `@fob/lib-ui`. Every consumer imports from it
   (`@fob/lib-ui`, `@fob/lib-ui/primitives/...`, `@fob/lib-ui/docs`, ...). The name is independent of
   the repo's location: it can stay `@fob/lib-ui` after a transfer.
6. **FinOpsBricks/Fobrix branding inside the repo:** `package.json` `description` ("Fobrix applications")
   and `author` ("Fobrix"), `repository.url`, `README.md` line 3, `.storybook/manager.js`
   (`brandTitle: 'SB / Fobrix UI'`), example URLs in JSDoc.
7. **Platform-specific parts** (tied to the console + apps platform that FinOpsBricks and InternalOps
   share, not generic UI):
   - `src/auth/middleware.js` (`renewSessionCookie`: console's `get-session`, `finopsbricks`/`internalops`
     cookie prefixes)
   - `AppLauncher`, `AppNotEnabled`, `NoAppAccess` (Console's `/api/v1/apps`, org app settings)
   These are parameterised (console URL, cookie prefix), not hard-coded to FinOpsBricks, and both
   platforms use them.
8. **`package.json` depends on itself:** `"@fob/lib-ui": "github:finopsbricks/lib-ui"` under
   `dependencies`. Unrelated to the move, but it points at the old URL and should go either way.
9. **Local folder and sync:** the repo sits at `~/ec2code/finopsbricks/lib/lib-ui`. The other personal
   repos sit at `~/ec2code/alex/<name>`. Moving the folder means updating the Unison profile
   (`~/ec2code/alex/device-setup/unison/ec2code-all.prf`) and every doc and `CLAUDE.md` that names the path.
10. **Ownership of the code.** It was built as FinOpsBricks work. If FinOpsBricks is a company with other
    owners or investors, moving the IP to a personal account (or relicensing) needs their written OK.
    MIT already lets anyone, Alex included, use it for professional work, so the **license** isn't a blocker.

## Options

| Option | What changes | Cost | Gets you |
|---|---|---|---|
| **A. Leave it** | Nothing | None | Already public and MIT; you can use it anywhere today. Still reads as a FinOpsBricks library |
| **B. Transfer the repo, keep `@fob/lib-ui`** | Repo → `alexjv89/lib-ui`; branding text; folder → `~/ec2code/alex/lib-ui` | Small: GitHub redirect covers consumers; update specs app by app when each next bumps | Your name on it, one home for your patterns; the package name still says `fob` |
| **C. B + rename the package** (e.g. `@alexjv89/ui`) | Every import in ~30 apps | Large: a codemod and a release in every app; or an npm alias (`"@fob/lib-ui": "github:alexjv89/lib-ui#vX"`) to postpone | A fully neutral identity, ready to publish on npm |
| **D. Split** | Generic kit → `alexjv89`; console/auth/launcher parts stay in a `finopsbricks` package | Two packages, two release trains, cross-package versioning | Clean boundary, but no consumer needs it yet |

**Recommendation: B now, C only when a real outside consumer needs a neutral name or npm, D not yet.**
Per `principles/solve-problems-you-have-seen.md`: the problem seen today is ownership and identity, which
B solves at low cost. Nobody has yet been blocked by the `@fob` name or by the platform components being
in the same package (they're parameterised and both platforms use them), so renaming and splitting solve
problems we haven't seen. The npm alias keeps C cheap later: the repo can rename the package while apps
keep importing `@fob/lib-ui`.

## Decisions for Alex

- [x] Does FinOpsBricks (the company) need to agree? No: Alex's to decide (2026-12-11)
- [x] Option A, B, C or D? **B**: move, keep `@fob/lib-ui`
- [x] GitHub name: `alexjv89/lib-ui`
- [ ] Keep `docs/wip/` and `docs/issues/` about FinOpsBricks apps in this repo, or move them to the apps
      or a FinOpsBricks handbook? (They're already public; this is about what a personal repo should hold.)
- [ ] Should `lib-worker` (also public, also used beyond FinOpsBricks?) get the same evaluation?

## Implementation Phases

### Phase 0: Evaluate ✅
- [x] Inventory consumers, pins and branding (above)
- [x] Alex decides the questions above (see Decisions)
- [x] Confirm the redirect after the transfer: `git ls-remote` on the old SSH and HTTPS URLs returns
      `v0.16.0`, and `npm pack github:finopsbricks/lib-ui#v0.16.0` installs it. Each app's next CI run
      (`npm ci` from a `git+ssh` lockfile) is the last check

### Phase 1: Transfer the repo (Option B) ✅
- [x] Transfer `finopsbricks/lib-ui` → `alexjv89/lib-ui` (`gh api .../transfer`; still public, tags kept)
- [x] Before transfer: no repo secrets, variables, deploy keys or webhooks; `ci.yml` reads no secrets
- [x] GitHub Actions run green on the first push from the new home (run on `5fe110d`)
- [x] Update `git remote` (`.git/config` syncs to Linux with `sync.sh`)
- [x] `package.json`: `repository.url`, `description`, `author`; drop the self-dependency (and the old
      lib-ui copy and Amplitude packages it kept in the lockfile; unit tests and Storybook build pass)
- [x] Remove "Fobrix" branding: `README.md` (and its stale `cashflowy/lib-ui` URLs), `.storybook/manager.js`.
      JSDoc examples like `console.finopsbricks.com` stay: those components serve that platform
- [x] Release a patch (`v0.16.1`) from the new home: tagged and pushed

### Phase 2: Move the local folder ✅
- [x] `~/ec2code/finopsbricks/lib/lib-ui` → `~/ec2code/alex/lib-ui` (on the Mac, then `sync.sh`)
- [x] Unison: no change needed; `ec2code-all.prf` syncs all of `alex`
- [x] Path and URL references in docs that guide work (app and lib `CLAUDE.md` files, READMEs, guides,
      `engineering-standards`, `marketing-standards`, `design-standards`, `roles` (ux-designer),
      `fde-handbook`, `ops/team`, `ops/devops`, `chief-of-staff`, open WIP file lists). Records were
      left as written: CHANGELOGs, decision records, studies, drift-study, snapshots, generated indexes,
      `finopsbricks/TODO.md`, and WIP lines recording commands already run
- [x] Checked, no change needed: `worker-fob-devops` skew detection keys on the `@fob/*` name;
      `chief-of-staff/scripts/scan-repos.js` scans all of `alex`; the global `CLAUDE.md` names no path

### Phase 3: Point consumers at the new URL ✅
- Done all at once (Alex, 2026-12-11) rather than at each app's next bump. Each app keeps its pinned
  version; only the owner in `package.json` and `package-lock.json` changed (same commit, so the same
  build). `npm ci` from a rewritten lockfile verified in a scratch copy
- [x] 27 consumers committed and pushed (plus docs-only repos); 33 pushes clean, `assemblyline.sh`
      rebased onto a teammate's commit first
- [x] CI still running when noticed was cancelled so those apps didn't redeploy (snapshots, txn,
      lib-tally-mirror, timelog, tne, assemblyline.sh). Deploys already running were left to finish
- [x] 14 deploys passed; `orchestrator.assemblyline.sh` hit the known `npm ci` OOM
      (`docs/issues/app-deploys-npm-ci-out-of-memory.md`) and passed on re-run
- [x] Smoke check: all 14 deployed apps and design.echoalex.com return 200, and a `/_next/static`
      asset loads on each

### Phase 4: Rename the package ✅
- Done after all (Alex, 2026-12-12): 0.17.0 is `@alexjv89/lib-ui` on npm, and 11 FinOpsBricks apps moved to it
- [x] The other 13 live apps moved on 2026-12-15 (Alex: commit, don't push). Each is one local commit, synced
      to Linux; no tracked code, config or lockfile names `@fob/lib-ui` or `finopsbricks/lib-ui`.
      console.finopsbricks `5641d57`, finopsbricks.com `7f4bc27`, fob-watch `85554db`, mdm `849f80b`,
      internalops.ai `b72a9d8`, assemblyline.sh `04cd6a5`, control-room `1a7c73c`, orchestrator.assemblyline.sh
      `5f691644`, timelog `ed9fd3f`, tne `9caf584`, console.internalops `0ce1e52`, timelog-ready-time-range
      `578274f` (branch `ready-time-range`, also took main's Amplitude → Umami change), design-standards `64b63d4`
- Gst-india and the suspended apps stay on the old URL: `docs/issues/apps-still-on-fob-lib-ui.md`

### Phase 5: Push the 13 apps ✅
- [x] Pushed and deployed on 2026-12-16 (in the sor-engineer session that upgraded all apps to current
      packages, rebased under its upgrade commits, so the SHAs above changed). Checked 2026-12-16: every live
      app's `origin/main` `package.json` has `"@alexjv89/lib-ui": "^0.17.1"`; last CI and Deploy green on mdm,
      console.finopsbricks and orchestrator.assemblyline.sh (other apps' runs not checked here)

Before pushing:
- [x] mdm: 31 tests in `tests/middleware.test.js` failed, on `main` too (`8e6ca00` made `middleware` async; the
      test didn't `await` it). Fixed in `e79d58f`: 243/243 pass. CI's unit job runs again on this push
- [x] tne: 25 tests failed for the same reason. Fixed in `b3781b4`: 177 pass, 6 skipped (need `TEST_DB`)
- [x] orchestrator.assemblyline.sh: rebased onto origin (Next 15.5.12, sharp 0.35.6, better-auth 1.4.18), then
      0.17.1: `1622457b`, `9f098bb0`. Lint, typecheck, jest 693/693, build, stories 362/362
- [x] design-standards: rebased onto `7fcb568` (Node 24); lockfile rebuilt from origin's, 0.17.1: `908c2f7`.
      Lint, typecheck, build pass
- [x] timelog, tne, timelog-ready-time-range: `storybook:test:ci` passes (203/203, 60/60, 183/183) on 0.17.0
- [ ] timelog: 1 jest test fails only under the Mac's `en_IN` locale (`5:07 pm`); CI runs `en_US`
- [ ] design-standards jumps 0.9.3 → 0.17.0 and Radix moved up: a visual check of the examples (ux-designer)
- [x] fob-watch, control-room: Next 16.4.2's advisory check failed every second build. Both are on Next
      ^16.5.1 now (the all-apps upgrade, 2026-12-16)

## Leftovers

- [ ] `gst-india.finopsbricks.com`: no `.git` on the Mac; `package.json` still says
      `github:finopsbricks/lib-ui#v0.9.3` (works through the redirect). Change it where its repo lives
- [ ] timelog's `ready-time-range` branch: the separate folder is gone; the branch lives in the timelog repo,
      holds `578274f` plus later commits (head `b8e6a3c`), and is not pushed (no upstream). Its lockfile will
      conflict with main's on merge. The branch owner decides
- [x] Radix dialog 1.3.4 / select 2.4.4: after a Select closed inside a Dialog the dialog was `aria-hidden`
      for the length of `SelectContent`'s exit animation (Radix Select 2.3.0 keeps the content mounted
      while it plays). Fixed in 0.17.1: no exit animation (CHANGELOG 0.17.1, story `AfterPickingFromASelect`).
      Apps moved to 0.17.1 on a fresh Radix: see the next line
- [x] 0.17.1 published on npm (2026-12-15). Moved to `^0.17.1`, committed, not pushed: console.finopsbricks
      `b153584` and console.internalops `8d79e52` (fresh Radix; lockfile lib-ui, Radix, `@floating-ui/*`,
      drops `aria-hidden` and `use-sync-external-store`; `storybook:test:ci` 76/76 each), app-template
      `2422aa1` (lib-ui entry only; `storybook:test` 16/16), design-standards `f934f22` (build passes;
      the phone filter dialog stays exposed after a pick)
- [ ] app-template: `npm ci` failed on the Mac (Node 22 / npm 10.9.9; EUSAGE on the jest `glob`/`minimatch`
      overrides) while CI on Node 24 passed. Its lockfile changed since (`969cb73`, 0.3.1): check again on Node 24
- [x] tne, fob-watch and control-room `CLAUDE.md` no longer name lib-ui at all: the thin-CLAUDE.md rollout
      (2026-12-16) rewrote them
- [ ] `_suspended`: billing and chat are on `^0.17.1` (all-apps upgrade). docs, fetch and `txn.finopsbricks.com.OLD`
      still use `github:finopsbricks/lib-ui#v0.4.x`; change when one is revived
- [ ] Keep the redirect alive: never create a new repo named `finopsbricks/lib-ui`
- Pre-existing, not from this move: `worker-FOB` CI fails (`lint`/`typecheck` scripts missing)

## Related Files

- `package.json`: name, `repository`, `description`, `author`, self-dependency
- `README.md`, `CLAUDE.md`, `.storybook/manager.js`: branding and paths
- `src/auth/middleware.js`, `src/components/AppLauncher.jsx`, `AppNotEnabled.jsx`, `NoAppAccess.jsx`:
  the platform-specific parts (Option D)
- `.github/workflows/ci.yml`: CI that must keep running after the transfer
- `~/ec2code/alex/device-setup/unison/ec2code-all.prf`: syncs `alex`, so the new folder needed no change
