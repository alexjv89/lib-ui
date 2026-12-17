# WIP: Component Migration Plan

## Status: IN PROGRESS (~60%)
## Priority: P4: remaining batch only removes duplicate components from apps; no user is affected
## Project: platform
## Bet: finopsbricks

## Overview

This document tracks the migration of shared components from `engine.fobrix.com` - /Users/alex/ec2code/cashflowy/engine.fobrix.com and `statements.finopsbricks.com` - /Users/alex/ec2code/finopsbricks/apps/statements.finopsbricks.com into this centralized `@fob/lib-ui` library.

**Goal**: Single source of truth for all shared UI components, eliminating drift and centralizing stories/tests.

**Repo**: `github:cashflowy/lib-ui`

---

## Migration Status

| Batch | Description | Components | Status |
|-------|-------------|------------|--------|
| **Batch 1** | UI Primitives (shadcn/ui) | 40 | ✅ Complete |
| **Batch 2** | Common Feature Components | 20 | ✅ Complete |
| **Batch 3** | Navigation & Layout | ~15 | ⏳ Pending |
| **Cleanup** | Update imports & delete duplicates | - | ⏳ Pending |

---

## Batch 1: UI Primitives ✅ COMPLETE

### Components Migrated (40)

| Component | Stories | Notes |
|-----------|---------|-------|
| accordion.jsx | - | Standard shadcn |
| alert.jsx | - | Standard shadcn |
| alert-dialog.jsx | - | Standard shadcn |
| avatar.jsx | - | Standard shadcn |
| badge.jsx | - | Standard shadcn |
| breadcrumb.jsx | - | Standard shadcn |
| button.jsx | ✅ | Standard shadcn |
| button-group.jsx | - | Custom extension |
| calendar.jsx | - | Standard shadcn |
| card.jsx | - | Standard shadcn |
| checkbox.jsx | - | Standard shadcn |
| collapsible.jsx | - | Standard shadcn |
| combobox.jsx | - | Standard shadcn |
| command.jsx | - | Standard shadcn |
| dialog.jsx | ✅ | Standard shadcn |
| dropdown-menu.jsx | - | Standard shadcn |
| input.jsx | ✅ | Standard shadcn |
| label.jsx | - | Standard shadcn |
| popover.jsx | - | Standard shadcn |
| progress.jsx | - | Standard shadcn |
| resizable.jsx | - | Standard shadcn |
| select.jsx | ✅ | Standard shadcn |
| separator.jsx | - | Standard shadcn |
| sheet.jsx | - | Standard shadcn |
| sidebar.jsx | - | Standard shadcn |
| skeleton.jsx | - | Standard shadcn |
| slider.jsx | - | Standard shadcn |
| sonner.jsx | - | Toast notifications |
| stack.jsx | - | Custom extension |
| switch.jsx | - | Standard shadcn |
| table.jsx | - | Standard shadcn |
| tabs.jsx | - | Standard shadcn |
| textarea.jsx | - | Standard shadcn |
| timeline.jsx | - | Custom component |
| toggle.jsx | - | Standard shadcn |
| toggle-group.jsx | - | Standard shadcn |
| tooltip.jsx | - | Standard shadcn |
| typography.jsx | ✅ | Custom component |
| data-table/data-table.jsx | - | TanStack wrapper |
| data-table/DateHeader.jsx | ✅ | Custom component |

### Also Migrated
- `src/lib/utils.js` - cn() utility function
- `src/hooks/use-mobile.js` - Mobile breakpoint hook
- `src/styles/globals.css` - Tailwind theme variables

---

## Batch 2: Common Feature Components ✅ COMPLETE

### Components Migrated (20)

| Component | Source | Stories | Notes |
|-----------|--------|---------|-------|
| Markdown.jsx | Engine | - | GitHub-style markdown with tables, code blocks, task lists |
| DatePicker.jsx | Engine | - | Calendar popover with clear button |
| MultiSelect.jsx | Engine | - | Searchable multi-select with grouping support |
| Table.jsx | Engine | - | Size/variant/hover variants on shadcn Table |
| AlertBox.jsx | Engine | - | Alert wrapper with color variants |
| Link.jsx | Engine | - | Next.js Link wrapper with styling |
| PageHeader.jsx | Engine | - | Flexible page header with RightButtons slot |
| Pagination.jsx | Engine | - | URL-based pagination component |
| OutlineToggleGroup.jsx | Engine | - | Generic toggle group with size variants |
| CustomTab.jsx | Engine | - | URL-synced tabs with badge support |
| TableOrCards.jsx | Engine | - | View toggle (table/cards) with localStorage |
| GoogleIcon.jsx | Engine | - | Google OAuth SVG icon |
| AppBreadcrumbs.jsx | Engine | - | Sidebar + breadcrumb header |
| ExportConfirmDialog.jsx | Engine | - | Export format selection dialog |
| ProgressProvider.jsx | Engine | - | Page transition progress bar |
| ServiceWorkerRegistration.jsx | Engine | - | PWA service worker registration |
| SnackbarProvider.jsx | Engine | - | Toast notifications with sonner |
| StatsBarContainer.jsx | Engine | - | Metrics display bar |
| magicui/animated-grid-pattern.jsx | Engine | - | Animated SVG grid background |
| magicui/aurora-text.jsx | Engine | - | Gradient animated text |

