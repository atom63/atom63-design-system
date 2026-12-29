# No more native scrollbars with a grey track (2026-12-29)

YZ, on a Quick Look screenshot of OS63: 「scrollbar needs to use scrollarea apparoch to avoid track」, and then
「这个scrollbar的问题也是常出现的，要怎么避免，各个项目里总会出现一次」.

## Outcome

- **The cause was here.** `@atom63/styles` gave every element `scrollbar-color: … var(--a63-border-subtle)`, a grey track, so
  each box that scrolled without `ScrollArea` drew one in every app. Most Macs and every headless screenshot hide
  scrollbars, so nobody saw it while building.
- **Fallback**: a native bar now draws the ScrollArea's thumb and the theme's own bar (Retro, Aqua), with no track and no
  arrows. Not seen on a real Windows machine yet: Chromium on Linux draws the same kind of bar.
- **Lint**: `native-scroll` (an error in `recommended`, also for stylesheets) flags `overflow-auto` in a screen. The
  components may scroll their own box; the templates, the starters and the docs site may not.
- **Tests**: the visual captures and the React browser tests show scrollbars. 21 of 1,329 stories changed, all by a bar.

## Gotchas

- `scrollbar-color` keeps a Mac's overlay bars but leaves Chromium's arrows on Windows; `::-webkit-scrollbar` has no
  arrows but takes the overlay bars away. CSS cannot tell the two systems apart, so the providers measure it and stamp
  `data-a63-scrollbars` on `<html>`.
- A `scrollbar-color` or `scrollbar-width` on an element switches its `::-webkit-scrollbar` off.
- An agent rule is numbered by its place, and other repositories cite the numbers: add a new one at the end.

## Open

- The apps get the fallback and the rule with the next beta. A scan on 2026-12-29 found, outside stories, about 12 boxes in
  atom63-vite (most in dialkit), 4 in os63 (the agent chat and the Dock), 15 in slides (7 already have
  `scrollbar-reveal`) and 2 in resume. atom63/tools holds its own `own-scroll` check, which `native-scroll` can replace.
  atom63-learn is paused and was not scanned.
