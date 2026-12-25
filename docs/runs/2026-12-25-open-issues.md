# Clearing the open issues (2026-12-25)

YZ asked for more agents working in parallel ("多开几个subahent迭代"). This track checked all 21 open issues against
`main` and fixed what was left. Three agents worked in worktrees of their own, one branch each; a fourth, which had
written none of it, reviewed the merged diff.

## Outcome

| Issue | Result |
| --- | --- |
| #960 | `ToolbarLink`: a real link that takes part in the toolbar's arrow keys |
| #818 | `@atom63/ui-react/theme/appearance-menu`: the appearance panel loads on demand (test app entry 113 to 74 kB gzip) |
| #817, #480 | Shiki loads only the grammars a page uses, and nothing for pre-highlighted code |
| #480 | Sidebar is a named region; the page contents is one landmark, not two |
| #498 | `compileMdx`, `useMdxRuntime` and `MdxLivePreview` take `format`, `gfm`, plugins and `allowCode` |
| #499 | Markdown tables wrap on a phone; a task list shows its checkbox and no bullet |
| #533 | `LoadingRegion` (preview): a placeholder waits 300 ms, then stays at least 500 ms |
| #600 | MediaTile `caption="hidden"`, a picture-only tile that keeps its name |
| #619 | A MediaLightbox with `actions` keeps the picture clear of the dock and the controls on screen |
| #648 | PageTitle publishes `--a63-page-title-bar-size` for a row that sticks under it |
| #753 | Public `--a63-status-neutral` and `--a63-status-neutral-strong`, at least 3:1 in every theme |
| #754 | Public `--a63-media-muted-opacity` and the `media-muted` utility, for media only |
| #664 | Rule: another company's mark keeps its colours in its own `.svg` file, never in a class or stylesheet |
| #539 | Named the last OS layer consumers borrowed from the foundation: `--z-layer-window-chrome` |
| #419, #523, #538, #541, #542, #545, #604 | Already fixed, or gone with `ui-ios`; closed with the evidence |

## Gotchas worth keeping

- React blocks `javascript:` only under its own spelling of a prop. `SRC`, `formaction` and an SVG `values` reach the
  DOM, and `<My-el>` compiles to an HTML element. A client-only test cannot see the handlers the server renderer writes.
- The lightbox renders outside `.a63-UIProvider`, where `reset.css` does not reach: anything there that pads a sized box
  sets its own `box-sizing`.
- After merging branches that each regenerated, run the generators in this order: tokens, design, contracts,
  utilities, lint data, build, API reports, agent index, registry, package surface.

## Open

- The loading times (300 and 500 ms) and the brand-mark rule are the agents' choices, not YZ's.
- In Aqua dark a secondary Badge on a card is faint (1.05:1). Its fill is the shared control well.
- The `sidebar-nav-tree` "Themes" story overflows by 2px at 320px; it did before this work.
- `Prose` drops the indent of nested task lists.
- atom63-rust re-syncs the MediaTile, MediaLightbox and MDX prose cells.
- atom63-vite moves its window chrome from `--z-layer-header` to `--z-layer-window-chrome` after the next beta.
