# Thread 2026-12-23: controls on a muted ground (#878)

A project thread, not a lead run. atom63-learn's `check:contrast` failed on 12 controls painted with the same fill as
the block under them. Three were learn's own (atom63-learn #80). The other nine were this system's: control tracks and
quiet fills used `--a63-surface-muted`, which is also the fill of a muted container. YZ decided on 2026-12-16 to fix
those here and not work around them in learn ("等 DS 修").

## Outcome

- Control fills read `--a63-control-well-background`, the muted surface by default, so nothing changes on its own.
- `data-a63-ground="muted"` on a container moves the fills inside it one step deeper. `data-a63-ground="base"` on a
  page or panel surface nested in it moves them back. The container's own fill does not change.
- The attribute, rather than a new default, was the coordinator's and the thread's choice. YZ approved merging #954
  on 2026-12-23, asked about its new public API ("可以merge").
- With these packages packed into a copy of learn, `check:contrast` finds nothing on 362 pages in light and dark.

## Gotchas worth keeping

- A theme that repeats a recipe's default freezes it at the theme root, above the ground scope. Modern and aqua did
  that for `--a63-segment-background` and `--a63-segment-track-background`, so those lines are gone.
- The contrast walk reads any `--a63-surface-*` name as a surface to put text on, and the manifest types a name as a
  colour only by its ending. `--a63-control-well-background` satisfies both.
- A page or panel surface inside a muted block needs `data-a63-ground="base"`, or a dark control's deeper fill lands on
  the panel's own.

## Open

- After a release: bump learn, put `muted` on `.learn-demo-frame` and `.vocab-stage`, and `base` on `.vocab-chat` and
  the accent-budget card.
- Input, Kbd, Avatar and similar fills still use `--a63-surface-muted`. learn's check did not flag them.
