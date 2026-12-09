---
'@atom63/cli': minor
'@atom63/create': minor
---

Add `atom63 check [paths…]` (`--changed`, `--staged`, `--json`): the project's ESLint with the Atom63 rules, the craft rules on stylesheets (undefined `--a63-*` tokens included) and every `atom63` command in the project's Markdown, in one report with one exit code. It is also an MCP tool and in `atom63 manifest`. `atom63 hook <claude|codex|cursor>` runs it as a coding agent's after-edit hook. Projects from `@atom63/create` add `@atom63/cli`, a `pnpm check` script, Claude Code, Codex and Cursor hooks that run it on each edited file, and a git pre-commit hook (`.githooks`, turned on by `prepare` only when the project is its own git repository with no hooks path set) that runs it on staged files, then the type check.
