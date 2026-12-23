# Thread 2026-12-23: the appearance panel's selected state

A project thread, not a lead run. YZ asked to improve the personalization panel ("我想优化一下我们的personalization
panel") and named what was wrong: "我不太喜欢这个active/selected 用white/black border/ring的visual ui处理，不polish".

## Outcome

- VisualChoiceControl and SwatchTokenControl show the choice as SegmentedControl does: a recessed tray and a raised
  plate that slides behind it, in each theme's own segment material. One selection language in the whole panel.
- Rendered and not taken: an accent tint on the chosen card. Every section would carry the accent, against the rule of
  one or two cues per view.
- AppearanceMenu has a story, so its flyout is under the craft, axe and visual checks.

## Gotchas worth keeping

- Terminal's `--a63-action-neutral` is close to its panel, so an edge or a ring in it cannot be seen there. Do not mark
  a selection with it.
- `check:pane` stops at the first failing group. In a cloud container the CLI test "fails, naming what to install, when
  a scanner is missing" fails because a global ESLint is on the machine; run the later groups one by one.

## Open

- In Modern dark the plate sits close to its track, as SegmentedControl's does. A lighter plate is a change to
  `--a63-segment-selected-background`, for every segmented control.
