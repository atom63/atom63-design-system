# ADR 0010: One code source of truth, carrying the design point of view

**Status:** Accepted, 2026-12-09. YZ set the principles ("代码是需sot，切只有一个代码sot是design的pov，
一个目标是杜绝slop") and took the recommended options ("可以"); see [DECISIONS.md](../DECISIONS.md).
It widens [ADR 0003](./0003-one-component-contract.md) from component intent to the whole design point
of view, sharpens [ADR 0008](./0008-figma-scratchpad-code-source.md)'s "code is the source" and
replaces the purpose of [react-first-executable-design-system.md](../react-first-executable-design-system.md).
The research behind it is in atom63/atom63-rust, `docs/sot-inventory.md` and `docs/ds-architecture.md`.

## Context

- Roadmap decision N1 = B (2026-10-10) and ADR 0003 already made neutral intent data, not React, the
  source for component intent. Other documents still named React or "shipped behaviour" as the source.
- An inventory of `main` at `ecb156c` found that tokens are close to a renderer-independent source,
  but most of the design lives only in the web implementation:
  - **Component recipes:** 83 CSS files hold 902 private properties, 108 literal `color-mix`
    percentages and 337 variant selectors.
  - **Derivations:** 420 token derivations are stored as CSS strings.
  - **Behaviour:** Base UI behaviour is not written down.
  - **Motion:** per-component motion exists for only 3 of 57 animating components.
  - **Strategy:** the rules and the rubric are written in web vocabulary.
- A spike that rendered the system natively (Rune, a Rust GPU UI) carried the tokens over, but had to
  invent the hover washes, status fills and button looks, because those values exist only in
  `button.css` and its siblings.

## Decision

1. **One source of truth, and it is code.** It holds the design point of view:
   - product strategy (principles, policies, rules, decisions);
   - UX (anatomy, states, behaviour, outcomes, layout);
   - UI visuals (tokens, derivations, component recipes);
   - motion (springs, roles, transitions, choreography).

   It lives in this repository, changes only through reviewed pull requests, is typed and validated
   in CI, and is versioned. It contains no renderer code: no DOM, selectors, React or platform
   code.
2. **Nothing else is a source.**
   - Figma is a generated projection and a scratchpad.
   - Documents explain the source or are generated from it.
   - React components and CSS recipes are renderer output: generated, or bound to the source and
     tested against it.
3. **Format:** JSON with a JSON Schema and generated types, as ADR 0003 chose, so that every
   renderer reads it directly. Tokens stay DTCG 2025.10. Derivations become structured expressions
   with their evaluated value beside them, not CSS strings.
4. **Location:** a new package, `packages/design`. It is migrated in layers, tokens first.
   `@atom63/styles` and `@atom63/ui-foundation` become generated from it, and their public API does
   not change.
5. **No slop.** No renderer, consumer or agent may invent a value, state, behaviour or motion, or
   drift from the source. Where something is missing, the fix goes into the source. The mechanisms:
   - a closed vocabulary;
   - generated output with a drift check;
   - no literals outside the source, with an allowlist that carries a reason, an owner and an
     expiry;
   - provenance on every generated value;
   - a completeness gate before a component is released;
   - conformance tests per renderer;
   - composition policies;
   - an agent protocol that reports gaps instead of filling them.
6. **Gates ratchet.** New and touched code meets the gates in full. Existing findings are baselined
   and can only go down, as the lint budgets already do.
7. **Rune is a conformance renderer.** It reads only the source and proves that the source is
   complete and renderer-independent. Making it a product renderer is a later decision, after the
   Button pilot works end to end and Rune itself is stable.

## Options considered

- **Language of the source:** JSON with a schema and generated types (chosen; neutral, one toolchain
  with the contracts), or typed TypeScript definitions compiled to JSON (errors while typing, but the
  source is in a web language again and a lint must keep renderer imports out).
- **Location:** a new `packages/design` (chosen; one place for all four layers, with the existing
  packages as generated projections), or growing the layers inside `ui-foundation` and `styles`
  (less movement, but the source stays split across packages named after renderers' concerns).
- **Recipes:** generated from the source (chosen), or hand-written CSS checked against the data
  (cheaper, but two sources).
- **Gate strictness:** ratchet from today's baselines (chosen), or block everywhere at once (stops
  all other work until the migration is finished).
- **Rune:** conformance renderer now (chosen), or product renderer now (would build product on a
  source that does not yet exist).

## Consequences

- Good:
  - A second renderer (Rune now, iOS later) can be built without guessing, and every guess it would
    have needed becomes a visible gap in the source.
  - Values gain one owner each, which a slop check can verify.
- Cost: a migration. In order:
  - the rules and rubric as data;
  - derivations as expressions;
  - a Button pilot across all four layers, with zero visual difference on the web;
  - the cross-renderer components;
  - motion and layout;
  - strategy and the Figma projection.

  Each phase must pay for itself.
- Risk:
  - Generated CSS is harder to tune by hand, hence the allowlist.
  - Base UI behaviour can drift under the bindings, which the generated tests are meant to catch.
- This ADR does not change any package yet. Phases after this one land as their own pull requests.
