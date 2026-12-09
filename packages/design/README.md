# @atom63/design

The one code source of the Atom63 design point of view ([ADR 0010](../../docs/design-system/adr/0010-one-code-source-design-point-of-view.md)).
Design decisions are written here as JSON, each file checked against a JSON Schema, and every
renderer's files are generated from them. Nothing generated is edited by hand.

| Source | Schema | Generates |
| --- | --- | --- |
| `rules/agent-rules.json` | `schema/agent-rules.schema.json` | `packages/cli/src/rules.mjs`: `atom63 rules`, `atom63 agents` and the AGENTS.md block |
| `rubric/craft-rubric.json` | `schema/craft-rubric.schema.json` | `scripts/design-system/lib/craft-rubric.generated.mjs`: the craft rubric docs page, review and judge |

More layers move here phase by phase (ADR 0010, Consequences); until a layer moves, its current
location stays its source.

## Commands

- `pnpm generate:design`: validate every source and write the generated files.
- `pnpm check:generated`: fail when a source breaks its schema or a committed file differs from
  what its source generates. CI runs it.
- `pnpm --filter @atom63/design test`: the schema and generator tests.
