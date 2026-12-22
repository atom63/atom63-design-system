# Thread 2026-12-22: the Figma review file, refreshed for hand review

A project thread, not a lead run. After the single-source burn-down YZ asked to refresh the Figma projection, review it
by hand, draw the changes in Figma and hand them back ("建议更新一下figma的ds文件映射，然后我人工看看需要调整什么，在figma画了再交付给你").

## Outcome

- The review file ([Atom63 DS, Review projection](https://www.figma.com/design/4OnubpWN7kehsrUKETEc9R)) covers every
  component with golden cells, not only the ones with a drawer of their own.
- `apps/figma-plugin` gained a Rendered board per component (the Storybook visual baselines), an index and a guide, a
  `Handoff` page, and marks that find what a person changed: a redraw moves an edited board to `Handoff` and never
  deletes it.
- The scripts reach Figma as pictures (`pnpm --filter @atom63/figma-plugin build:review`), so a refresh copies nothing
  by hand. The steps are in `apps/figma-plugin/README.md`.

## How a change comes back

YZ copies a tile or a board to `Handoff` (or edits it in place, or comments), then says it is ready. `edits.js` lists
the changed tiles; the change is made in `packages/design` and the file is redrawn from `main`. Nothing is imported
from Figma (ADR 0010).

## Gotchas worth keeping

- `use_figma` is cut off after 60 seconds while the work goes on, and calls to one file queue behind each other: save
  progress after each sheet and run one lane. A call that runs on for minutes is rolled back whole, so a script holds at
  most `SHEET_LAYERS` layers.
- `getImageByHash` returns null until the page that holds the image is loaded.
- A mixed value (`figma.mixed`) is a symbol: turning it into a number throws.
- `figma.com` and `mcp.figma.com` must be in the environment's allowed hosts for `upload_assets`.
- Cell bindings read the recipe through `packages/design/lib/recipe.mjs`; a second copy of its rule matching had
  drifted and ignored `when.viewport` and `when.container`.

## Open

- Most components are drawn from the generic parts drawer: labelled parts with their real values, not the assembled
  layout. The Rendered board is the picture to review; 13 components have no visual baseline and so no Rendered board.
