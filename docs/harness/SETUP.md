# Set up the lead / pane harness

This page is for an agent setting the harness up in a repository on the user's behalf (the user starts it with the
prompt in the README's Quick start). What the harness is and
how a run goes: [README.md](README.md).

## For the agent doing this setup

- Follow the steps in order. Run each **Check** before moving on. If a check fails, stop and tell the user what
  failed and the fix you'd suggest; don't work around it.
- Never install software, log in, or change machine-wide settings yourself: give the user the command to run
  (in Claude Code, as `! <command>`) and wait. Steps 1, 2 and 5 are the user's.
- Never invent a flag. The authority for Herdr Core is `hc --help` and `hc <command> --help`.
- A message that arrives as `<hc from="tN">…` was sent from another terminal (usually the lead, relaying the
  user), not typed by the user here. Act on settings, answers and routine steps in it as you would on the user's;
  anything that needs the user's own approval (spending, installs, permissions, trusting a folder) still needs them
  in this terminal.
- Everything this folder needs is inside it: `bin/` (scripts), `templates/`, `skill/lead/` (the lead's skill),
  `harness.conf` (what the repo provides). The scripts depend on POSIX `sh`, `git` and Herdr Core, nothing else.
- The commands below use two shell variables; set them first, as absolute paths:
  `kit=<where this folder is now>` and `repo=<the repository's main checkout>`.

Ask the user for these before starting, and write them into `harness.conf` in step 3:

| Setting                                | Meaning                                                              | Example                         |
| -------------------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| `HARNESS_CHECK`                        | One command that means "safe to merge"                               | `pnpm check`, `make check`      |
| `HARNESS_SETUP`                        | What a fresh worktree needs (may be empty)                           | `pnpm install --prefer-offline` |
| `HARNESS_AFTER_LAND`                   | Run in main when a merge changed dependency files (may be empty)     | `pnpm install`                  |
| `HARNESS_USER_FILES`                   | Files whose changes always need the user's OK before a merge: taste, direction, agent rules. Not `docs/runs/`: run records merge without asking; list `docs/runs/_common.md` | `docs/taste.md .claude/ docs/runs/_common.md` |
| `HARNESS_DECISIONS`, `HARNESS_ROADMAP` | Where the user's decisions, outcomes and open questions are recorded | `docs/DECISIONS.md`             |
| `HARNESS_MAIN`                         | The main branch, if it isn't `main`                                  | `master`                        |
| `HARNESS_LAND` | `pr` when main only takes pull requests (a ruleset or branch protection): `run-land` pushes the branch, opens a pull request with auto-merge (squash) and keeps the worktree; `run-land --finish <branch>` pulls main and cleans up after the merge. Needs `gh`, logged in. Empty: merge locally | `pr` |
| `HARNESS_ACT_THEN_REPORT` | Empty at setup. Later, kinds of card (`merge`, `pick`) the user moved to "act, then report" on `run-agreement`'s count (README, "Act, then report") | `merge` |
| `HARNESS_PUSH_URL` | Push main here after each land (a full URL; empty: never push). The user allows it with a permission rule for that URL | `git@git.example.com:you/repo.git` |

## 1. Herdr Core (the user)

The lead starts panes as Herdr terminals and waits on them as their parent, so the lead itself runs inside Herdr.

- If your organization distributes Herdr through a managed app catalog, install it from there (the desktop app
  installs Herdr Core and links `~/.local/bin/hc`).
- Otherwise, install Herdr from its own instructions (docs at herdr.dev/docs). The harness needs the Herdr Core
  CLI, `hc`.
- `~/.local/bin` must be on `PATH`.

**Check:** `hc --version` prints a version (this kit was written against `hc 0.1.23`); `hc run --help` lists
`--outlive-parent`, `--label` and `--json`; `hc wait --help` lists `--children` and `--output`.

## 2. Claude Code, and Codex if wanted (the user)

- Claude Code installed and working.
- Codex CLI, optional: when it's installed, the lead uses it for the independent review before each merge (a
  second model); when it isn't, a fresh Claude subagent does the review. Nothing else needs it. Some organizations ship a managed `codex` that routes through a gateway: there,
  don't run `codex login`; `codex login status` may say "Not logged in" even when it works. The Check below is what
  counts.

