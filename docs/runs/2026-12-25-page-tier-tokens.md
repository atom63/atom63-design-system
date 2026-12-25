# Page-tier tokens (2026-12-25)

YZ asked for the next step (「下一步」) without naming one. The pick was #870: the space around a region of a page and the
widths of a page had no public name, so an app or another renderer could only repeat the numbers.

## Outcome

- `--a63-spacing-region-tight` to `-spacious` (`py-region-loose` in Tailwind): the space above and below a region, 32 to
  160px. The tokens grow at the sm and md viewports themselves, so `Section`'s recipe lost its viewport rules, and a
  hand-built band writes one utility with no `md:` variant. They follow density, in a nested scope too.
- `--a63-page-width-narrowest` to `-widest` (`max-w-page-wide`): the seven widths `Container` and `GridChrome` take by
  name. The starters' headers and footers, which repeated a width to line up with `Container`, read them.
- Nothing draws differently: 8,064 elements measured before and after (four themes, eight viewport widths, three
  densities at the root and nested), no difference.
  Every golden cell of page-layout has the value it had.
- #647 (`maxWidth="widest"` had no width) was already fixed by an earlier recipe; a test now holds all seven widths.

## Agent choices, not YZ's

- The names. `region` because `page-*` spacing keys would share names with the `page-*` widths, and Tailwind's `max-w-*`
  reads both scales. The steps and widths keep the names of the `spacing` and `maxWidth` props.
- #870 also proposed the rule "the gap between groups is at least twice the gap inside them". It is left out: `section`
  (24) is 1.5 times `group` (16), so the hierarchy itself would break it.
- No 48px step. The Spacing page named one, but no component and no `Section` preset uses it.
- Dialog's 24, 32 and 40rem stay in its recipe. They size one component, not a page.

## Gotchas worth keeping

- A token that changes with the viewport and follows density has to be declared for the breakpoint on
  `:root` and on `[data-a63-density]`, after the density scope, or a nested density takes the phone step everywhere.
- A token a recipe starts to read has to reach the shadcn bridge (`compat/a63-from-shadcn.json`) too, media steps
  included. `recipes.test.ts` in ui-react checks it, so run that package's whole suite, not only the component's tests.
- Golden cells came only at the viewport steps a rule names. A recipe now lists the steps only its tokens change at
  (`viewports`), so moving a step from a rule to a token does not hide it from a native renderer. An independent review
  found this one and the bridge.

## Open

- atom63-rust re-syncs the page-layout cells, with the Frame, Item and MDX ones left from
  `2026-12-25-runtime-craft-zero.md`.
