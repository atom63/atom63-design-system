# Scope invariants

An element under any stack of scope attributes reads every manifest token exactly as `<html>`
does when it carries that element's effective settings (the innermost value of each axis). Held
by `packages/styles/src/tokens/scope.property.browser.test.ts` (fast-check, seed 20261207, 1000
runs, shrinking); the counterexamples it cannot hold yet are pinned in
`scope.property.baseline.json`. Audited and fixed on 2026-12-08: the baseline went from **382
entries (3856 pinned tokens) to 6 entries (45 tokens)**. The mechanical causes went first (382 →
23, root unchanged); YZ then decided the six choices: C1 to C5 are fixed (23 → 6), and C6 is
accepted and stays pinned (see Choices).

## Domain

The axes are the test's `AXES`: theme, mode, brand, surface palette, radius, type scale, density,
design language, input, font, OS, form factor and window size, each with every value the
personalization controller writes. A case is a root setting plus one to three nested levels, each
setting any subset of the axes.

## How a scope leaks

A custom property resolves its `var()` references on the element that declares it, and
descendants inherit the computed value. So a token declared on `:root` or on one scope keeps the
value it computed there, and a nested scope that changes one of its inputs does not change it
unless a rule on that scope declares the token again. Every cause below is a case of one of three
shapes:

