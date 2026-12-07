# Run <date> <slug>

<!-- `main`, `.runs` and `.claude/worktrees` below are the harness defaults (set in `.harness.conf`): use HARNESS_MAIN, HARNESS_RUNS and
HARNESS_WORKTREES if the repo changed them. -->

Lead: the main checkout session (Herdr `<id>`). Guide: `docs/harness/README.md`. Pane rules: `docs/runs/_common.md`.
This file (absolute, panes read it): `<main>/.runs/<date>-<slug>/RUN.md`. Decisions go to: `<decision log>`,
outcomes to: `<roadmap>`, both on short docs branches, at once.

## Brief

<What this batch is for, in a few lines. What "done" means for the run as a whole.>

## For you

<!-- Everything waiting on the user, newest first. Each item: what to decide, the options as images (path), the
lead's pick. A merge waiting for the user: branch, SHA, the three questions answered (does what was asked /
visible changes with images / new rules and names in plain words). Delete an item once decided. -->

Ready to land: none yet.

## Panes

| Pane     | hc id | Branch   | Worktree                   | State   | Reviewed SHA |
| -------- | ----- | -------- | -------------------------- | ------- | ------------ |
| `<pane>` | –     | `<pane>` | `.claude/worktrees/<pane>` | planned | –            |

### `<pane>`: <item>

- Item: <what to build, with the facts found at kickoff: where the code really is>.
- Owns: <exact files or folders, checked against the code>.
- Done: <observable criteria>. Shots: <pages, widths, states; before on main, after on the branch>.
- Expected land: by the lead if nothing visible changes / by the user.

## The user's words

<!-- Verbatim, numbered, each with where it went (→ file, pane, decision). Logged before it's routed. -->

1. "<quote>" (<date>) → <where it went>

## Lead log

<!-- Time, event, what the lead did. Friction with the harness goes here as it happens: it feeds the retrospective. -->

## Later

<!-- One line each: P3s, ideas, gaps nobody owns yet. Shared files and who regenerates them. -->

## Handoff

<!-- Written at ~40% context: panes with hc ids and state, the queue, open steers, the watch command. A new lead
takes stock (hc ls --all --json, hc get each, open worktrees, each TASK.md Handoff) before subscribing. -->
