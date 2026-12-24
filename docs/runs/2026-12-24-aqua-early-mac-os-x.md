# Thread 2026-12-23/24: axes over themes, and Aqua as early Mac OS X

A project thread. YZ asked how the token architecture should be rebuilt. The answer kept the single source, the
semantic colors and the recipes, and reworked the theme layer: the user's axis choice wins over a theme, and a theme
may choose shape and spacing but not structure. Aqua was the pilot.

## Outcome

- #977: every personalization axis works in every theme; Font has a `theme` value, the default.
- #978, #980, #981, #982: Aqua's Button, Badge, segmented controls, Card and form controls.
- #984: Aqua's menus, Dialogs, Tooltips and floating controls, and the pulse of a Dialog's main button.
- Aqua's face: Lucida Grande, then Go (`@atom63/styles/fonts/go`), in the pull request that adds this record.

## YZ's decisions

- "都可以", to: an axis may override a theme's signature; Aqua follows Mac OS X 10.0 to 10.1.
- "其实就保留之前的那个高光效果就好，之前的边缘圆角是差不多对的": Aqua's Button keeps the DS highlight.
- Font card: "Mac 用 Lucida Grande，其他用 Go".
- "下个版本等aqua都做完了发": the next beta waits for all of Aqua.

## Gotchas worth keeping

- Recipes read optional hooks, `var(--a63-hook, <current value>)`, that only one theme sets, so a theme changes alone.
  A new hook name must match a lever in `packages/design/policies/theme-levers.json`.
- A theme must not set a token that another axis's scope also sets (density): a nested scope would lose it. Add an
  additive hook instead, as `--a63-menu-item-edge-inset` does.
- Read every changed baseline, not only the theme you meant to change. In #984 they showed two real bugs: Command's
  footer shortcut had lost its type in every theme, and Aqua's round arrows had turned square.
- Scoping a recipe part to an ancestor drops it everywhere else. For a state on an ancestor, keep the part standalone
  and give the state a selector for that part, as `command.binding.json` does.
- Measure an original from a native-size screenshot. A scaled one softened the edge of the gel highlight.

## Open

- No original source was found for the pressed state or the focus halo, so they stay as they were.
- The Tooltip yellow comes from a value on Apple's cocoa-dev list (2005), not from a screenshot.
- Apps that take the next beta set `font: 'theme'` as their default and import `@atom63/styles/fonts/go`.
