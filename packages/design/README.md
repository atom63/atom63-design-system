# @atom63/design

The one code source of the Atom63 design point of view ([ADR 0010](../../docs/design-system/adr/0010-one-code-source-design-point-of-view.md)).
Design decisions are written here as JSON, each file checked against a JSON Schema, and every
renderer's files are generated from them. Nothing generated is edited by hand.

| Source                     | Schema                            | Generates                                                                                            |
| -------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `rules/agent-rules.json`   | `schema/agent-rules.schema.json`  | `packages/cli/src/rules.mjs`: `atom63 rules`, `atom63 agents` and the AGENTS.md block                |
| `rubric/craft-rubric.json` | `schema/craft-rubric.schema.json` | `scripts/design-system/lib/craft-rubric.generated.mjs`: the craft rubric docs page, review and judge |

## Derivation expressions

A token computed from other tokens keeps its formula in `$extensions["io.atom63.derive"]` as an
expression tree (`schema/expression.schema.json`), not as CSS text. `lib/expression.mjs` prints a
tree as CSS (`print`), reads CSS into a tree (`parse`, for migrating a formula) and lists the tokens
a tree reads (`references`). The token sources still live in `@atom63/styles`;
`pnpm check:generated` validates every tree there.

More layers move here phase by phase (ADR 0010, Consequences); until a layer moves, its current
location stays its source.

## Commands

- `pnpm generate:design`: validate every source and write the generated files.
- `pnpm check:generated`: fail when a source breaks its schema or a committed file differs from
  what its source generates. CI runs it.
- `pnpm --filter @atom63/design test`: the schema and generator tests.
