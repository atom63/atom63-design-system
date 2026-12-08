# Task: <pane>

<!-- `main`, `.runs` and `.claude/worktrees` below are the harness defaults (set in `.harness.conf`): use HARNESS_MAIN, HARNESS_RUNS and
HARNESS_WORKTREES if the repo changed them. -->

<!-- If the repo's in-flight board parses TASK.md, keep its field names for the first three lines. -->

- Goal: <one line>.
- Owned paths: <exact files / folders>: every file the Context below says may change, or the pane's edit is refused
  mid-turn. Anything else: ask the lead (`BLOCKED:`).
- State: working

Run: `<date>-<slug>`. RUN.md (read it): `<main>/.runs/<date>-<slug>/RUN.md`. Pane rules (follow them):
`docs/runs/_common.md`. Lead: Herdr terminal `<id>`. <PATH note if the repo's tools aren't on the pane's PATH.>

## Context

<What the lead found at kickoff: where the code is, what it does today, decisions already made by the user that
bound this item (quote them), what's out of scope. Shared or generated files and how to resolve a conflict in them.>

<Where this pane meets another one at the same element (one sets an attribute or calls an API, the other styles
or implements it): the contract at the level both rely on, named exactly: attributes and selectors
(`data-disabled`, not `:disabled`), props, types, events; which side changes what. The same lines go in both
briefs.>

## Done means

- <observable criterion>
- <tests: which invariant a property test should hold, and over which inputs (the generator's domain); the lead's
  list is a hypothesis: if one doesn't hold on real inputs, pin the counterexample and say so in READY; a known
  gap is a test.todo naming its counterexample>
- <a test that replays a past fix: the lead runs it on the fix's parent, where it must fail on an assertion, not
  crash; so it imports only what the parent has (no new test library, no token the parent lacks at module level)>
- <"nothing a person sees changes", or exactly what should change>

## Shots that prove it

- <pages / states / widths>, before on `main`, after on this branch, **the same file list on both sides**, saved to
  `renders/<pane>/before/` and `renders/<pane>/after/`. Say in `READY` what the shots can't prove.

## Steers

<!-- The user's words if they talk to you directly, written here before you act on them. -->

## Handoff

<!-- Updated after every real commit: done, left, traps. The next session on this item starts here. -->

Later:
