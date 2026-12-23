# Thread 2026-12-23: atom63-vite's light and dark branches, and the paper tokens

A project thread, not a lead run. It reviewed the 32 `mode-branch` findings left in atom63-vite.

## Outcome

- 23 findings move to existing tokens or components in atom63/atom63-vite#682. Two were bugs: the compare handle
  vanished on a bright picture in dark, and `bg-input` painted a dark block behind a coverless article in light.
- `--a63-paper` and `--a63-paper-foreground` (#665) ship from this repository, for the seven sticky note findings.
- Two Storybook findings stay: they choose between a light and a dark wallpaper image, not a colour.
- The weather face now needs a `data-weather-tone`. An error or empty weather tile had its white text without the
  gradient behind it, unreadable in light.

These choices are the thread's recommendations. YZ was shown mock-ups and has not commented on them.

## Gotchas worth keeping

- A control over a picture takes the `on-media` tokens. Theme colours flip with the mode; the picture does not.
- The CLI test "fails, naming what to install, when a scanner is missing" fails in a cloud container, because a
  global `eslint` is on the `PATH` there.
- `mode-branch` reads scripts only. The OS63 wallpaper tint branches on the mode in CSS and no check sees it.

## Open

- The paper tokens (#965) and the weather face missed styles beta.44; both ship in the beta after it.
- After the beta with the paper tokens reaches atom63-vite: move the sticky note to one pale yellow paper in both
  modes, mixed from `--a63-paper` and `--a63-paper-foreground`.
- atom63/resume (`text-[black]`) and atom63/slides (`print:bg-[white]`) can use the same tokens.
