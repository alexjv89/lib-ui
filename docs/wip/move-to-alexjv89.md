# Move lib-ui from finopsbricks to alexjv89

## Status: IN PROGRESS (~45%)
## Priority: P4: no user is affected; it decides who owns the library, and nothing is broken today
## Bet: none

Move `lib-ui` from the `finopsbricks` GitHub org to Alex's own account (`alexjv89`),
so it becomes Alex's personal UI kit (his coding pattern) that FinOpsBricks, InternalOps, Assembly Line
and his professional work all use, instead of a FinOpsBricks library the others borrow. Nothing has
The repo moved to `alexjv89/lib-ui` on 2026-12-11 (option B); the folder and the consumers' URLs are next.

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

### Phase 2: Move the local folder ❌
- Scope (grep on 2026-12-11, `_suspended` excluded): about 35 repos mention `finopsbricks/lib/lib-ui` or
  `finopsbricks/lib-ui` in docs, `CLAUDE.md` or `package.json`; most are app `CLAUDE.md` files and
  specs, which Phase 3 touches anyway
- [ ] `~/ec2code/finopsbricks/lib/lib-ui` → `~/ec2code/alex/lib-ui` (on the Mac, then sync)
- [ ] Update `device-setup/unison/ec2code-all.prf` and `what-to-sync.md`
- [ ] Update path references: this repo's `CLAUDE.md`, the global `CLAUDE.md`, `engineering-standards/ui/`,
      `roles/` (ux-designer, design-director), handbooks, consumer `CLAUDE.md` files (grep for
      `finopsbricks/lib/lib-ui` and `finopsbricks/lib-ui`)

### Phase 3: Point consumers at the new URL ❌
- [ ] Change each consumer's spec to `github:alexjv89/lib-ui#vX` at its next lib-ui bump (no big-bang PR);
      live apps first, `_suspended` ones when they're revived
- [ ] When no live app references `finopsbricks/lib-ui`, note that the redirect is no longer needed

### Phase 4 (only if chosen): Rename the package ❌
- [ ] Pick the name; rename in `package.json`
- [ ] Consumers alias the old name (`"@fob/lib-ui": "github:alexjv89/lib-ui#vX"`) so imports don't change
- [ ] Codemod imports app by app later, if ever

## Related Files

- `package.json`: name, `repository`, `description`, `author`, self-dependency
- `README.md`, `CLAUDE.md`, `.storybook/manager.js`: branding and paths
- `src/auth/middleware.js`, `src/components/AppLauncher.jsx`, `AppNotEnabled.jsx`, `NoAppAccess.jsx`:
  the platform-specific parts (Option D)
- `.github/workflows/ci.yml`: CI that must keep running after the transfer
- `~/ec2code/alex/device-setup/unison/ec2code-all.prf`: sync profile to update if the folder moves
