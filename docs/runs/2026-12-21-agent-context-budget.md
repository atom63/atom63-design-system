# Thread 2026-12-21: agent context budget

A project thread, not a lead run. YZ shared a post about Lauren Tan's talk "All Code Is Slop (Except Mine)" (AI
Engineer CODE): turn agent mistakes into deterministic checks, and treat AGENTS.md as the weakest layer. YZ asked to
review it for token cost ("我们确实要考虑token消耗"), then chose items 1, 2 and 3 of the reranked list ("123"):
apply the 2026-11-30 skills audit, slim the global AGENTS.md and cap its size, and compress this repo's AGENTS.md
rules block.

## Outcome

| What | Where |
| --- | --- |
| Skills audit applied: Claude Code loads 106 skill descriptions (about 6.3k tokens), down from 128 (about 9.2k) | atom63/harness #79 |
| Global AGENTS.md 4.2k to 2.4k tokens; storage rules moved into a `mini-storage` skill; `skills-lint` errors above 3,000 | atom63/harness #79 |
| The generated rules block names the check instead of the reason for the 8 rules `check:craft` enforces (this AGENTS.md about 5.9k to 5.1k tokens) | this pull request |

## Gotchas worth keeping

- `skills-lint`'s budget counted skills with `disable-model-invocation` and skills without a `claude` target, which
  Claude Code never loads, so it over-reported by about 1.5k tokens. Fixed in harness #79.
- Every new session, pane, subagent and `claude -p` pays the fixed context again. Prompt caching only helps within
  a session that keeps going.
- Most of this AGENTS.md is the hand-written "How to work here" (about 2.2k tokens), not the generated rules. The
  rules block keeps the reasons for its judgement rules, so cutting it saved less than estimated (about 0.8k, not 1.2k
  to 1.5k).

## Open

- A `/context` reading on the Mac, to measure what plugins (superpowers, figma, codex) and MCP servers add.
- `checks/` calls `claude -p` with no `--model`, so it runs on the default model (not chosen).