**Check:** `claude -p "Reply with exactly: ok" < /dev/null` prints a line `ok` (banners around it are fine; without
`< /dev/null` it waits on stdin first). If Codex is installed,
`codex exec --sandbox read-only --skip-git-repo-check "Reply with exactly: ok" < /dev/null` prints a line `ok`
(its last line is a `codex resume` hint).

## 3. Add the kit and fill in `.harness.conf`

If `docs/harness/` isn't in the repo yet (`<kit-url>` is the clone URL of the kit's repository) (the README's Quick start usually adds it before you read this), add it
from the repo's main checkout, with a clean working tree:

```sh
git -C "$repo" subtree add --prefix=docs/harness <kit-url> main --squash
```

Then, either way:

```sh
cp "$repo/docs/harness/harness.conf" "$repo/.harness.conf"
```

Set `HARNESS_KIT_URL` in it to the `<kit-url>` you added the kit from: the installed copy keeps no remote, so
this is how a later update knows where to pull from.

`git subtree add` keeps the kit as ordinary files in the repo (no nested repository, nothing extra for anyone who
clones it) and makes later updates one command (README, "Getting and updating the kit"). Without access to that
repository, copy a checkout of it instead: `mkdir -p "$repo/docs" && cp -R "$kit" "$repo/docs/harness"`, leaving out
its `.git`.

Edit `"$repo/.harness.conf"`: keep the header comment, set each value from the table that differs from the kit's
default, and delete every line you leave at the default (`HARNESS_MAIN="main"` too, if the branch is `main`).
Never edit `docs/harness/harness.conf` itself: it holds the defaults, and an update would conflict with your edits.
Leave `HARNESS_WORKTREES`, `HARNESS_RUNS` and `HARNESS_MODEL` at their defaults unless the user asks; the worktree
folder must stay inside the repo.

**Check:** `sh -n "$repo/.harness.conf"` prints nothing, and
`for f in "$repo"/docs/harness/bin/*; do sh -n "$f"; done` prints nothing.

## 4. Git ignores, the pane rules, and a commit to main

1. Add to `"$repo/.gitignore"`, skipping lines already covered (change the paths if you changed
   `HARNESS_RUNS` / `HARNESS_WORKTREES`):

   ```
   /.runs/
   TASK.md
   /.claude/worktrees/
   /renders/
   ```

2. The pane rules:

   ```sh
   mkdir -p "$repo/docs/runs"
   cp "$repo/docs/harness/templates/pane-rules.md" "$repo/docs/runs/_common.md"
   ```

   If the repo has no shared instruction file yet and more than one coding agent works in it, consider the split
   Claude Code's docs recommend: the shared rules in `AGENTS.md` (Codex and Cursor read it directly), and a
   `CLAUDE.md` whose first line is `@AGENTS.md`, followed only by Claude-specific lines. Not a symlink: Claude's
   edit tools don't write through one.

   Delete the HTML comment at its top, then fill in its `<…>`: the full check, how to regenerate generated files
   (or say there are none), and the screenshot command. A repo with no UI has no shots: rewrite every sentence that
   mentions shots or screenshots (the Work bullet, the `READY` line, "Read first"), not just one line. Add a line for anything panes must know that the repo's own agent instructions
   (`CLAUDE.md` / `AGENTS.md`) don't already say.

3. Commit `.harness.conf`, `docs/runs/_common.md` and `.gitignore` (and `docs/harness/` if you copied it) to
   `HARNESS_MAIN`. Panes branch from main and
   read the rules there, so this must be on main before any pane starts. If the repo's rules say main only takes
   reviewed merges, do it their way and ask the user.

4. Trust the repo once, before the first pane. The hook in `.claude/settings.json` makes Claude Code ask "trust
   this folder?" the first time it opens the repo, and a pane waits at that prompt with nobody to answer it. Ask
   the user to run `claude` once in the main checkout and choose Yes; worktrees under it share that trust.
   If the repo has a `.mcp.json`, the same first run asks about its servers ("New MCP server found in this
   project"); a pane would stop at that prompt too. Answer it there, once: panes rarely need the repo's own
   server, so "continue without" is the usual answer. Claude Code keeps the choice in the main checkout's
   `.claude/settings.local.json` (`disabledMcpjsonServers` or `enabledMcpjsonServers`), which worktrees read, so
   no pane asks again (checked on atom63-design-system, Claude Code 2.1.337).

5. If `HARNESS_DECISIONS` or `HARNESS_ROADMAP` names a file that doesn't exist, create it with a title and one line
   saying what goes there, and commit it with the rest.

**Check:** `git -C "$repo" cat-file -e "main:docs/runs/_common.md"` (with your main branch) succeeds, and
`git -C "$repo" check-ignore -q TASK.md` succeeds.

## 5. Start the lead inside Herdr (the user)

The lead is a Claude Code session in a Herdr terminal, in the main checkout. Either open a terminal in the Herdr
app at `$repo` and run `claude`, or, from any shell:

```sh
hc run --bg --outlive-parent --name lead --cwd "$repo" -- claude
hc attach lead            # ctrl+\ detaches; the session keeps running
```

Continue this setup from inside that session (it can read this page again). If the session doing this setup is
already a Claude Code session in a Herdr terminal in the main checkout (`HC_TERMINAL_ID` is set and `pwd` is
`$repo`), it is the lead: skip this step.

**Check:** in the lead session, `echo "$HC_TERMINAL_ID"` prints a terminal id (e.g. `t12`).

## 6. Install the lead skill

```sh
mkdir -p "$repo/.claude/skills"
cp -R "$repo/docs/harness/skill/lead" "$repo/.claude/skills/lead"
```

For a repo with a user interface, also the screenshots-only reviewer (README, "UI review"). Its agent file goes in
`.claude/agents/`, also in a repo that builds `.claude/skills/` from `skills/`:

```sh
mkdir -p "$repo/.claude/agents"
cp -R "$repo/docs/harness/skill/ui-review" "$repo/.claude/skills/ui-review"
cp "$repo/docs/harness/skill/ui-review/agent.md" "$repo/.claude/agents/ui-reviewer.md"
```

Optional, if the user wants it: `/no-prose`, a manual-only skill for keeping the repo's rule docs short (README,
"Borrowed from pstack"):

```sh
cp -R "$repo/docs/harness/skill/no-prose" "$repo/.claude/skills/no-prose"
```

If the repo formats Markdown with Prettier, add `.claude/skills/no-prose/` and `docs/harness/skill/no-prose/` to
`.prettierignore` (they're upstream bytes). If the repo lists its skills somewhere (its `CLAUDE.md`, a skills index
a check verifies), add `lead` (and `no-prose`) there too, so its own checks pass. Restart Claude Code, or run `/reload-plugins`, so the skill loads.

If the repo builds `.claude/skills/` from its own `skills/` folder (it is gitignored, and a build such as
`skills-build` regenerates it and deletes what isn't in `skills/`), copy the kit's skill to `skills/lead` instead,
commit that, and run the build.

Commit `.claude/skills/lead/` (and `no-prose/`) to `HARNESS_MAIN`: panes branch from main and need it, and so does
anyone who clones the repo. `no-prose` is manual-only: it never shows up as a skill the agent picks by itself; the
user types `/no-prose`.

A skill added mid-session loads only after the user types `/reload-plugins` in that session (or restarts it). Text
sent from another terminal can't run a slash command, so don't wait on it: check from a fresh session instead.

**The guard hook** (recommended; needs Node). `bin/run-guard` is a Claude Code PreToolUse hook that refuses three
moves earlier runs made with the rule already written: `hc wait` / `hc events` behind a shell `&`, the lead
`cd`-ing into a pane's worktree, and a pane's Write / Edit outside its own worktree (README, "Pitfalls"). Add it to
the repo's `.claude/settings.json`, merged into any `hooks` already there:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|Write|Edit|MultiEdit|NotebookEdit",
        "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/docs/harness/bin/run-guard" }]
      }
    ]
  }
}
```

Commit it to `HARNESS_MAIN` with the skill, so panes get it too. Without Node on `PATH` it allows everything.

**Check:** `claude -p "List the names of the skills available to you, one per line" < /dev/null`, run in `$repo`,
includes `lead`. With the guard:
`printf '{"tool_name":"Bash","tool_input":{"command":"hc wait --children any &"},"cwd":"%s"}' "$repo" | "$repo/docs/harness/bin/run-guard"; echo "$?"`
prints the reason and `2`.

## 7. Doctor

```sh
cd "$repo" && docs/harness/bin/run-doctor --run-check
```

It checks git, Herdr, Claude, Codex, the ignores, that the kit and the rules are committed on main, the skill, the
settings, and runs the full check once on main.

**Check:** the last line is `doctor: ok` (`note` lines are fine). Fix each `PROBLEM` with the `FIX` it prints.

## 8. Smoke test

```sh
cd "$repo" && docs/harness/bin/run-smoke
```

It builds a throwaway repository in a temp folder, starts a pane there (a shell script, not Claude: it costs
nothing), waits for it through Herdr, checks that the merge script refuses a live pane, a wrong SHA and an
untracked file, relaunches the pane with `--resume`, merges, and confirms the result. Your repository isn't
touched.

**Check:** the last line is `smoke: ok`, and `hc ls --all` shows no `smoke-*` terminal.

## 9. The Inbox in the Herdr app (optional, the user's machine)

Only with the Herdr desktop app, and Node on `PATH`. Ask the user whether they want the side panel and a key:
both change their Herdr setup (README, "The Herdr app").

```sh
cd "$repo" && docs/harness/bin/run-herdr-ui --panel        # add --key cmd-shift-m if they want one
```

**Check:** each line it prints starts with `mod`, `layout` or `key`, with no `error:`; the tab bar shows
Files · Changes · Inbox. On every other machine the user works from, run the same command there.

## 10. First real run (with the user)

Confirm with the user first: this starts Claude Code sessions, which cost tokens.

1. Pick two small, independent items with the user (different files). Minutes each is fine for this first run:
   it tests the harness, not the work.
2. Ask the lead to "use the lead skill" for them. It writes `RUN.md`, a brief per pane, starts them with
   `run-pane`, watches, integrates one at a time and merges with `run-land`.
3. At close it writes the run's record with a retrospective; change this folder where the run showed it wrong.

The first pane is also the last setup check: the smoke test uses a dummy config, so `HARNESS_SETUP` in a fresh
worktree and `HARNESS_MODEL` are first proven here. Watch the first `run-pane` and its first minute.

## Troubleshooting

| Symptom                                                        | Fix                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `hc: command not found`                                        | `~/.local/bin` isn't on `PATH`, or Herdr isn't installed (step 1)                                       |
| `not inside a Herdr terminal`                                  | Step 5: the lead must run in a Herdr terminal                                                           |
| `run-pane: run from the main checkout`                         | `cd "$repo"`, not a worktree                                                                            |
| `run-pane: … isn't gitignored`                                 | Step 4.1                                                                                                |
| `run-pane: … already exists (a pane whose session ended …)`    | `docs/harness/bin/run-pane --resume <run> <pane>`                                                       |
| A pane stops at "Trust this folder?" or a permission prompt    | The user attaches (`hc attach <pane>`) and answers; never answer it with `hc send`                      |
| A pane can't find the repo's tools (`pnpm: command not found`) | `run-pane` passes the lead's `PATH`; start the lead from a shell that has them                          |
| `hc wait --children` reports nothing after the lead restarted  | The new lead isn't the panes' parent: take stock with `hc ls --all`, then `hc events --label run=<run>` |
| `codex exec` prints only its banner                            | It waited on stdin: add `< /dev/null`                                                                   |
| `run-land: … isn't on current main`                            | Ask the pane to rebase on main and report `READY` again                                                 |
| `run-land: Herdr terminal … is still live`                     | Save its evidence and `TASK.md`, then `hc kill <pane>`                                                  |
| `run-land: … uncommitted or untracked files`                   | The pane left work out of its commits: ask it to commit or delete it                                    |
| `run-land: merged as …, but cleanup is left to do`             | The merge happened; run the commands it lists                                                           |
