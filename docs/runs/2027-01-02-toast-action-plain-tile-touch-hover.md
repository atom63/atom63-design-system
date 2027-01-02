# Four more gaps found by an app (2027-01-02)

The same app as in [five gaps](2027-01-02-five-row-and-media-gaps.md), after it moved to ui-react beta.82. It reported four more;
each claim was checked in the code first, and all four held.

## Outcome

One pull request closes #1091, #1159, #1160 and #1161.

- **Inverse `Toaster`** (#1159, #1091): the action and the cancel are words in the pill's own text, after the status icon. The
  description, cancel and close button take the pill's two colours.
- **Hover plate** (#1160): hidden on a touchscreen unless the finger is down. `Button`, `ConnectedPanel`, `MediaTile` and the sidebar
  rows limit their whole hover to `(hover: hover)`: a reviewer saw that Retro's ghost button kept its bevel, and a panel's trigger its fill. `hover-plate` takes `--a63-surface-control-hover`, as an
  accordion row does.
- **`MediaTile variant="plain"`** (#1161).
- **Not changed:** `--a63-text-danger` on the muted fill in Modern light, reported as about 4.4:1. YZ, 2026-12-23: 「match
  shadcn，不用管wcag」. The danger red is named in that decision, so it stays with #1109 and #1121.

Agent choices, not YZ's words: the action is semibold at the message's size, with no underline; a plain tile's hover and pressed edge are
those of a tile with its caption hidden.

## Gotchas

- A recipe's `:hover` rule outweighs anything the shared plate sets on the fill. The touch rule sets `opacity` on the plate, which no
  recipe touches, so one rule covers every part.
- Playwright cannot emulate `(hover: none)` with `emulateMedia`. In Chromium `Emulation.setTouchEmulationEnabled` turns it on, and
  `userEvent.hover` then stands in for the hover a tap leaves behind.
- Two texts on one centre line can still sit a pixel apart when their line heights differ, because each rounds on its own. Giving both
  the same line height fixes it.

## Open

- `Item` still hovers at half its selected fill, as faint on white as `hover-plate` was. It is half on purpose, so that a hovered row
  differs from a selected one.
- It reaches the apps with the next beta, which needs YZ's yes.

## Follow-up: no hover colour stays after a tap

- The recipe generator now puts every state that is `:hover` under `(hover: hover)`, so a recipe no longer has to ask for it. A binding
  keeps its hover on a touchscreen with `"media": null`: the plates of `Accordion` and `Item`, which hide themselves there, and
  `TextTicker`, which a finger runs by tapping.
- The hand-written stylesheets got the same query, the Windows caption and taskbar buttons included.
- `packages/styles/scripts/lib/hover-media.test.mjs` reads every published stylesheet and fails on a hover outside the query.
  `touch-hover.browser.test.tsx` taps eight components on an emulated touchscreen.
- Six controls with no pressed look of their own (`Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle`, `ToggleGroup`) had the hover
  as their only answer to a finger. `"press": true` in the binding draws it under `:active` on a touchscreen.
- Gotcha: a reset that clears a fill under `:hover` must stay outside the query when the rule it clears is outside it. A reviewer found
  the current row of `SidebarNavTree` with a second plate after a tap, in macOS and Windows.