- **Frozen:** no rule on the nested scope declares the token again, so it keeps the ancestor's value.
- **Survives:** a rule meant for the ancestor (a theme's descendant rule, the `none` radius) still
  matches inside a nested scope that should undo it.
- **Precedence:** on one element the rules of two axes tie, and source order picks a different winner at
  the root than inside a nested scope.

## Root proof

Every fix had to leave the root unchanged. Two snapshots of every manifest token read at
`<html>` were compared before (`main` at 78f9c712) and after:

- every single-axis setting (each value of each axis, plus none and the `.light` and `.dark`
  classes) at viewports 414, 700 and 1280 px: 147 settings, 181839 token reads, 0 differing;
- every pair of values of two different axes at 1280 px: 958 settings, 1185046 token reads,
  0 differing.

The only tokens added are the 32 `--typography-*-unscaled` carriers.

After the choices (C1 to C5), the same comparison against `main` at fd7d6fd9 (147 single settings,
186543 reads; 958 pairs, 1215702 reads) differs only where the decisions change the root:

- C1: `--a63-switch-thumb-size` and its reader `--a63-choice-switch-thumb-size` go from 1rem to
  1.375rem in every setting with `ios` or `phone` (94 reads each), and `--a63-switch-thumb-aspect`
  from 1 to 1.6 in every setting with `phone` (48 reads).
- C5: `--a63-menu-highlight-background` goes from unset to the value of
  `--a63-surface-control-hover` in every light `aqua` setting (44 reads). The menu recipe already
  fell back to that token, so the rendered highlight is the same.

No other token differs in any setting.

## The override promise

The resets that fix cause 3 declare every theme-dependent token again on each
`[data-a63-theme]` scope, so a consumer's unlayered `:root { --a63-surface-page: … }` no longer
reaches into a nested theme scope: 9 public tokens (`--a63-surface-page`, `--a63-surface-panel`,
`--a63-surface-control-hover`, `--a63-text-primary`, `--a63-text-secondary`, `--a63-text-tertiary`,
`--a63-border-subtle`, `--a63-border-input`, `--a63-selected-foreground`) stop at it, where `main`
let all of them through (aqua and terminal already stopped 2 and 7). Brand, surface and mode
scopes already declared 31 to 34 public colour tokens again on `main`, and still do. YZ kept the
resets (2026-12-08, c6 A): the promise is now that an unlayered override on `:root` or on the scope
element wins there, and that a `:root` override does not reach into a nested theme or colour scope.
`packages/styles/src/index.css`, the Extend and Theme system docs pages and
[personalization-axes.md](../personalization-axes.md) say so.

## Fixed (mechanical)

The entry counts are those the cause explained in the 382-entry baseline; one entry can carry
several causes, so they overlap. The baseline column is the count after the commit.

| # | Cause | Entries at start | Fix | Baseline |
| --- | --- | --- | --- | --- |
| 1 | Window size inside window size: `[data-window-size='x'] [data-a63-type-scale]` in `typography.css` beat the nearer window size (frozen + precedence) | 44 (894 tokens) | Type steps carry their unscaled size (`carry` in `build-css-from-dtcg.mjs`, `tokens/foundation/typography.resolver.json`); the scaled steps are declared on `:root, [data-window-size], [data-a63-type-scale], [data-a63-form-factor]` | 382 → 286 (with 2) |
| 2 | Phone type steps against a nested window size or type scale (`environment.css`, phone set) | 56 (831) | The phone type steps move to their own set on `[data-a63-form-factor='phone'], [data-a63-form-factor='phone'] [data-window-size]` (`environment.resolver.json`) | with 1 |
| 3 | Theme-dependent defaults frozen under a nested theme, and the outer theme's values surviving it: a theme declares its values on its own element only | 24 (361) plus the theme part of 4 (23) | A generated `:where([data-a63-theme])` rule (`tokens/theme-scope.css`, from `fillScopes`) declares every token that differs by theme again with its default (the `:root` expression, the mode pair, or `initial` for a token only themes declare) | 286 → 163 (with 4) |
| 4 | Theme descendant rules (`[data-a63-theme='aqua'] :is(.dark, …)`, `[data-a63-theme='retro'] [data-a63-radius]`) matching inside a nested theme | about 100 | `stopAtNestedTheme` appends `:not(…)` to each descendant branch so it stops at an element that is, or sits inside, another theme | with 3 |
| 5 | Theme values frozen under a nested brand, surface or mode: the rescope lists of aqua and terminal were hand-kept and incomplete, modern and retro had none | 72 | Each theme's rescope rule is generated from its rules, dark-only tokens included (light value = the default) | 163 → 97 (with 6) |
| 6 | `:root` tokens that read a brand, surface or mode value (widget fills, elevation, shadows) frozen under a nested brand, surface or mode | 30 | A generated `:where([data-a63-brand], [data-a63-surface], .light, .dark, [data-a63-mode])` rule declares them again; a rule that repeats the `:root` expression (a rederive, `:root, [data-a63-theme]`, a mode pair equal in both modes) counts as `:root` | 97 → 64, 43 → 42 |
| 7 | Text roles frozen under a nested type scale (`type-roles.css` was not declared on `[data-a63-type-scale]`) | part of 19 (184) | The roles are declared on type-scale scopes too | 64 (334 → 194 tokens) |
| 8 | Control radius family (`--a63-control-radius` and readers) frozen under a nested theme; phone `--a63-inset-group-radius` frozen under a nested radius; menu `none`-radius spacing surviving a nested radius | 15 | Rederive rules count as `:root` in the theme scope; the phone inset-group radius gets its own set with a `[data-a63-radius]` branch; `[data-a63-radius]:not([data-a63-radius='none'])` restores the menu gap, padding and item radius (`menu.resolver.json`, `menu.native.css`) | 64 → 43 |
| 9 | Control and menu-item font sizes frozen under a nested window size or type scale | rest of 19 | Declared again on `:where([data-window-size], [data-a63-type-scale])`; the iOS and phone control font sizes move to sets of their own with a `:where([data-window-size], [data-a63-type-scale])` branch | 42 → 23 |
| 10 | Readers of iOS values frozen under a nested iOS scope (`--a63-action-control-press-transform`, the choice and trigger feedback easing) | part of 4 | Declared again on `:where([data-a63-design-language], [data-design-language])` | 23 (102 → 99 tokens) |

Both generated resets sit in `:where()` (specificity 0), so any other rule on the same element,
such as a widget kind or the `:root` rule at the root, keeps its value.

## Choices

Each of these changed what some setup renders, so it was YZ's call; YZ decided them on
2026-12-08 ("c7 都按推荐"): C1 to C5 option A, C6 option B. The entry numbers are the indexes
in the 23-entry baseline.

| # | Cause | Entries | Decision | Fix |
| --- | --- | --- | --- | --- |
| C1 | iOS and phone rules lose to later `:root` rules at the root: `contracts/selection.css` set the switch thumb on `:root` after the iOS and phone rules in `environment.css`, so `<html data-a63-design-language="ios">` got the web thumb and a nested iOS scope the iOS one | 6 (0, 1, 6, 9, 13, 14) | A: the root follows the nested scope | `selection.css` loads before `environment.css` (`contracts/index.css`); the thumb's reader `--a63-choice-switch-thumb-size` is declared again on design-language, form-factor and density scopes, and `--a63-menu-item-font-size` on them too. On iOS and phone pages the switch thumb grows from 1rem to 1.375rem, 1.6 wide on a phone |
| C2 | A nested `web` design language cannot undo `ios`: `web` was the absence of a rule | 1 (7, 28 tokens) | A: a generated `web` rule | `restore` (in `build-css-from-dtcg.mjs`): `:is([data-a63-design-language='ios'], …) :where([data-a63-design-language='web'], …)` declares the `:root` value of every token the iOS sets declare, plus the web press transform in `environment.native.css`; the iOS descendant branches stop at a nested `web` scope |
| C3 | Phone and iOS on one element or nested: at the root the later phone font sizes win, nested the iOS density branch had higher specificity | 3 (5, 15, 16) | A: phone wins when it applies | The iOS density branch is in `:where()`, and the phone rules have a branch for any design-language scope inside a phone |
| C4 | Density against a `none` radius: a density scope under `none` brought the menu gap back | 2 (3, 4) | A: `none` wins | The `none` rule (`menu.resolver.json`) has a density branch that stops at a nested radius other than `none` |
| C5 | Aqua's dark-only menu highlight (contrast cause 12): the rescope rule could not restore "unset" under a nested light scope | 5 (2, 8, 10, 11, 12) | A: a light value equal to the recipe fallback | Aqua's light rule sets `--a63-menu-highlight-background: var(--a63-surface-control-hover)`, so the token is an ordinary mode pair |
| C6 | A theme nested in itself through another: `stopAtNestedTheme` (`build-css-from-dtcg.mjs`) stops a theme's descendant rules at any element inside another theme, so in `modern > terminal > modern` a brand or surface scope inside the inner modern keeps the defaults instead of modern's shadows, widget fill and elevation | 6 (17 to 22; now 0 to 5) | B: accept, keep pinned | None. A selector cannot ask for the nearest theme; `@scope ([data-a63-theme='x']) to ([data-a63-theme])` can, once every supported browser has `@scope`. The same limit applies to the new design-language stop (`ios > web > ios > density`) and the radius stop of C4 |

## Not covered

- Selector order across files is part of the cause in C1 and C3. The property tests only the
  manifest's attributes, so a consumer selector such as `.dark` on an unrelated element is not covered.
- The resets use `:where()`. A consumer rule with any specificity that sets one of the reset
  tokens on a scope element keeps its value, as it did before.
