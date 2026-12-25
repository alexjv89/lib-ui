# Release a Version

1. Move `[Unreleased]` in `CHANGELOG.md` under the new version, and bump `version` in `package.json`.
2. Run `npm run test:unit`. Check the tarball with `npm pack --dry-run`: only `src/`, without stories.
3. Commit, tag `vX.Y.Z`, and push the commit and the tag.
4. `npm publish` (Alex or Fahim's npm login; `publishConfig.access` is `public`). A version cannot be
   published twice, so check step 2 first.

An app still on `@fob/lib-ui` (a git tag, up to v0.16.1) moves to `@alexjv89/lib-ui` at its next
bump: `CHANGELOG.md`, 0.17.0.
