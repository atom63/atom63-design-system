# Thread 2026-12-23: grouping, and settings in a panel

A project thread, not a lead run. YZ compared a Debug panel made on another machine (Claude Code, basic shadcn) with
ours in atom63/atom63-vite#678 and asked whether the craft harness has a problem ("不知道我们的craft visual harness是不是有问题，怎么同样的需求prompt结果差这么多").

## Outcome

- Cause: the composition, not the system's look. The same two layouts drawn on both systems came out weak and clear
  in the same way.
- `settings-section` lays out by its own width, centres its switches, and has a `compact` form and a `labelAside`
  for a panel, with `Panel` and `NarrowColumn` stories.
- The craft rubric has a Grouping criterion, the eighth (totals now run to 24; older reports to 21).
- Nested corners: YZ found the group cards on the redone Debug page too round ("这几个grouping的radius也很不对吧，太大了").
  Card drew 22px everywhere, while Dialog is 18px, a FramePanel 14px and Popover 10px. Card now steps down inside them,
  takes `nested` in a panel an app draws, and the runtime craft check `nested-radius` holds every story to it.
- atom63-vite gets `@atom63/cli` and a rule to start UI from `atom63 build`.

## Gotchas worth keeping

- The work on #678 never asked the design system: atom63-vite had neither the CLI nor the rule, and `atom63 build`
  would have listed `settings-section`.
- `atom63 check` passes #678's files. Nothing automated sees grouping; only a person or a judge looking at a
  screenshot does.
- `settings-section` split into two columns at the `lg` viewport, so it broke in a 384px panel on a wide screen.
- The `Panel` story shipped in #958 with 22px cards in a 14px panel, and nobody saw it: a screenshot reviewed for one
  fault hides the next. `nested-radius` would have failed it.
- `one-boundary` and `nested-outline` only see surfaces, so a panel drawn as a bordered `div` escapes them.
  `nested-radius` compares with any element that draws a rounded box.

## Open

- An image-only reviewer that scores UI shots with the rubric before YZ sees them. Lead runs have one, project
  threads do not. It belongs to the workflow kit, not this repository, and YZ has not decided on it.
- Other blocks still switch by viewport: `page-header`, `filter-bar` and `data-table-section`.
- Whether the model or the prompt also played a part was not tested.
