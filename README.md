# @alexjv89/lib-ui

Alex J V's React UI kit (shadcn/ui primitives, data tables, docs engine and app layouts for Next.js and Tailwind 4), used by FinOpsBricks, InternalOps and Assembly Line apps.

## Installation

```bash
npm install @alexjv89/lib-ui
```

## Usage

```jsx
// Import from main entry
import { Button, Dialog, cn } from '@alexjv89/lib-ui';

// Or import specific components
import { Button } from '@alexjv89/lib-ui/primitives/button';
import { cn } from '@alexjv89/lib-ui/lib/utils';
```

## Components

### UI Primitives (shadcn/ui based)
- Accordion, Alert, AlertDialog, Avatar, Badge
- Breadcrumb, Button, ButtonGroup, Calendar, Card
- Checkbox, Collapsible, Combobox, Command, Dialog
- DropdownMenu, Input, Label, Popover, Progress
- Resizable, Select, Separator, Sheet, Sidebar
- Skeleton, Slider, Sonner, Stack, Switch
- Table, Tabs, Textarea, Timeline, Toggle
- ToggleGroup, Tooltip, Typography

### Data Table
- DataTable (TanStack React Table wrapper)
- DateHeader

### Utilities
- `cn()` - Tailwind class merger

### Hooks
- `useIsMobile()` - Mobile breakpoint hook

## Requirements

This library requires:
- React 18+ or 19+
- Next.js 14+ or 15+
- Tailwind CSS 4+

Your app must have Tailwind configured with the same CSS variables used by shadcn/ui.

## Development

```bash
# Clone
git clone git@github.com:alexjv89/lib-ui.git

# Install dependencies
npm install
```