### Components NOT Migrated (app-specific)

| Component | Reason |
|-----------|--------|
| PeriodSelector.jsx | Uses app-specific `PERIOD_OPTIONS` constant |
| TableOrCardsWithState.jsx | Uses app-specific `clientPreferences` util |
| Logo.jsx | References app-specific `/logo.svg` asset |
| PublicNavbar.jsx | Uses local Logo component |
| AmplitudeProvider.jsx | App-specific API key configuration |
| AmplitudeUserIdentifier.jsx | Depends on AmplitudeProvider |
| switchless/ShowJSON.jsx | `react-json-tree` incompatible with React 19 |

### Migration Steps for Each Component

1. Compare versions in both repos (`diff`)
2. If different, pick the more complete/recent version
3. Copy to lib-ui with updated imports
4. Copy associated story files
5. Test in Storybook
6. Commit and push

---

## Batch 3: Navigation & Layout ⏳ PENDING

### Components to Migrate

| Component | Notes |
|-----------|-------|
| navigation/AppHeader.jsx | May need abstraction for app-specific actions |
| navigation/AppSidebar.jsx | **Complex** - has app-specific nav items |
| navigation/NavDeveloper.jsx | Developer toggle |
| navigation/NavUser.jsx | User dropdown |
| navigation/OnboardingCard.jsx | Onboarding UI |
| navigation/OnboardingStepper.jsx | Onboarding stepper |
| navigation/OrgSwitcher.jsx | Org switching |
| layout/AppLayout.jsx | Main layout wrapper |
| layout/MainContainer.jsx | Content container |
| AdminHeader.jsx | Admin header |
| AdminSidebar/ | Admin sidebar |
| Navbar/ | Legacy navbar |
| Filters/FilterTrigger.jsx | Filter button |
| Filters/FoldFilterContainer.jsx | Collapsible filter |

### Considerations for Batch 3

Navigation components have app-specific logic:
- **AppSidebar** has hardcoded navigation items
- **OrgSwitcher** may have app-specific API calls

**Options:**
1. Abstract nav items as props (more work, cleaner)
2. Keep app-specific parts in each app, share only the shell
3. Use config files that each app provides

---

## Components Staying in Apps (NOT migrating)

### engine.fobrix.com only
| Component | Reason |
|-----------|--------|
| work-records/StepOutputTabs.jsx | Process engine specific |

### statements.finopsbricks.com only
| Component | Reason |
|-----------|--------|
| AIChatAssistant/ (23 components) | Statements-specific AI chat |
| Activity/ | Activity log |
| Charts/ (5 components) | Financial charts |
| FileDropzone/ | File upload |
| Filters/FilterContainer.jsx | Statements-specific |
| Filters/FilterField.jsx | Statements-specific |
| Filters/FoldFilterContainerWithState.jsx | Statements-specific |
| Filters/TransactionsFilter.jsx | Statements-specific |
| ProcessingSteps.jsx | Upload processing |
| SourceBadge.jsx | Transaction source |
| TransactionsTable/ | Inline editing table |
| UploadFile/ | Upload modal |

---

## Cleanup: Update Imports & Delete Duplicates

### Step 1: Update imports in engine.fobrix.com

```bash
# Find all files importing from @/components/ui/
grep -r "from '@/components/ui/" src/ --include="*.jsx" --include="*.js"

# Update imports (example)
# Before: import { Button } from '@/components/ui/button';
# After:  import { Button } from '@fob/lib-ui/primitives/button';
```

**Files to update:**
- [ ] All files in `src/app/`
- [ ] All files in `src/components/` (non-ui)
- [ ] Any other files importing from `@/components/ui/`

### Step 2: Update imports in statements.finopsbricks.com

Same process as engine.fobrix.com.

### Step 3: Delete duplicates from engine.fobrix.com

```bash
# After all imports are updated and tested
rm -rf src/components/ui/
rm src/utils/css/cn.js  # Now in @fob/lib-ui
rm src/hooks/use-mobile.js  # Now in @fob/lib-ui
```

### Step 4: Delete duplicates from statements.finopsbricks.com

