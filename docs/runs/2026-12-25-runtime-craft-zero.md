# The runtime craft baseline at zero (2026-12-25)

YZ asked for the next step ("ok. 下一步") without naming one. The pick was the open item in `roadmap-next.md`: the
runtime craft baseline.

## Outcome

- The roadmap text was old. The theme redraws had already taken `one-boundary` from 151 to 34 and `nested-outline`
  from 19 to 0. This change clears the last 34, so `audits/runtime-craft-baseline.json` is empty.
- Fixed in the system: Frame's muted tray (no ring over its fill; in Aqua the pane's fill under the drop shadow that is
  Aqua's edge, DECISIONS.md 2026-12-14), and MDX `kbd` and `output` (fill only, like `Kbd`).
- Fixed in stories that drew their own chrome: Command and SearchField now sit in `material-overlay`, so they show the
  corner, gloss and inner line the real popup has. The Bleed sample lost its border.
- The data table block's phone rows are an inset `ItemGroup`, as its `renderPhoneRow` rows already were.
- Found on the way: a selected row in an inset `ItemGroup` painted over the card's side edges and sat beside stray
  hairlines. The edge is now drawn over the rows (`group-edge`), and the hairlines beside a selected row step aside.

## Gotchas worth keeping

- Giving a ringed muted tray the panel fill in every theme was tried first. In Modern the tray and its panel became one
  white box, so the fill stays and the ring goes.
- `ItemGroup` renders `role="list"` on a `div`: a story that looks for `ul > li` finds nothing and passes. Two
  overflow checks did; they look for `[role="listitem"]` now.
- A token swatch is a colour sample, not a surface: it carries a `data-slot`, as `ColorSwatchItem` does.

## Open

- atom63-rust re-syncs the Frame, Item and MDX prose cells.
- atom63-vite's timeline job row passes `border="subtle"` to a muted Frame. It is now a no-op there and can go.
