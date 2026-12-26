# Thread 2026-12-25: the Figma review file, refreshed after the theme redraws

YZ asked whether to refresh the review file before drawing in it ("figma 是否要先更新一下"). The steps are in
`apps/figma-plugin/README.md`; the first refresh is recorded in
[2026-12-22-figma-review-refresh.md](2026-12-22-figma-review-refresh.md).

## Outcome

- The file is redrawn from `main` at 60ca3a0b: token variables, golden cells, specs, Rendered boards and the index, with
  the new Loading Region page. No hand edits, comments or Handoff drawings were in the file before the redraw.
- The boards follow the theme's own corners: `drawBoard` sets the `radius` collection to its `theme` mode. Without it,
  Retro and Terminal (square by default since #1000) lost the radius binding on every rounded layer.

## Gotchas worth keeping

- A mode added to a collection goes last in a file synced before it, so it is not the collection's default there. The
  tests' fake file starts empty and hid this; it now holds `theme` last, as the real file does.
- The sync never deletes a variable. The 16 the source no longer has (`a63/action/primary*` in `brand`, now in
  `semantics`, and look steps) stay, with their scopes cleared so no picker offers them, because the "Learn · Page
  patterns" page still uses `a63/action/primary` and its foreground.
- A redraw is slower than a first draw, because the old boards are removed too.

## Open

- The editable boards draw no shadows (the cells mark them unevaluable), so Retro's bevels are missing there: a default
  Retro button reads as plain text. The Rendered boards show them. Drawing the inset edges as Figma effects would fix it.
- Most components still use the generic parts drawer, as in the first refresh.
