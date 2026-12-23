# 2026-12-23: Modern takes shadcn's look as its visual baseline

## Outcome

- The Modern theme matches shadcn/ui's default: the `base-nova` style, `neutral` base color and Geist that
  `shadcn init -d` installs (checkout `b37b8de`). Real shadcn components and ours were rendered from one page and
  compared in light and dark.
- The greys come from the surface ramp, so the surface palettes (sand, sage and the others) still work; gray lands on
  shadcn's values.
- Structure changed for every theme (14px controls, padding, 16px titles, the Card footer band, the switch size, an accordion
  without a fill). Aqua, Retro and Terminal keep their materials.
- New role `--a63-action-destructive`; new `CardFooter` axis `variant` (`default` band, `bare`).
- Two old scope bugs are fixed in the CSS generator: at-rule theme rules no longer count as one mode of a pair, and a
  theme nested in itself through another theme resolves again. The scope counterexample baseline is now empty.

## YZ's decisions

- "另外我希望我门的modern，去match shadcn呈现的样式作为visual 的baseline"

- "match shadcn，不用管wcag" (answering whether Modern's field borders should stay light like shadcn's or go back to a
  3:1 edge). Read as: wherever Modern had left shadcn for a contrast floor, it goes back to shadcn. That covers the
  light field borders, unchecked boxes and off switches (about 1.26:1), the one muted grey for secondary text and
  placeholders, the danger red and its tint, the half-strength focus halo, the soft pressed Toggle, disabled buttons
  that fade in their own colours, and menu rows marked by their fill alone.

## How the contrast checks follow

- `contrast-invariants.browser.test.ts` gives those roles a lower floor in Modern only (`SHADCN_ROLE`): text 2.8:1,
  graphics 1.5:1, no secondary/tertiary step. Aqua, Retro and Terminal keep WCAG's floors, and so does every other role
  in Modern.
- axe holds text at 3:1 in Storybook and on the docs site, which render in Modern
  (`scripts/design-system/lib/axe-contrast.json`).
- `prefers-contrast: more` brings back the 3:1 edges, the solid focus ring and the menu ring. Forced colors always draw
  the menu ring.

## Kept different from shadcn on purpose

- The brand accent on switches, checkboxes, links and the focus ring. YZ has not been asked to drop it; it was not
  kept for contrast.
- Disabled fields fade to 0.56, the system's one disabled step, where shadcn uses 0.5.
- Small controls set 13px, the scale's step, where shadcn writes 12.8px.

## Gotchas worth keeping

- A theme token set in one mode only leaks into the other mode's nested scopes: set it in both.
- Recipes must not mix the `padding` shorthand with longhands; the golden cells compare longhands.
- A recipe that must swap a colour in some themes only can mix it by a theme weight (`--a63-action-disabled-swap`,
  100% or 0%). A theme token cannot refer to the button's own colour, and an unset one breaks its other readers.
- The contrast invariants read `--a63-border-input`, which still holds 3:1. Modern's fields draw
  `--a63-field-border`, so the invariants do not see the lighter edge.

## Open

- A consumer's `CardFooter` that holds a line of text now shows the band; it needs `variant="bare"` on upgrade.