```bash
rm -rf src/components/ui/
rm src/utils/css/cn.js
rm src/hooks/use-mobile.js
```

### Step 5: Verify both apps build and run

```bash
# In each app
npm run build
npm run dev
npm run storybook:dev  # If applicable
```

---

## Import Patterns

### Option A: Import from main entry
```jsx
import { Button, Dialog, Input, cn } from '@fob/lib-ui';
```

### Option B: Import from specific paths
```jsx
import { Button } from '@fob/lib-ui/primitives/button';
import { cn } from '@fob/lib-ui/lib/utils';
import { useIsMobile } from '@fob/lib-ui/hooks/use-mobile';
```

### Recommendation
Use **Option B** for now - more explicit, better tree-shaking.

---

## Package Installation

Both apps should have this in package.json:

```json
{
  "dependencies": {
    "@fob/lib-ui": "github:cashflowy/lib-ui"
  }
}
```

To update to latest:
```bash
npm update @fob/lib-ui
```

---

## Storybook

The canonical Storybook lives in this repo (lib-ui).

```bash
# Run locally
npm run storybook:dev

# Build static
npm run storybook:build

# Run tests
npm run storybook:test

# CI pipeline (build + serve + test)
npm run storybook:test:ci
```

**Future consideration**: Deploy Storybook to a URL for team reference.

---

## Storybook Alignment (Phase 0) ✅ IN PROGRESS

### Problem

Initial lib-ui setup used `@storybook/react-vite` (Vite-based), but:
1. Components will use Next.js primitives (`next/link`, `next/image`, etc.)
2. Engine and statements apps use `@storybook/nextjs` (Webpack-based)
3. Engineering standards specify `@storybook/nextjs`

### Solution

Align lib-ui Storybook setup with engine.fobrix.com:

| Item | Before | After |
|------|--------|-------|
| Framework | `@storybook/react-vite` | `@storybook/nextjs` |
| Build tool | Vite | Webpack (via Next.js) |
| Tailwind | `@tailwindcss/vite` | `@tailwindcss/postcss` |
| `test-runner.js` | Missing | Added |
| `manager.js` | Missing | Added |
| `mocks/action.js` | Missing | Added |
| `@chromatic-com/storybook` | Missing | Added |
| CI scripts | Basic | Full pipeline |

### Changes Made

1. **package.json**
   - Removed: `@storybook/react-vite`, `@tailwindcss/vite`, `vite`
   - Added: `@storybook/nextjs`, `@tailwindcss/postcss`, `@chromatic-com/storybook`, `concurrently`, `wait-on`, `playwright`
   - Updated scripts to match engine

2. **Configuration Files**
   - `.storybook/main.js` - Switched to `@storybook/nextjs` with webpack action mocking
   - `.storybook/preview.js` - Added Next.js parameters, mobile-first viewport
   - `.storybook/test-runner.js` - Added Playwright test config
   - `.storybook/manager.js` - Added UI theme
   - `.storybook/mocks/action.js` - Added universal server action mocking

3. **Build System**
   - Removed: `vite.config.js`
   - Added: `postcss.config.js` for Tailwind

---

## Open Questions

1. **CSS Theme**: Apps need matching Tailwind CSS variables. Should apps import `@fob/lib-ui/styles/globals.css` or maintain their own?

2. **Versioning**: Currently using git main branch. Should we tag releases (v0.1.0, v0.2.0)?

3. **Navigation abstraction**: How to handle app-specific nav items in AppSidebar?

4. **Storybook hosting**: Where to deploy the canonical Storybook?

---

## Changelog

### 2026-01-24 (Session 2)
- **Completed Batch 2 migration (20 components total)**:
  - Added: AppBreadcrumbs, ExportConfirmDialog, ProgressProvider, ServiceWorkerRegistration, SnackbarProvider, StatsBarContainer
- Added dependency: `@bprogress/next`
- Identified 7 components to stay in apps (app-specific dependencies)

### 2026-01-24 (Session 1)
- **Migrated 14 Batch 2 components**:
  - HIGH priority: Markdown, DatePicker, MultiSelect, Table
  - Medium priority: AlertBox, Link, PageHeader, Pagination, OutlineToggleGroup, CustomTab, TableOrCards
  - Low priority: GoogleIcon, magicui/animated-grid-pattern, magicui/aurora-text
- Added dependencies: `react-markdown`, `remark-gfm`, `prop-types`, `framer-motion`
- Added export paths: `./components/*`, `./components/magicui/*`

### 2025-01-24
- Created lib-ui repo
- Migrated Batch 1 (40 UI primitives)
- Added Storybook configuration
- Added 6 story files
- Tested installation in engine.fobrix.com
