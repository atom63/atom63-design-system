# Scope invariants

An element under any stack of scope attributes reads every manifest token exactly as `<html>`
does when it carries that element's effective settings (the innermost value of each axis). Held
by `packages/styles/src/tokens/scope.property.browser.test.ts` (fast-check, seed 20261207, 1000
runs, shrinking); the counterexamples it cannot hold yet are pinned in
`scope.property.baseline.json`. Audited and fixed on 2026-12-08: the baseline went from **382
entries (3856 pinned tokens) to 23 entries (99 tokens)**. The mechanical causes are fixed; the 23
entries left belong to six causes that need a decision (see Choices).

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

Each of these changes what some setup renders today, so it is YZ's call. The entry numbers are
the indexes in `scope.property.baseline.json` as committed.

### C1. iOS and phone rules lose to later `:root` rules at the root (6 entries: 0, 1, 6, 9, 13, 14)

**Mechanism.** The iOS rule (`packages/styles/src/contracts/environment.css:183`) and the phone rule
(`environment.css:266`) have the same specificity as `:root`. `contracts/selection.css:24`
(`--a63-switch-thumb-size: 1rem`, `--a63-switch-thumb-aspect: 1`) is loaded after them, so it wins
at the root. `<html data-a63-design-language="ios">` gets the web switch thumb, and a nested iOS
or phone scope gets the iOS or phone one. Tokens: `--a63-switch-thumb-size`,
`--a63-switch-thumb-aspect`. The same two entries also pin `--a63-menu-item-font-size`. It is
frozen on iOS and phone scopes: declaring it again there (a rederive on `{a63.control.font.size.sm}`)
spreads C3 into new cases, so it waits for C3.

**Options.**
- A. Make the root match the nested scope: load the switch thumb's `:root` values before the iOS
  and phone rules. Root output changes for iOS and phone pages: the switch thumb goes from 1rem
  to 1.375rem, with a 1.6 aspect on a phone.
- B. Make the nested scope match the root: take the switch thumb out of the iOS and phone rules.
  The measured iOS switch is lost everywhere.
- C. Keep both and pin the entries.

**Recommendation.** A: the measured iOS values are the intent, as the phone rule's comments say.

### C2. A nested `web` design language cannot undo `ios` (1 entry: 7, 28 tokens)

**Mechanism.** Only `ios` has a rule (`environment.css:183`, plus the font sizes at `:213` and the
press transform in `environment.native.css:21`); `web` is the absence of one. Under
`[data-a63-design-language='ios']`, a nested `[data-a63-design-language='web']` inherits every
iOS value: control heights, paddings, font sizes and weight, icon sizes, row padding, feedback
easing, the switch thumb.

**Options.**
- A. Add a generated `web` rule that declares the `:root` values again for every token the iOS rule sets.
  Exact; 28 declarations; root unchanged.
- B. Treat design language as page-level only and document that it does not nest.

**Recommendation.** A, if a web island inside an iOS page is a real case; otherwise B.

### C3. Phone and iOS on one element or nested (3 entries: 5, 15, 16)

**Mechanism.** At the root, the phone control font sizes (`environment.css:298`) win over the iOS ones
(`environment.css:213`) because they come later. Inside a nested scope the iOS branch
`:is([data-a63-design-language='ios']) :is([data-a63-density], …)` has higher specificity and wins,
and an iOS scope nested in a phone one takes iOS sizes. Tokens: `--a63-control-font-size-sm`,
`--a63-control-font-size-lg`.

**Options.**
- A. Phone wins wherever it is the nearer or the same scope: put the descendant part of the iOS
  density branch in `:where()`, and give the phone font sizes a branch for an iOS scope inside a phone.
- B. iOS always wins over phone. Changes the root for pages that set both.

**Recommendation.** A; it follows C1-A.

### C4. Density against a `none` radius (2 entries: 3, 4)

**Mechanism.** `[data-a63-radius='none']` (`menu.css:67`) zeroes `--a63-menu-gap` and
`--a63-menu-popup-padding`. The density scope (`environment.css:97`) declares them again from the
spacing unit. At the root the radius rule comes later and wins; a density scope nested under `none`
brings the gap back.

**Options.**
- A. `none` wins: add `[data-a63-radius='none'] :is([data-a63-density], [data-density])` to the
  `none` rule, stopped at a nested radius like the theme rules are.
- B. Density wins: the root changes for pages that set both.

**Recommendation.** A: a flush list is what `none` asks for.

### C5. Aqua's dark-only menu highlight (5 entries: 2, 8, 10, 11, 12)

**Mechanism.** Aqua declares `--a63-menu-highlight-background` only in its dark rule
(`themes/aqua.css:153`, rule at `aqua.css:144`), and that rule keys on a mode on the theme's own
element. Elsewhere the token is unset and the recipe's fallback applies. A nested light scope under
dark aqua keeps the dark highlight, and dark aqua nested under a dark root gets none. The rescope
rule cannot restore "unset" inside a mode switch. This is contrast cause 12 (see
[Contrast invariants](./contrast-invariants.md)).

**Options.**
- A. Give aqua a light value equal to the recipe's fallback, so the token is a normal mode pair.
- B. Move the dark highlight into the recipe as a mode-keyed fallback and drop the token from aqua.

**Recommendation.** A, with the contrast test as the check.

### C6. A theme nested in itself through another (6 entries: 17 to 22)

**Mechanism.** `stopAtNestedTheme` (`packages/styles/scripts/build-css-from-dtcg.mjs:434`) stops a
theme's descendant rules at any element inside another theme. In `modern > terminal > modern`, a
brand or surface scope inside the inner modern is still inside terminal, so modern's descendant
rules skip it: it keeps the defaults instead of modern's shadows, widget fill and elevation. A
selector cannot ask for the nearest theme.

**Options.**
- A. `@scope ([data-a63-theme='x']) to ([data-a63-theme])` donut scoping: exact, but it needs
  `@scope` in every browser the system supports. Check the browser floor first.
- B. Accept: a theme re-entered through another is rare.

**Recommendation.** B now, A when the browser floor allows it.

## Not covered

- Selector order across files is part of the cause in C1 and C3. The property tests only the
  manifest's attributes, so a consumer selector such as `.dark` on an unrelated element is not covered.
- The resets use `:where()`. A consumer rule with any specificity that sets one of the reset
  tokens on a scope element keeps its value, as it did before.
