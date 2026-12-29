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

- os63 takes the beta in its own pull request (atom63/os63 #40).
- slides (15 boxes, 7 already with `scrollbar-reveal`) and resume (2) still scroll natively; neither has the beta yet.
- atom63-learn is paused and was not scanned.
- Real Windows, Safari and Firefox were not checked in any app.

## The apps (styles beta.58, ui-react beta.75)

| Repository | Pull request | What scrolled natively |
| --- | --- | --- |
| atom63-vite | #755 | The tag list on Resources, the chat's code blocks and slot frames, two review stories |
| atom63-creative | #505 | The board's review page and its prompt |
| harness | #172 | Nothing |
| axis (atom63/tools until 2026-12-28, now archived) | #10 | The phone editor's layers and sheet |

- **`modal={false}` draws no scrim since ui-react beta.73.** atom63.io's project and resume window lost its blurred page
  with no type error or failing test; before and after screenshots showed it. To keep one, put `DialogOverlay` in a
  `DialogPortal` of its own before `DialogContent`.
- **Do not paint a `ScrollArea`** (background, border, radius): `no-component-override` reports it. Paint a box around it,
  without `overflow-hidden`, which cuts the viewport's focus ring.
- **A phone's `1rem` is 16px again**, so an app's own rem sizes there shrink by 6%.
- **pnpm 12 holds back a version younger than a day** and writes a `pnpm-workspace.yaml`. Where CI runs pnpm 10, take a
  fresh beta with that version (`corepack pnpm@10 …`).
