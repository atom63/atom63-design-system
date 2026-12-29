# Corners by role (2026-12-29)

YZ asked 「如何避免radius ui drift slop」 after two finds in OS63: Quick Look drawn with a dialog's corner where a
window's was right, and Finder's view switcher. Both tokens were valid, so lint saw nothing. The agent went ahead on YZ's
standing word of 2026-12-13, 「自己自发loop去做」; YZ had not yet answered on the role table below.

## Outcome (#1104)

- A scan measured every corner on the theme review page (5 themes, `theme` and `round`) and in OS63 on macOS and Windows.
- One role takes one corner. In Modern: dialogs, the palette and the glass card 14px, menus and popovers 10px,
  tooltips and hover cards 8px. AlertDialog, the palette and the glass card were 18px.
- A part inside a surface follows the theme's corner, or is concentric with the box where it lies flush.
- `apps/docs/visual/corners.ts`, in the `docs-visual` job: no part on the review page is rounder than the box around it
  (default, dense and round settings), and the dialogs and the menus of a theme each draw one corner. On the old build it
  fails with every fault above, and it found one the scan had missed (a resource list's favicon).
- Task View on the Windows taskbar was missing from the rule its neighbours share, so it also had no hover fill.
- atom63/os63#41: the outline in Task View follows the window's own corner.

## Gotchas

- `--a63-overlay-radius` is unset in Modern on purpose, so a recipe's fallback is the real value. Recipes of one role need the
  same fallback; `corner-roles.test.mjs` compares them.
- `--a63-radius-control` is a fixed alias of the ramp that themes do not set. Read `--a63-control-radius`.
- Compare a part with its siblings too. Stepping OS63's quick-settings cards down inside their panel set them apart from the
  tiles above them, so it was taken back.
- A slot of Combobox's `chip` prints as Badge's (`slotPrefix`), so the chip's corner is a slot of the frame.

## Open

- Dark mode and OS63 on a phone were not measured. The check runs in OS63 only through the design system's parts.
- The palette's corner reaches OS63 with the next beta. Until then its Windows search panel stays 18px.
