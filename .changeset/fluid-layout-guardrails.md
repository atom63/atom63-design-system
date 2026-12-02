---
'@atom63/eslint-plugin': minor
'@atom63/mdx': minor
'@atom63/ui-react': patch
'@atom63/cli': patch
'@atom63/create': patch
---

Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.

- `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
- `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
- `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them.
- `@atom63/cli`: new agent rule `fluid-layout`.
- `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.
