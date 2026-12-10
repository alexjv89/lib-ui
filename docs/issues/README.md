# Issues

Problems noticed while working in lib-ui. Format and triage:
`engineering-standards/git-workflow/issue-files.md`.

| Issue | Priority | Fix lands in | Workaround |
|---|---|---|---|
| [Docs mirrors carry `<Video>` and `<Screenshot>` tags as raw JSX](lib-ui-mirrors-keep-video-and-screenshot-tags.md) | P3 | lib-ui, finopsbricks.com | None needed (no media yet) |
| [Template-based apps' docs pages have no previous/next links](app-template-docs-no-prev-next-links.md) | P3 | app-template, template-based apps | Use the sidebar |
| [App deploys fail when the server's `npm ci` runs out of memory](app-deploys-npm-ci-out-of-memory.md) | P2 | each app's deploy workflow | Watch deploys; re-run on exit 137 |
| [`text-primary` links fail AA contrast](lib-ui-text-primary-fails-aa-contrast.md) | P3 | lib-ui tokens | Use `text-foreground` |
| [statements renders its own copy of `AppBreadcrumbs`](statements-own-breadcrumbs-copy.md) | P3 | statements | Copy changes across by hand |
| [Tally's link page lists every org](tally-link-lists-every-org.md) | P3 | tally | Turn Tally on for the org |
| [Apps' `/orgs` page: heavy empty state, broken at 375px](orgs-page-empty-state-and-phone-layout.md) | P3 | app-template, template-based apps | None needed |
| [App launcher tiles repeat letters](app-launcher-monograms-repeat.md) | P4 | console, lib-ui | Read the label |

## Worked As Designed

None yet.
