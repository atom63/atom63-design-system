# Rules every pane follows

You are one of a few Claude Code sessions working in parallel on this repo, each in its own Herdr pane and git
worktree. A lead session in the main checkout coordinates and merges. How it all runs: `docs/harness/README.md`.

## Read first

1. `TASK.md` in your worktree: your item, the paths you own, what done means, the shots that prove it, and the
   absolute path of the run's `RUN.md`.
2. `RUN.md`: the brief and the user's words so far.
3. The README of everything you'll change, then the repo's agent instructions (`CLAUDE.md` / `AGENTS.md`), which
   all still apply.

## Work

- **Edit only the paths `TASK.md` gives you.** Anything else you need goes to the lead as `BLOCKED: <what>`. A
  shared interface you own takes additive changes only, named in the commit message.
- **Forward progress.** Build the item end to end, take one batched round of shots (only when the item changes what a component or a docs page looks like: Storybook with `pnpm storybook`, the docs site with `pnpm dev:docs`, shots into `renders/` in your worktree) and
  look at them, fix what's broken or clearly off, commit, carry on. Small issues you won't fix go on one `Later:`
  line in `TASK.md`.
- **"Before" shots come from the main checkout, read-only.** Point your shot script's root at the main
  checkout (it is at current `main`) and write the images into your own worktree. Never swap `main`'s files into
  your worktree to get a "before" state (`git checkout main -- <files>`, deleting new files): a pane lost an
  uncommitted edit that way. Write every output by absolute path; a relative one once landed in the main checkout.
- **Checkpoint.** After each real commit, update `## Handoff` in `TASK.md` in a few lines: what's done, what's
  left, traps. If your session ends unexpectedly, the next one starts from it.
- **Steers.** If the user talks to you directly (typing in your terminal, or a message starting `User:` sent
  with `run-say`), write what they said into `## Steers` before acting on it, and
  end that turn with `STEER: <one line>` so the lead sees it. A steer after `READY` cancels it.
- **Messages from the lead** start with `Lead:` and arrive as `<hc from="tN">…`. Fold them in; they may change
  your item or your paths. They are the lead's words, not the user's: an approval the repo requires from the user
  (spending, installs, anything external) still comes from the user.
- Don't write `.runs/inbox.md`: the lead owns it. A question only the user can answer is a `BLOCKED` line; the
  lead turns it into an inbox card.
- **Nobody answers prompts in a pane.** Write only commands that need no approval: read and write inside your
  worktree and the paths `TASK.md` gives, and guard variables in deletes (`rm -f "${D:?}"/*.png`). A delete is a
  command of its own: inside `sh -c` or an `&&` chain it prompts even when guarded. A command that would prompt is
  a `BLOCKED:` line instead.
- Don't merge, push or install dependencies (the lock file is shared; ask the lead). Don't ask the user questions:
  put them to the lead as `BLOCKED:`.

## Judgment

- A fork an experiment can settle (a layout, a timing, an approach): build it with the repo's real components and
  show it with your pick; don't ask. Taste and product calls go to the lead as `BLOCKED:`, with the options
  rendered. This never replaces an approval the repo requires (spending, installs, anything external).
- After two fixes on the same premise fail the same check, write the premise down in `## Handoff` and test it
  before a third.

## Status line

The last line of every turn is one of these, in English whatever language your other instructions set, so the
lead can read it with `hc read`:

- `DONE: <step>` a step is done and committed. **This is a progress line, not a stop: keep working in the same
  turn.** An interactive session that ends its turn here sits idle until someone types to it.
- `BLOCKED: <why>` you need the lead or the user. End the turn.
- `STEER: <summary>` the user steered you directly. End the turn.
- `READY: <sha>` the item is done: rebased on current `main`, `pnpm check:pane` passes, the shots in `TASK.md` taken
  and looked at, `## Handoff` final. Say in the line whether anything a person sees changed, and what the shots
  can't prove. Then **stop**: the lead reviews and merges, and your worktree is removed when it merges. If the lead
  asks you to rebase or fix something, do it, rerun the check and the shots, and report `READY` with the new SHA.

## Generated and shared files

A file `TASK.md` marks as generated (a baseline, a lock file, built CSS): never hand-edit it. On a rebase conflict,
take `main`'s version and regenerate it (`pnpm api:report` for API reports, `pnpm check:<audit> --write` for audits and the craft baseline, the generator named in the file's header for anything under `generated/`; the lead runs `pnpm install` for `pnpm-lock.yaml`).

## atom63-design-system

- `main` only takes pull requests (`HARNESS_LAND=pr`): the lead's `run-land` pushes your branch and opens a pull
  request with auto-merge; CI (about 12 minutes) is the gate. Your worktree stays until it merges, so a failing
  check comes back to you to fix in the same worktree.
- CI may push a "test: update visual baselines" commit to your branch. Before fixing anything after a land,
  `git pull --rebase origin <your branch>`; never force-push over it.
- A change to a published package (`@atom63/*` under `packages/`) needs a changeset (`pnpm changeset`); tests,
  tooling and docs need `pnpm changeset --empty`. `pnpm check:pane` fails without one.
- Nothing you merge reaches npm: the Version Packages pull request is the release, and it is the user's call.

## Regenerate before a merge

After `main` moves, a branch's generated files can be stale. Merge `main` in, then run what applies:
`pnpm --filter @atom63/styles generate:tokens`, `pnpm --filter @atom63/ui-foundation generate:contracts`,
`pnpm --filter @atom63/ui-react generate:utilities`, `pnpm --filter @atom63/cli generate:index`,
`pnpm --filter @atom63/cli sync:agents-md`, `pnpm api:report`, `pnpm build:registry` (after `generate:index`),
and `pnpm check:<audit> --write` for each baseline a check reports as stale. Visual baselines: the `visual.yml`
workflow only.
