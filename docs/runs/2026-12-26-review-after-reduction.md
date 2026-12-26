# 2026-12-26: review of the whole system after the reduction

YZ, 2026-12-26: 「精简完的再全局reviww一下」 (after #1038 to #1042, see [the reduction](2026-12-26-reduce-before-1-0.md)).

## Outcome

- **#1044**: `cn` knows the system's own utilities. A plain `tailwind-merge` read `text-footnote` as a colour and
  dropped `text-muted-foreground` beside it; atom63-vite, creative and learn each lost colours that way. The names are
  checked against the stylesheets in `cn.test.ts`. Also `bottomStickOnMobile` became `mobilePlacement` on AlertDialog,
  and dead code, an unused dependency and stale docs went.
- **The pull request with this record**: one name per part, NavigationMenu's chevron and ImageCompare's layers (below).
- **atom63-vite #706**: `ButtonGroup`'s size type and the kept part names. Live.

## One name per part

Eleven parts were exported under two names. The shadcn names stay: `*Content`, `*Overlay`, `TabsTrigger`, `TabsContent`
and `RadioGroupItem`. Gone are `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup`, `TooltipPopup`,
`DialogBackdrop`, `AlertDialogBackdrop`, `SheetBackdrop`, `TabsTab`, `TabsPanel` and `Radio`. Classes and `data-slot` values did
not change. An agent chose this set by recommendation; YZ has not ruled on it, and it can be reversed before 1.0.

Before they take the next beta, these still need the kept names: atom63/tools (`Hint.tsx`, `ToolNavigator.tsx`,
`fields.tsx`, `RenameDialog.tsx`, `PhoneEditor.tsx`) and atom63-creative (`tools/board-web/src/workbench/production.tsx`).

## What the rendering showed

- NavigationMenu's chevron had no size, so it was drawn at the icon library's 24px. `docs-visual` now fails for an icon
  whose width follows its attribute, which is one no stylesheet sizes.
- ImageCompare's labels (z-index 40) drew over a page's sticky bar. `docs-visual` now fails for a part above the sticky
  layer (20) whose component does not isolate it.

## Gotchas

- `extendTailwindMerge` brings a config merger into every import (about 0.2 kB) and took Button over its budget;
  `createTailwindMerge(getDefaultConfig, …)` does the same without it.
- `pnpm api:report` reads each package's `dist`. After switching branches, rebuild before believing its diff.

## Open

- `ArtPlate`, `LayeredScene` and `Spot` have no app using them. YZ decides before 1.0.
- `ComboboxPopup` and `AutocompletePopup` have one name each, but it is not `*Content`.
- AlertDialog and Dialog titles have a line height of 1, so a title of two lines is tight.
