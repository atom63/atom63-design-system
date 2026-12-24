# Thread 2026-12-24: lead-harness removed

A project thread. YZ answered "同意处理" to the harness cleanup list, which retires lead-harness and deletes its copy
in every repo.

## Outcome

- Removed: `docs/harness/`, the `lead` and `ui-review` skills, the `ui-reviewer` agent, `.harness.conf`, the
  `run-guard` hook (`.claude/settings.json` held nothing else) and the pane rules, `docs/runs/_common.md`.
- The regenerate commands from `_common.md` are in `AGENTS.md`, under "Merge one pull request at a time".
- `pnpm check:pane` is now `pnpm check:local`, with the same steps.
- Moved to atom63/harness: the screenshots-only reviewer (`skills/ui-screenshot-review`) and the branch-preview kit
  (`preview/`).

## Gotchas worth keeping

- Older records, ADR 0011 and `roadmap-next.md` still name lead-harness: they are history and were left as written.

## Open

- Records in `docs/runs/` continue as before; YZ hasn't been asked whether to stop them.
