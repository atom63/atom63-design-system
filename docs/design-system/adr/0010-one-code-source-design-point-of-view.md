# ADR 0010: One code source of truth, carrying the design point of view

**Status:** Accepted, 2026-12-09. YZ set the principles ("代码是需sot，切只有一个代码sot是design的pov，
一个目标是杜绝slop") and took the recommended options ("可以"); see [DECISIONS.md](../DECISIONS.md).
It widens [ADR 0003](./0003-one-component-contract.md) from component intent to the whole design point
of view, sharpens [ADR 0008](./0008-figma-scratchpad-code-source.md)'s "code is the source", and
replaces the purpose of [react-first-executable-design-system.md](../react-first-executable-design-system.md).
The research behind it is cited as internal records: an inventory of this repository and an
architecture study, both kept in a private repository (atom63-rust, `docs/sot-inventory.md` and
`docs/ds-architecture.md`). Their findings that matter are summarised under Context.

## Context

- Roadmap decision N1 = B (2026-10-10) and ADR 0003 already made neutral intent data, not React, the
  source for component intent. Other documents still named React or "shipped behaviour" as the source.
- An inventory of `main` at `ecb156c` (a snapshot; the counts came from grep over the sources and are
  replaced by the baselines that Phase 1's checks record) found that tokens are close to a
  renderer-independent source, but most of the rest of the design lives only in the web
  implementation:
  - **Component recipes:** 83 CSS files hold 902 private properties, 108 literal `color-mix`
    percentages and 337 variant selectors.
  - **Derivations:** 420 token derivations are stored as CSS strings.
  - **Behaviour:** contracts carry intent, axes and states, but the keyboard, focus and dismissal
    behaviour inherited from Base UI is not written down.
  - **Motion:** per-component motion exists for only 3 of 57 animating components.
  - **Strategy:** the rules and the rubric are written in web vocabulary.
- A spike that rendered the system natively (Rune, a Rust GPU UI) carried the tokens over but had to
  invent the hover washes, status fills and button looks, because those values exist only in
  `button.css` and its siblings.

## Decision

1. **One source of truth, and it is code.** It holds the design point of view:
   - product strategy: principles, policies, rules and decisions;
   - UX: anatomy, states, behaviour, outcomes and layout;
   - UI visuals: tokens, derivations and component recipes;
   - motion: springs, roles, transitions and choreography.

   It lives in this repository and changes only through reviewed pull requests. It is typed,
   validated in CI and versioned. It contains no renderer code: no DOM, selectors, React or platform
   code.
2. **Nothing else is a source:**
   - Figma is a generated projection and a scratchpad.
   - Documents explain the source or are generated from it.
   - CSS recipes are generated from the source, never hand-written.
   - React components are bound to the source and tested against it, because Base UI supplies their
     behaviour.
3. **Format.** The source is JSON with a JSON Schema and generated types, as ADR 0003 chose, so every
   renderer can read it directly. Tokens stay DTCG 2025.10. Derivations become structured
   expressions instead of CSS strings. Each expression's evaluated value is stored for every look the
   resolved tables export (theme × brand × mode, plus density and type scale once those are
   exported). That value is generated and drift-checked like any other output; it is never edited
   by hand.
4. **Location and transition.** The source moves into a new package, `packages/design`, one layer at a
   time, tokens first. `@atom63/styles` and `@atom63/ui-foundation` then become generated from it, and
   their public API does not change.

   **Until a layer has moved, its current location stays that layer's source:**
   - the DTCG files and resolvers in `packages/styles`;
   - the contract JSON and `axes.ts` in `packages/ui-foundation`;
   - the rules in `packages/cli`.

   Each migration pull request moves the pointer in `AGENTS.md`, `CONTRIBUTING.md` and the pages it
   affects. CSS-only values (`native-values.json`, `*.native.css`) are allowlisted with their reasons
   until a typed extension can express them.
5. **No slop.** No renderer, consumer or agent may invent a value that the design system covers, or
   drift from the source. Product content stays the product's own: artwork, media and copy. Where a
   covered value is missing, the fix goes into the source. The mechanisms are below.
6. **Gates ratchet per file.** Today's findings are recorded as per-file baseline counts that may only
   go down. A new file has no baseline, so it meets every gate in full. Editing an existing file does
   not oblige a full migration of it; the edit may not raise its counts.
7. **The system is platform-agnostic.** It is not React-first: YZ dropped that goal on 2026-12-09.
   React is today's product renderer, and no renderer is privileged over the source.
8. **Rune is a conformance renderer.** It reads only the source and proves that the source is complete
   and renderer-independent. Making it a product renderer is decided after the Button pilot (Phase 3)
   works end to end and Rune has a tagged release.

### Anti-slop mechanisms

| Mechanism | Check | Added in | What fails |
| --- | --- | --- | --- |
| Closed vocabulary | Generated types; `check:contracts` | Exists; widened in Phases 2–4 | A prop value, token reference or state that the source does not define |
| Generated, never hand-written | `check:generated`, which regenerates every output and diffs it | Phase 1 | Any difference between a generated file and its source |
| No literals outside the source | `atom63/*` lint and `check:craft` in the DS; `atom63 check` in consumers | Exists for colours; widened in Phases 1, 2 and 5 | A raw colour, length, duration, ease, spring, `color-mix` weight or shadow above the file's baseline. An allowlist entry past its expiry fails CI. |
| One source | `check:single-source` | 2026-12-16 | An `--a63-*` token given a value outside a file generated from the source, a component stylesheet not generated from a recipe, or a spring, duration or curve written as a number in component TypeScript, above the shrink-only baseline |
| Provenance | A `source` field on every entry of each generated manifest, and a source comment on every generated CSS rule | Phase 2 | A generated value with no source ID |
| Completeness gate | `check:completeness` | Phase 3 | A component with a state that has no recipe cell or precedence, a part with no role, or an outcome with no test. Motion is required where the component animates, and otherwise must say `none`. |
| Conformance per renderer | The conformance matrix (component × renderer × outcome) | Phase 3 | A required outcome failing on a renderer, or a recipe cell outside tolerance |
| Composition policies | Lint, where the source shows it; the craft rubric on screenshots, where it does not | Phase 6 | A view over a policy's budget, such as two primary actions |
| Agent protocol | `atom63 gap`, which opens an issue labelled `source-gap` in this repository | Phase 1 | Nothing in CI. It gives an agent the sanctioned path instead of a local value; the issue is the record. |

## Options considered

- **Language of the source:**
  - JSON with a schema and generated types. Chosen: neutral, and one toolchain with the contracts.
  - Typed TypeScript definitions compiled to JSON. Errors show while typing, but the source is in a
    web language again, and a lint must keep renderer imports out.
- **Location:**
  - A new `packages/design`. Chosen: one place for all four layers, with the existing packages as
    generated projections.
  - Growing the layers inside `ui-foundation` and `styles`. Less movement, but the source stays split
    across packages.
- **Recipes:**
  - Generated from the source. Chosen.
  - Hand-written CSS checked against the data. Cheaper, but two sources.
- **Gate strictness:**
  - Per-file ratchet from today's baselines. Chosen.
  - Blocking everywhere at once. That would stop all other work until the migration is finished.
- **Rune:**
  - Conformance renderer now. Chosen.
  - Product renderer now. That would build a product on a source that does not exist yet.

## Consequences

- **Good:**
  - A second renderer (Rune now, iOS later) can be built without guessing. Every guess it would have
    needed shows up as a visible gap in the source.
  - Each value has one owner, which the provenance check can verify.
- **Cost:** a migration, numbered as in the architecture study:
  - Phase 0 is this record.
  - Phase 1 moves the rules and rubric to data and adds `check:generated` and the baselines.
  - Phase 2 turns derivations into expressions.
  - Phase 3 is a Button pilot across all four layers. It must show zero visual difference on the web,
    measured by computed styles per variant, size, state and look.
  - Phase 4 covers the cross-renderer components.
  - Phase 5 adds motion and layout.
  - Phase 6 adds strategy policies and the Figma projection.

  A phase pays for itself when it removes hand-written values or adds a failing check that did not
  exist before, without a visual difference that was not intended.
- **Risk:**
  - Generated CSS is harder to tune by hand, hence the allowlist.
  - Base UI behaviour can drift under the bindings. The generated tests are meant to catch that.
- **Scope:** this ADR changes no package. Each phase lands as its own pull request.
