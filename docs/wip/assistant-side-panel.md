# Assistant as a Right-Side Column

## Status: NOT STARTED
## Priority: P3: the assistant works today as a floating bubble; this changes how it's placed
## Project: platform
## Bet: finopsbricks

Move the assistant's entry point from a floating bubble at the bottom right into the top bar
(next to the app launcher), and open it as a column on the right that pushes the page
content aside instead of floating over it.

Mockup: the "Ask" button in the desktop artboard of
https://claude.ai/artifact/Wq1b1FPVShE7mhPigEQbMv.

---

## Problem Statement

Statements embeds the assistant (`assistant.finopsbricks.com/embed`) through
`statements.finopsbricks.com/src/components/assistant/AssistantPanel.jsx`. It's a fixed
"💬 Assistant" pill at the bottom right that opens a 400×600 floating window over the page. Seen
problems:

- It covers the page it is meant to talk about.
- Its colours are hard-coded (`bg-black`, `bg-white`), so it doesn't follow the theme or dark mode.
- It's only in statements. Other apps would each need their own copy.

## Proposed Solution (draft)

- The trigger goes in lib-ui's top-bar action slot (`AppHeaderActionsProvider`, lib-ui 0.13.0;
  every app's org layout already passes the app launcher there, so add the button beside it).
- lib-ui gives the signed-in shell (`AppLayout`) a right column that is resizable and remembers
  whether it's open. On phones it becomes a full-screen sheet.
- The column hosts the existing iframe and its postMessage context handshake, unchanged.

## Implementation Phases

### Phase 1: Decide ❌
- [x] The header action slot is live in every app (lib-ui 0.13.2, 2026-12-09)
- [ ] Open questions: whether it stays open across navigation and across apps; its width;
      whether it's lib-ui generic (`RightPanel`) or assistant-specific

### Phase 2: lib-ui right column (→ `ux-designer`) ❌
### Phase 3: Statements switches over, then other apps ❌

## Related Files

- `statements.finopsbricks.com/src/components/assistant/AssistantPanel.jsx`
- `statements.finopsbricks.com/src/app/orgs/[o_id]/layout.jsx`: where it's mounted
- `assistant.finopsbricks.com/src/components/chat/EmbedChat.jsx`: the embedded side
- `src/components/layout/AppLayout.jsx`
