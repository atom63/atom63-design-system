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

## Follow-up: the inverse toast's action again

YZ, 2027-01-02, on the before and after picture: 「你不觉得改了后反而slop了吗」, 「而且不需要左边的那个x button，手动拖就能dismiss」 and
「改后对其也出了问题 剧中问题」. From three drawn options YZ picked a capsule inside the pill, over a hairline split and a coloured word.

- **Action:** a faint fill of the pill's text colour, 32px in a 40px pill, 4px from the end, the top and the bottom. Cancel has the same
  shape and no fill. This replaces the words above.
- **Close button:** gone for a pointer in the inverse variant only. It is on by default there and shows with keyboard focus, so a toast that
  stays can still be closed: Alt+T, Tab, Enter.
- **Dragging by mouse did not work.** Sonner gives a drag up when the page has a selection, and a mouse that starts on the words selects
  them. The pill is `user-select: none`.
- **Centring:** the boxes were level and the letters up to 1.6px high, because a browser rounds where it paints a line. Title,
  description and button are trimmed to their capitals (`text-box`), which Firefox does not support yet; there they stay as they were.
- **Why `atom63 optical` passed it:** no row of the theme review page showed an inverse toast, its `label` rule looked only at words after an
  icon, and it reads boxes, where the same toast was 0.75px off. The page has the row now, the rule looks both ways, and
  `apps/docs/visual/toast-ink.visual.ts` measures the painted letters in every theme. It fails on the old style.
- Gotcha: a name such as `--a63-space-10` that no stylesheet declares drops the whole declaration without an error.

## Follow-up: a badge on a cover

The same app reported that the mark on a video cover turns light in dark mode. It puts a default `Badge` in `MediaTile`'s `corner`, and the
default follows the mode. The system had no badge for pictures: `glass` was described as one, but it follows the mode too, and our own
story drew its duration by hand. `Badge variant="overlay"` takes the on-media tokens, named after `Button`'s `overlay`.
