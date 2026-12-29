# Four gaps the tailboard trial found (2026-12-29)

A trial of the system in tailboard filed #1112 to #1115. The agent offered to fix them for the next beta and YZ answered
「可以」.

## Outcome

- **#1112** `SidebarInset scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside
  itself. Beside an inset sidebar it draws the theme's surface edge, the same tokens a `Card` reads, so each theme shows one
  edge: a border, or the shadow that Aqua and Retro draw instead.
- **#1113** `MediaTile labelLines` and `descriptionLines`, 1 to 3. The actions sit at the bottom of the tile, level across a
  row, and the button fills a tile stretched to its row, which had a dead strip below its caption.
- **#1114** `CopyButton`: the visible confirmation and the failure toast come from `UILabels` (`copiedShort`, `copyFailed`).
  An explicit `label` names a button with text. `aria-label` was dropped in silence, also on icon-only buttons (the docs site
  passed it in five places); it works now.
- **#1115** `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out. A server build with it set stops with an
  error, since it could link the file that is gone. The starters set it.

## Agent choices, not YZ's

- The names `scroll`, `labelLines`, `descriptionLines`, `copiedShort`, `copyFailed` and `clientOnly`.
- `clientOnly` is an option and not a guess: a separate `vite build --ssr` cannot be seen from the client build.
- `scroll="region"` needs `SidebarInset` to be a direct child of `SidebarProvider`, so a sidebar nested in the content does
  not size the outer one.

## Gotchas

- A static column (`collapsible="none"`) is `height: 100%`. In a wrapper with a set height its margins push it past the end,
  and the page scrolls a little. The region rules let it stretch instead.
- `SidebarInset` is a flex column: once it has a set height, a child that clips (a `Card`) shrinks to fit and hides its
  content, so nothing scrolls. The children don't shrink now. The first tests set `flex: none` and hid it; an independent
  review found it.
- The contract generator names an axis after its `default…` key plus an "s": `defaultLabelLines` came out as "labelLiness".

## Open

- After the next beta: `clientOnly` in the apps without a server build, and their own workarounds for these gaps come out
  (atom63/axis has CSS for the panel, os63 a precache filter for the extra stylesheet).
- A button with text whose `label` leaves out that text now fails WCAG 2.5.3. The one case here (`WidgetStateFeedback`) is
  fixed; none was found in the other repositories of this project.
