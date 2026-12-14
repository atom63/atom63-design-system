# Phase 6: composition policies

ADR 0010 leaves one anti-slop mechanism unbuilt: **composition policies**, the rules about how
components combine in a view ("a view over a policy's budget, such as two primary actions"). Phase 6
moves them into `packages/design` as data and gives each one the strongest check the evidence allows:
lint where the source shows it, a runtime check on rendered stories where only the render shows it,
and the craft rubric on screenshots where only judgement can.

The Figma half of Phase 6 already landed (#742).

## The policies

Each policy names the agent rule it enforces (`rules/agent-rules.json`), its scope, its budget, and
its check.

| Policy | Agent rule | Scope | Budget | Check today | Check after Phase 6 |
| --- | --- | --- | --- | --- | --- |
| `single-primary` | accent-sparingly | view | ≤ 1 `Button variant="primary"` | lint `single-primary` (warning) | the same, budget read from the policy |
| `accent-cues` | accent-sparingly | view | ≤ 2 accent cues (primary Button, `tone="accent"`, accent link) | none | runtime `accent-cues` per template view |
| `quiet-secondary` | quiet-secondary-actions | element | a ghost Button carries a `tone` | lint `ghost-needs-tone` (warning) | the same |
| `one-boundary` | one-boundary | element | a container paints one of border, fill (distinct from its host) or shadow | none (left to review) | runtime: computed styles per container |
| `no-nested-outlines` | one-boundary | element | no outlined container directly inside another | none | runtime |
| `hierarchy` | (rubric) | view | rubric `hierarchy` ≥ pass score | craft rubric on screenshots | the same |

## Slices

1. **6a, policies as data (done).** `packages/design/policies/composition.json` with a schema;
   `pnpm generate:design` writes `packages/eslint-plugin/src/core/policies.generated.mjs`, whose
   `PRIMARY_BUDGET` the `single-primary` warning reads, and `check:generated` keeps it in step.
   `packages/design/scripts/policies.test.mjs` fails when a policy names an agent rule, lint rule,
   runtime rule or rubric criterion that does not exist, or a check marked `planned` that now does.
2. **6b, runtime boundary checks (done).** `apps/storybook/craft/boundaries.ts` adds `one-boundary` and
   `nested-outline` to the Storybook craft rules, over surfaces only: the system's cards, frames,
   panels and popups by slot, and any element painted with a public surface token. A contact shadow
   (at most 1px offset and 2px blur) counts as part of the border, and a fill in the surface material
   (`--a63-surface-panel`, `--a63-surface-overlay`) as the surface itself; a popup's fill is not an
   edge. A floating surface (a system popup by slot, or anything that casts the overlay elevation
   `--a63-overlay-shadow`) draws one edge plus that elevation: its shadow says how high it floats,
   not where it ends. Existing findings (371 and 81 at first) are in
   `audits/runtime-craft-baseline.json`, which only goes down; the follow-ups fix them in the system
   (Frame as a well, one edge per theme) rather than keep them.
3. **6c, accent budget (done).** `apps/storybook/craft/accent.ts` adds `accent-cues` to the Storybook
   craft rules. It counts the cues of each view against the policy's `max`. A view is a template story, or each
   theme of its matrix; component stories are specimen sheets and are not counted. A cue is a primary or
   link-styled Button, anything set to `tone="accent"`, or a product's own element filled with
   `--a63-action-primary` or drawn in `--a63-text-accent`. Two things don't count: a link inside a
   sentence, and a checked checkbox, radio or switch, which is form state the system paints in the accent.
   All 26 templates are within budget, so nothing is baselined.
4. **6d, consumers (done).** `atom63 check` reports every policy with its budget (`policies` in
   `check.report`): a lint-held policy with its finding count, and a policy only a render or a
   review can hold as not checked here, naming the check that holds it in the system, so a
   consumer's pass never reads as a budget it did not test. The plugin exports the generated
   policies as `@atom63/eslint-plugin/core/policies`. The vibe measures already read
   `PRIMARY_BUDGET` through `findWarnings` (6a), and the vibe report's label now does too.

## Decided: what counts as a container

YZ chose surfaces only (2026-12-13, `DECISIONS.md`): Card, panel, popover, dialog, sheet, and a
consumer's own element painted with surface tokens. Controls (Input, Select, Button `outline`) draw
border, fill and shadow together on purpose, and counting them would bury the signal.
