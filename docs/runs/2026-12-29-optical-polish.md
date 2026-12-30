# The optical pass (2026-12-29)

YZ, after pointing out one small miss after another in OS63: 「另外此类的optical polish，不希望每次我提醒」.

## Outcome

- `atom63 optical <url>` opens a page at phone and desktop width and lists near misses in nine rules: `edge`, `centered`,
  `crowded`, `row`, `label`, `grid`, `cut`, `corner`, `foreign`. `--shots` saves enlarged crops in light and dark.
- `docs-visual` runs the same rules on every row of the theme review page and every full screen it frames
  (`apps/docs/visual/optical.ts`). `optical.visual.ts` draws a bad and a good case for each rule.
- The rule `optical-pass` makes it a step before a screen is shown: measure, fix, then a reviewer who gets only the crops.
- Tried on OS63 before and after atom63/os63#47 (four looks, phone and desktop, about ten states each). Before, it finds the
  search field 8px in where the page is 16px, the title bar's plates at 12px, a Settings page 10px short at one side, the
  slider's thumb off the edge, and toolbar buttons 8px apart with 13px inside. After, the first and the third are gone; the
  rest wait for the design system's next beta (#1122). Read one by one, neither list holds a false alarm (the agent's reading).
- Not tried on the real thing: a menu row's height, a menu from outside the system and a label off its icon. They were
  fixed before this began, so only the small pages of `optical.visual.ts` cover them.

## Second pass

- `WAITING` is empty again: the label and note of an `Item` group, its dividers, and the icon of `InformDialog` are on their
  edges.
- YZ on a screenshot of OS63's Recycle Bin: 「这个dialog的position是不是不对」. The review before it was shown had missed that. Two
  rules came from it: `placed`, a dialog off the middle of the app window under it, and `leading`, lines too close to each
  other. The tight title was this system's: `AlertDialog` set its title on a line height of 1.
- `placed` knows a window by `data-window-frame` or the `window` slot. A page without one is not measured, because a dialog in
  a frame of the docs is not in the middle of the screen.
- The docs site's own header was off on a phone: the logo 10px and the menu icon 14px inside the page margin. Both stand on it
  now, and `landing-pages.visual.ts` measures them. `edge` reads the start of a row, not its end.

## Gotchas

- Look for near misses, not for values. Two edges 4px apart are a mistake, 40px apart a layout.
- `checkVisibility()` is false for `display: contents`, and Tailwind writes a clear shadow for none. Both hid whole toolbars.
- What fills its cell is centred in it too. Only something narrower than three quarters of its cell counts as centred.
- The hit area of a lone icon is not seen, so the icon keeps the edge, not the 44px around it.
- Icons that load from the network move the row when they arrive. Stub them, or wait, before measuring.

- A clean report is only worth what it measured. An independent reviewer found that a wrong `--scope` or a 404 passed, that open
  dialogs were skipped and that buttons with words were never looked at. The first fails now; the others are measured.
- `docs-visual` failed once on the toaster page with a cut figure: loading a page can use most of a test's 15 seconds on a
  busy runner, so the toast was still sliding in. The clock for settling starts once the figures are there. CPU throttling
  (`Emulation.setCPUThrottlingRate`) reproduces it.
- `visual.yml` rewrites only a shot that fails its threshold. A small shift passes and leaves the old picture: remove the shot first.
- CI's fonts set text a little wider than a sandbox's. A finding near the 12px limit of `edge` can show in one and not in the other.
- The command opens a URL and cannot click. For an open menu or window, call `measureOptical` in a Playwright script.

## Open

- OS63 runs the check in its CI (atom63/os63#51), on every surface in seven looks. Six findings wait there for this system: on a
  phone Retro and Terminal fill the plates of a window's toolbar, which stand 4px apart.
- OS63 leaves out the names under its Quick Settings tiles until a beta has the fix for centred names; then its `ignore` goes.
