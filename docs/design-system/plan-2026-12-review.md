# Plan after the 2026-12-14 holistic review

The review read `main` at f22e611 (after #798) against shadcn/ui and Base UI 1.6, Material 3, Apple HIG,
Vercel Geist, Vercel AI Elements, and the agent-harness peers (Astryx, Polaris, Atlassian). YZ's answers and
the order are in [`DECISIONS.md`](./DECISIONS.md) (2026-12-14). Every item is fixed in the system: no new
baseline entry, no exception in a check, and before/after shots for every visible change.

## Findings that drive it

- `packages/design` holds 49 of the 90 `ui-react` components. Without a spec: Checkbox, Popover, Tooltip, Menu,
  ContextMenu, HoverCard, PreviewCard, Sheet, Drawer, Sidebar, Table, Separator, Frame and 28 more. Token sources
  still live in `@atom63/styles`, component axes in `ui-foundation/contracts/components/*.json`.
- `audits/craft-baseline.json` holds 348 findings in the system's own stylesheets: 197 literal mix weights (47
  distinct values), 73 raw lengths, 22 raw motion values, 15 physical properties, 13 grids with no base template,
  5 mode branches, and a few more.
- `audits/runtime-craft-baseline.json`: 151 `one-boundary`, 19 `nested-outline`, 95 `horizontal-overflow`. Most
  overflow entries come from stories with a fixed width (Table's stories set `width: 480`; Table itself
  already scrolls inside its own container); a few (SegmentedControl, ToggleGroup, Select) need checking in
  the component. Menu's `nested-outline` comes from its preview story's frame.
  Aqua and Terminal cards still count two edges because their fill is not a declared material.
- `@atom63/agent` message parts are text only.
- The docs site has 13 component pages; contracts carry intent but no usage guidance.
- CI's critical path is `verify` at about 14 minutes (styles browser tests 272s, starter 156s).

## Order

1. **Phase A, the real problems in the baselines.**
   A1/A2 every `horizontal-overflow` entry is fixed in the component or the story, to zero (stories take
   the width a product gives them instead of a fixed one).
   A3 story frames stop wrapping popups in bordered cells. A4 a theme's surface material is declared in the
   source and read by `one-boundary`. A5 atom63-rust re-syncs the cells #792 changed.
   A0 touch sizing (decision of 2026-12-14): input stops changing visual size. `pointer: coarse` and
   `data-a63-input="touch"` set only the hit targets (`--a63-control-min-target*`, a new
   `--a63-row-min-target`); the visual floors (`--a63-control-min-size`, `--a63-row-min-size`) follow the
   design language and form factor (web 24 and the row's own height, iOS and phone 32 and 44). Every recipe
   that floors a painted box with a target moves the target to a hit area; rows reach theirs across the gap
   between rows. Supersedes #801.
2. **B1, the purpose-named mix scale.** Classify the 47 weights by role, propose the scale with a matrix of
   shots in every theme and mode, then make the recipe schema reject literal weights.
3. **Three tracks in parallel.**
   - The rest of the source: overlays and floating surfaces first, then every remaining component, contracts
     folded into `component.json`, token sources moved under `packages/design`, and the remaining literals.
     Accepted when a fifth theme needs only its own folder, and when the source is the single,
     platform-agnostic source of the design point of view (decision of 2026-12-14):
     1. all 90 components have a spec in `packages/design`;
     2. token and contract sources live there, so no component has a second source in `@atom63/styles` or
        `@atom63/ui-foundation` (both stay generated packages with the same public API);
     3. atom63-rust reads the published `@atom63/design` instead of copying cells from a sibling checkout;
     4. the Figma projection draws every component, and a comment there reaches the source as an issue or
        pull request (`scripts/feedback.mjs`) and the sheets regenerate after it lands.
   - Designer docs: one page per component generated from its spec (why, when and when not, anatomy, the
     states drawn from its golden cells, one crafted demo).
   - AI patterns: runtime parts (reasoning, tool calls with approval, sources, files, data), then blocks and
     templates shown restyled in two themes.
4. **The 1.0 bar** in the readiness bar, then the first stable release; Combobox, DatePicker, Meter, Toolbar
   and CheckboxGroup.
5. **Engineering, throughout.** Shard the styles browser tests and path-filter the starter check (target: a
   critical path under 8 minutes), a merge queue that regenerates, weekly batched releases, the generated part
   of `@atom63/design` on npm for atom63-rust, and one report of every baseline's total.
