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

- Pictures of OS63 from a sandbox miss its icons: they load from Iconify's API, which the sandbox blocks. Serve them from
  the `@iconify-json/*` packages before showing a shot to anyone.

## Second pass: OS63 on a phone, in dark mode and in every theme (atom63/os63#42)

- Light and dark draw the same corners, and nothing on a phone was rounder than its box. What drifted ignored the theme:
  pills in Terminal and Retro, and a Settings group at 10px between pickers at 14px.
- OS63 has its own check now, `pnpm test:corners`, in CI and nightly. It opens the built shell in five themes, on a desktop
  and a phone. On the old build it reports eight faults.
- The pickers' trays took a fixed step, so in Aqua they drew 14px beside an 8px `Card`. They read the surface corner now.

## Open

- In Aqua, OS63's Dock and the Display tile of Control Center keep 22px beside 6px windows until OS63 takes the beta with
  `--a63-glass-radius` and reads it.
- OS63 lists the Aqua trays as waiting. After its next upgrade that entry fails the check and has to go.
