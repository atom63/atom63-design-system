# Run 2026-12-08 ds-atom63-check

Roadmap N5 as decided on 2026-12-08 ("都按推荐来"): the consumer gate is the own `@atom63/eslint-plugin` plus an
`atom63 check` command, handed to the agent by the `@atom63/create` starter. One pane, three rounds. Run alongside
`2026-12-08-ds-nested-scopes` (another lead), which owned `packages/styles/**`; N6 (the Tailwind lock) waits for it.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `atom63-check` | `atom63 check`, `atom63 hook <claude\|codex\|cursor>`, starter agent hooks and pre-commit hook | #655 | merged by YZ ("合并") |

- `atom63 check [paths…]` (`--changed`, `--staged`, `--json`): the project's ESLint with the Atom63 rules, the craft
  rules on stylesheets (undefined `--a63-*` tokens included) and every `atom63` command in the project's Markdown,
  one report, one exit code; also an MCP tool and in `atom63 manifest`. A named path that is missing or outside the
  project, or a missing `eslint` / `@atom63/eslint-plugin`, is an error, never a pass.
- Starter projects get `pnpm check`, Claude Code (PostToolUse), Codex (PostToolUse on `apply_patch`) and Cursor
  (`afterFileEdit`) hooks that check each edited file, and `.githooks/pre-commit` (staged files, then typecheck),
  turned on by `prepare` only when the project is its own git repository with no hooks path set.
- `check:starter` runs a known-bad fixture through a real `git commit` and each agent hook with a payload.
- Not proven: that Codex and Cursor fire the hooks in practice (Codex runs project hooks only after the user
  trusts them in `/hooks`); whether Cursor's `afterFileEdit` output reaches the agent (undocumented).

## Decisions

- "都按推荐来": N5 as the own plugin plus `atom63 check`, not `@shadcn/lint`.
- "按推荐，先开 N5": N5 now; N6 after nested-scopes lands, since both change `packages/styles`.
- "合并": landed at deaa9241 (the root `AGENTS.md` command list gained `atom63 check`).

## What review caught

Two fresh Claude subagent reviews (137k and 98k tokens). Review 1: staged paths with non-ASCII names were dropped
(git quotes them without `-z`), so the pre-commit hook passed a raw colour; a missing named path passed; `prepare`
overwrote an existing `core.hooksPath` (husky) and, in a monorepo subfolder, pointed the parent repo at a missing
folder. The lead added: a missing `@atom63/eslint-plugin` printed "Skipped" and passed. The re-review found the
fix itself dropped a named file in a dot folder or outside the project, silently passing; fixed and verified by
the lead by rerunning the commands.

## What broke

1. **"Nothing checked" read as "passed".** Four of the findings were the same class: a check that scanned zero
   files, or skipped a step, exited 0. The command now fails on each, with a test per case.
2. **A fix reopened its own class.** The path filter added for P2-2 swallowed explicit paths. One re-review was
   enough to catch it; the budget was then spent, so the lead verified the last fix by hand.
3. **Two leads, one inbox.** At kickoff the lead rewrote the shared `.runs/inbox.md` `lead:` line to itself while
   another lead (nested-scopes) was live; reverted at once.

## Cost

Pane about 17 minutes of work over three rounds. Reviews: 235k subagent tokens.

## Changes proposed

- Kit: `.runs/inbox.md` has one `lead:` line, but two leads can run in one repo at once (this run and
  nested-scopes). The lead skill's kickoff should not rewrite it while the named lead is live (`hc ls`), or the
  inbox should carry a lead per run.
