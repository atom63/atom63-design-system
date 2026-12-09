# Run 2026-12-09 ds-tailwind-lock

Roadmap N6 as decided on 2026-12-08 ("都按推荐来", option A): lock the public Tailwind theme to semantic colour
roles, with an explicit opt-in entry as the escape hatch. One pane, two rounds. Started after nested-scopes (#657)
and the beta release (#654), since both change `packages/styles`.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `tailwind-lock` | semantic-only Tailwind theme, `@atom63/styles/tailwind/open` | #659 | merged by YZ ("合并") |

- `@atom63/styles/tailwind` exposes 133 semantic colour entries and resets Tailwind's colour namespace: no
  `<hue>-<stop>`, `white`, `black`, `brand-<hue>-<stop>`, surface or status ramps, or alpha steps as utilities.
- The default entry no longer loads `palette.css`; the category and weather tokens carry its values inline (from
  `palette.tokens.json`, guarded by `check:dtcg`), so every `--a63-*` token renders as before (368/368 declarations
  equal main; visual suites unchanged, no baseline re-recorded).
- `@atom63/styles/tailwind/open` replaces the locked entry for prototypes: the full palette, every Tailwind 4.3
  default colour (mauve, olive, mist, taupe added) and the primitive ramps. Importing the locked entry after it
  drops them again (documented, pinned by a test).
- Lint keeps its same-value fix from `--color-<hue>-500` to `--a63-category-*` (manifest aliases on inlined values).
- Other Tailwind namespaces (numeric spacing, bare `shadow` / `blur`, easings, containers, weight, tracking,
  leading) stay as they are.

## Decisions

- "A吧": only colours are locked; numeric spacing is a later lint warning, not a removal.
- "合并，vite 用正经做法开 run": #659 merged; atom63-vite moves its ~12 files to semantic roles in its own run
  (`atom63-vite/.runs/2026-12-09-ds-tailwind-lock`) before the next DS beta, instead of importing the open entry.

## What review caught

Two fresh Claude subagent reviews (179k and 99k tokens). Review 1 found no render change but: the lint rule data
lost its 21 `--color-<hue>-500` → `--a63-category-*` same-value fixes, because inlined literals dropped their alias
(reproduced by the lead); the open entry missed Tailwind 4.3's four new hues; the import order trap; and that
palette overrides no longer reach category and weather tokens. The re-review confirmed all fixed, with mutations
that fail the new tests.

## What broke

- Consumers using a removed class lose that colour silently on upgrade (no build error). atom63-vite is being
  migrated first; hold the next DS beta until that run lands.
