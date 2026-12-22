# Thread 2026-12-16 to 2026-12-22: single-source burn-down

A project thread, not a lead run. YZ asked whether the design point of view was single source (it was not: about
half the component looks were hand-written CSS or TSX utilities), chose "现在上 gate，手写样式只减不增" (a shrink-only
gate, 2026-12-16), then asked to burn the baseline down in batches, merging on green ("CI 绿了没有什么问题的话就可以直接
merge"), migrating everything ("都补") and covering every component of every package, not only the baseline entries
("要注意其他那些包的整个的 coverage 不能只做个别"). Reversible design choices were made by recommendation ("你帮忙推荐")
and reported with before/after screenshots.

## Outcome

`pnpm check:single-source` passes with an empty baseline (`docs/design-system/audits/single-source-baseline.json`
is `{}`): every component look in ui-react, mdx, widgets and inform is drawn from a recipe in `packages/design`.

| Phase | Pull requests |
| --- | --- |
| The gate (token definitions, hand-written stylesheets, motion literals), motion and OS tokens into the source, the shadcn bridge generated | #855, #856, #858, #861, #867, #868 |
| ui-react stylesheets into recipes (no breakpoints), composed specs with their own recipe | #862, #864, #865, #866, #873, #877, #880 to #885 |
| Effect literals (`--a63-scrim-backdrop`, `--a63-glass-backdrop`), viewport breakpoints in recipes (`when.viewport`) and the sheets that needed them | #886, #891, #896, #898, #899, #900 |
| AND states (Marquee, TextTicker), the pipeline opened to inform, widgets and mdx | #904 to #912 |
| Gate rules `utility-look` and `inline-look`, container queries in recipes (`when.container`), every mdx block and the prose | #910, #913 to #925, #929, #934, #935 |
| ui-react layout, media and theme looks | #936, #940, #941, #943, #944, #945, #946 |

Fixes the migrations surfaced (each with screenshots in the thread): Drawer header alignment at 768px and up, Sheet
inset footer corners on a phone, Sidebar outline rows hiding current/open/pressed, Marquee still scrolling under
reduced motion, ResourceList favicon fallback, MDX narrow and docs variants, lightboxes and video dialogs under modal
layers (`z-50` → `--z-layer-overlay`), AppearanceMenu's `columns` prop that did nothing.

## Gotchas worth keeping

- State precedence is the key order of `states` (earliest highest) and its rules must come later in the recipe, or
  `check:completeness` fails.
- A binding part written `" .x"` raises its rules to two classes, which beat a consumer's same-layer override; use
  `{ "at": ".x" }` standalone parts where callers restyle a part. Generated sheets must be imported
  `layer(components)` (`recipe-layers.test.ts`).
- Every `--a63-*` a recipe or native sheet reads without a fallback must be in
  `packages/design/compat/a63-from-shadcn.json`; a runtime-set variable needs a fallback instead.
- Recipe expressions reject `display`, `repeat()`, literal mix percentages and `inherit`: layout goes in
  `*.native.css`, mixes in `--a63-mix-*` tokens.
- Cells: Chromium can't emulate `(hover: …)`, so cells rewrite those media rules in the CSSOM; children of a real
  `<video>` have no computed style; viewport cells are `state@sm`.
- A new contract needs `generate:contracts`, the ui-foundation index exports, `cli generate:index` after it, and the
  API reports (build ui-foundation and ui-react, then `scripts/design-system/api-report.mjs`); a new component sheet
  needs a `./recipes/<name>.css` export.
- Never push while `visual.yml` records baselines on the branch. A token or colour change re-records baselines even
  when `visual` passes.
- Storybook scaffolding shared by stories (`story-*.tsx`) is classed with stories by the gate.

## Open

- The gate checks looks, not layout: flex and grid utilities stay in TSX by design.
- `packages/templates` is exempt from `utility-look` and `inline-look` (it composes, like an app).
- atom63-vite draws the PageIndexHero serif through `font-secondary`, which the SectionHeader hook drops: set
  `--a63-font-display` there when it bumps.
