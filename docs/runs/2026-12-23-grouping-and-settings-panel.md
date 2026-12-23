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
- Theme text (#963): Terminal's primary text had less contrast than its secondary text on every brand, in both modes. The
  two are now in order, and `contrast.browser.test.ts` holds primary, secondary and tertiary to it in every theme.
- Font axis: OS63's Retro uses the `pixel` font, and its help text was almost invisible. `pixel` now raises the weights
  (800, then 900), the text roles read the weight tokens, and controls and `UIProvider` follow the axis.
- The font axis missed about 70 weights written as numbers in recipes (section titles, option labels, values, dialog
  titles, table headers, prose headings, the widget type ramp), so they stayed at 500 or 600 in `pixel`. All read
  `--font-weight-*` now, and `check:single-source` fails on a new one (`weight-literal`).
- The rubric's grouping criterion asked for a color key in a row of its own, and `settings-section`'s Panel example drew
  one. YZ rejected that on the Debug page: the key is small text stacked under the name, inside the row. The rubric and
  the example say so now, and `SettingsSwitchRow` takes a `legend`.
- atom63-vite gets `@atom63/cli` and a rule to start UI from `atom63 build`.

## YZ's decisions

- On a color key set off by a divider: "这个颜色label的grouping不应该多一个divider分开？应该作为small text label和上面 stack？"

## Gotchas worth keeping

- The work on #678 never asked the design system: atom63-vite had neither the CLI nor the rule, and `atom63 build`
  would have listed `settings-section`.
- `atom63 check` passes #678's files. Nothing automated sees grouping; only a person or a judge looking at a
  screenshot does.
- `settings-section` split into two columns at the `lg` viewport, so it broke in a 384px panel on a wide screen.
- The `Panel` story shipped in #958 with 22px cards in a 14px panel, and nobody saw it: a screenshot reviewed for one
  fault hides the next. `nested-radius` would have failed it.
- A contrast ratio says nothing about stroke width: Doto at 400 passed every contrast test and could not be read.
- Look at a token change in an app's own screen, not only in the story it was made for: the settings story had no
  literal weight, so the Preferences panel kept the fault for a release.
- Doto's 800, 850 and 900 look nearly the same at 13px. In `pixel`, ink and size set the hierarchy, not weight.
- A new value on `[data-a63-font]` must be recomputed in nested scopes. `scope.property.browser.test.ts` found three
  cases a hand check missed (a nested theme, a nested font, a font inside iOS).
- `one-boundary` and `nested-outline` only see surfaces, so a panel drawn as a bordered `div` escapes them.
  `nested-radius` compares with any element that draws a rounded box.

## Open

- An image-only reviewer that scores UI shots with the rubric before YZ sees them. Lead runs have one, project
  threads do not. It belongs to the workflow kit, not this repository, and YZ has not decided on it.
- OS63 sets its body font without `UIProvider`. After the next beta it needs `font-weight: var(--font-weight-normal)` on
  its body, or text with no weight of its own stays thin in Retro.
- Other blocks still switch by viewport: `page-header`, `filter-bar` and `data-table-section`.
- Whether the model or the prompt also played a part was not tested.
