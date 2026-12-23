# Lead and panes: a portable harness for parallel agent work

One lead Claude Code session splits a batch of work, starts a full Claude Code session per piece (a **pane**), each
in its own git worktree, watches them, reviews what they finish, and merges one at a time. The user talks to the
lead and only has to judge what a machine can't.

## Quick start: put it in a repo

1. Install Herdr (from your organization's app catalog if it distributes it) and Claude Code. Codex is optional.
2. In Herdr, open a terminal in the repo's main checkout (a clean working tree) and start `claude`. In a folder
   Claude Code hasn't opened before, it first asks whether you trust it: answer that yourself.
3. Paste this, with `<kit-url>` replaced by the clone URL of this kit's repository:

   ```text
   Set up lead-harness in this repo. If docs/harness/ doesn't exist yet, add it first with
   git subtree add --prefix=docs/harness <kit-url> main --squash
   Then follow docs/harness/SETUP.md from the top: run each Check, stop and tell me if one fails, and ask me for
   the settings in its table before step 3.
   ```

The agent asks you six settings (the repo's check command, worktree setup, which files only you may approve, where
decisions go…), gives you any install or login command to run yourself, and finishes with `run-doctor` and
`run-smoke`. Then ask it to "use the lead skill" for two small, independent pieces of work: a test run of the harness, the
one exception to "an hour or more" below.

Updating a repo that already has it: "Getting and updating the kit" below.

## What's in it

This folder is self-contained (the repo it lives in can take it as a `git subtree`); nothing in it depends on the
repo it came from. It holds:

| Path              | What                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`       | this guide: what the harness is and how a run goes                                                                                          |
| `SETUP.md`        | step-by-step setup for an agent, with a check after each step                                                                               |
| `harness.conf`    | the defaults; a repo's own values go in `.harness.conf` at its root (check, worktree setup, after-merge install, main branch, merge policy) |
| `bin/run-pane`    | start a pane (worktree and branch from main, `TASK.md`, Claude Code in Herdr); `--resume` relaunches one                                    |
| `bin/run-land` | runs the repo's check in the branch's worktree, then fast-forward merges it; refuses a failing check, a live pane, a moved head, a stale base, untracked files, a land already in progress, main moving during the check |
| `bin/run-board`   | every checkout, its Herdr state and changed files, and overlaps                                                                             |
| `bin/run-guard`   | a Claude Code hook (`hooks/guard.mjs`, tested): refuses `hc wait … &`, the lead's `cd` into a worktree, a pane's edit outside its worktree |
| `bin/run-herdr-ui` | installs the Herdr app pieces on this machine: the Inbox panel and Message a session (`--panel`, `--key`) |
| `herdr-app/`       | those Herdr app mods (`lead-inbox`, `say`) and their installer, with tests (`node --test`)               |
| `bin/run-agreement` | how often the user's answer was the lead's draft, by kind of card (`--lint`: waiting cards with no draft); Node |
| `bin/run-say`     | you, to any session: pick a live agent terminal from a list (or name it), type a message; it arrives as `User: …`                           |
| `bin/run-doctor`  | checks the machine and repo; `doctor: ok` or PROBLEM / FIX                                                                                  |
| `bin/run-canvas`  | at close, the run record as an Obsidian board (`<run>.canvas`) in `HARNESS_CANVAS_DIR`; optional, needs Node |
| `preview/`        | optional: branch previews on your own machine, served to your tailnet, so the hosting platform only builds production ([preview/README.md](preview/README.md)) |
| `bin/run-smoke`   | end-to-end check of the mechanics in a throwaway repo (no Claude, no cost)                                                                  |
| `skill/lead/`     | the lead's Claude Code skill, copied into `.claude/skills/lead`                                                                             |
| `skill/no-prose/` | optional, manual `/no-prose`: moves enforceable rules into checks, prunes the rest; with `eval.md`, the blinded-eval guide                  |
| `skill/ui-review/` | an independent reviewer that sees only the screenshots; `bin/ui-review` writes its prompt, checks its answer and counts the trial ([below](#ui-review-on-trial)); Node |
| `templates/`      | `RUN.md`, `pane-task.md`, `pane-rules.md`, `review.md`, `inbox.md`                                                                                      |

The scripts need only POSIX `sh`, `git` and Herdr Core (the optional guard hook and the Herdr app mods need Node).

- Version in `VERSION`, changes in `CHANGELOG.md`. Source: the repository this kit is cloned from (`<kit-url>` below;
  `git remote get-url origin` in a checkout). Revise it from each run's retrospective.
- Origin: Jonathan Moore's lead-and-panes process for prototypes, changed where a monorepo and a newer Herdr needed it (see
  [What changed from the original](#what-changed-from-the-original)).

## When to use it

Use it for **two to three independent pieces of work, each an hour or more**, that touch different files: a data
module, a component pass, a set of fixes. Below that, one session is cheaper. Above three panes, the lead's review
becomes the bottleneck and the cost grows fast (see [Cost](#cost)).

Don't use it when the pieces share most of their files, when the direction isn't settled (decide first), or when
the work is mostly taste (the user's attention, not agent time, is the limit).

## Requirements

| Need                                              | Used for                                          | Notes                                                                                     |
| ------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Herdr Core (`hc`, here installed as `herdr-core`) | starting, reading, messaging and waiting on panes | the lead must itself run inside Herdr, so panes become its children                       |
| Claude Code                                       | lead and panes                                    | panes start with `--permission-mode auto`; pick the model per pane                        |
| git worktrees                                     | one checkout per pane                             | worktrees live inside the repo (e.g. `.claude/worktrees/`) so tools and permissions apply |
| A full check command                              | the gate before any merge                         | typecheck, lint, tests, format: whatever "safe to merge" means in the repo                |
| A fast-forward-only merge script                  | landing                                           | refuses a dirty main, removes the worktree and branch after                               |
| Codex CLI (optional: used if installed)           | the independent review, by a second model         | otherwise a fresh Claude subagent does it                                                 |
| A screenshot command (for UI repos)               | before / after evidence                           | anything that writes a PNG of a URL at a given width                                      |

## Roles

- **User**: talks to the lead. May attach to any pane (`hc attach <pane>`) to watch or steer it. Decides taste,
  names users see, new rules, and every merge that changes what a person sees.
- **Lead**: one session in the **main checkout**. It never develops there; it coordinates, records, reviews and
  merges (a fast-forward merge has to run from main anyway).
- **Pane**: one session per item, started by the lead, in its own worktree and branch from `main`. Owns the paths
  its brief names. **One pane, one item**: after it merges, the next item gets a fresh pane (fresh context too).
- **Subagent**: short jobs through the Agent tool (lookups, code search, an image-only design critic). Never a long
  build.
- **Reviewer**: reads a pane's diff before it merges, read-only, given the diff and the files to check, never the
  author's reasoning. `HARNESS_REVIEW` picks it: Codex when the machine has it (a second model, the default), or a
  fresh Claude subagent.

## Files

```
<main>/.runs/<date>-<slug>/        live run state: gitignored, outside every worktree, so it survives merges
  RUN.md                          brief, "For you", panes table, the user's words, lead log, Later, Handoff
  evidence/<pane>/                before / after shots, Codex reviews, the pane's final TASK.md
docs/runs/_common.md               the pane rules, committed to main before any pane starts
docs/runs/<date>-<slug>.md         the run's record, written and merged at close
<worktree>/TASK.md                 the pane's brief and claim (gitignored): goal, owned paths, done, shots,
                                   ## Steers, ## Handoff (a running checkpoint)
```

Templates: [`RUN.md`](templates/RUN.md), [`pane-task.md`](templates/pane-task.md) (becomes each worktree's `TASK.md`), [`pane-rules.md`](templates/pane-rules.md)
(becomes `docs/runs/_common.md`), [`review.md`](templates/review.md) (review and re-review prompts).

Two rules keep this small: **decisions land at once** (into the repo's decision log or roadmap, on a short docs
branch, not at the end of the run), and **live state never goes in git** (it changes every few minutes and would
make every pane's branch conflict).

## The run

### 1. Kickoff

1. Check what else is in flight (open worktrees, their claimed files). Report overlaps to the user before starting.
2. Create `.runs/<slug>/RUN.md` from the template. Write the brief and one section per pane.
3. **Fix each pane's owned paths against the code**, not the plan: open the files. In the pilot the plan put a
   fix in the app, but the code lived in a shared package; a second item needed a design decision nobody had
   noticed. Both were caught here, before any pane started.
4. Any file two panes must both touch: say who owns it, or, if it's generated, that both regenerate it on
   conflict.
5. A decision the user must make before a pane can start (taste, density, a name users see): ask it now, with
   rendered options if it's visual. The lead settles the rest and logs it.
6. A shared contract (types, an interface) several panes need goes first, as its own small branch, merged before
   they start.

### 2. Start a pane

Write the brief to `.runs/<run>/<pane>.task.md` (from `templates/pane-task.md`), then, from the main checkout:

```sh
docs/harness/bin/run-pane <run> <pane>
```

It makes the worktree and branch from `main`, copies the brief to `TASK.md`, runs `HARNESS_SETUP`, and starts
Claude Code in a labeled Herdr terminal that outlives the lead (the reasons are in [Pitfalls](#pitfalls-found-so-far)).
Label a session you started by hand the same way: `hc label <terminal> branch=<branch>`.

- Record the `hc` id, branch and path in `RUN.md`.
- Check the pane came up (`hc read <pane>`): no trust prompt, the right branch, auto mode on.

### 3. Watch

Run `hc wait --children any --timeout <s> --json` in the background (in Claude Code: Bash with
`run_in_background`, never a shell `&`, or no notification arrives). Re-arm after every result:

| Result            | What it means               | Do                                                                                                                                        |
| ----------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `status: done`    | a pane's turn ended         | `hc read <pane>`, take its last status line, act on it                                                                                    |
| `status: blocked` | usually a permission prompt | ask the user to attach; don't answer it with `hc send`                                                                                    |
| `reason: exit`    | the pane's process ended    | if you killed it, nothing; else check its branch and dirty files, then `run-pane --resume <run> <pane>` (same worktree, from its Handoff) |
| `reason: message` | the user typed to the lead  | log it in `RUN.md` before routing it                                                                                                      |
| timeout           | nothing happened            | re-arm                                                                                                                                    |

Reply to a pane with `hc send <pane> "<text>"`. Start every lead message with `Lead:` so the pane can tell it
from the user.

The user can talk to any session without switching to it: `run-say` lists the live agent terminals (name, agent,
branch label, status), takes a number or a name and one line, waits for a working session to stop (`--now` skips
that), and sends it as `User: …`, which a pane files under `## Steers`. It never types into a session waiting on
a dialog: attach and answer it yourself. `run-say <terminal> <message>` sends in one line. It's for the person; the
lead keeps using `hc send` with `Lead:`.

### 4. Integrate, one pane at a time

A pane's `READY <sha>` puts it in the queue. Take them one by one:

1. **Same SHA, clean, current.** The branch head is the reported SHA, the worktree is clean, and `main` is an
   ancestor. If `main` moved, `hc send` the pane to rebase, rerun the check and its shots, and report again.
   Whether an earlier review still holds after a rebase, and how much to re-review after fixes: the one rule is in
   [`templates/review.md`](templates/review.md) ("When a verdict still holds").
2. **Scope.** `git diff --stat main...<sha>`: every file is in the owned paths (or was approved mid-run and
   added to `TASK.md`).
3. **Evidence.** Copy the before / after shots into `evidence/<pane>/`. The two sets must list the same files.
   If bytes differ, measure, don't eyeball: per image, the maximum per-pixel difference and the share of pixels
   above a threshold (ffmpeg `blend=difference` + `signalstats`). In the pilot, 13 of 132 "changed" shots were
   1/255 antialiasing and a video frame, which only a measurement could show.
4. **Independent review** with the strict prompt ([template](templates/review.md)): the reviewer `HARNESS_REVIEW`
   names; by default Codex if it's installed, else a fresh Claude subagent with the same prompt (a different model catches more; a fresh context still helps). Always for a branch the
   lead will merge itself; for others when it's more than a few lines of code. After fixes, re-review as
   `templates/review.md` says (at most one re-review per item).
5. **UI review** (`skill/ui-review/`, an image-only subagent) when the change is visible. On trial: see [UI review](#ui-review-on-trial).
6. **The landing rule.** The lead merges without asking when the full check passes, nothing a person sees changes
   (step 3 found no difference) or the user moved merges to "act, then report" (§5), and the branch touches no
   `HARNESS_USER_FILES`. The lead's own records never need a card, and some merges always do: `skill/lead/` §4
   step 7 has both lists. Everything else goes under "For you" in `RUN.md` with the SHA and the images.
7. **Merge.** Head still the reviewed SHA and the pane idle (`hc get <pane>`); any new commit or user steer clears
   `READY`. Copy `TASK.md` into `evidence/<pane>/`, `hc kill <pane>`, then
   `docs/harness/bin/run-land <pane> <sha>` from main (it checks the SHA and runs the full check). Commit the
   outcome (roadmap line, decisions, Open questions the pane found) on main once per batch: outcome lines added in
   two pane branches conflict on the second land. With `HARNESS_LAND=pr`, `run-land` opens a pull request with
   auto-merge instead, and `run-land --finish <pane>` cleans up once it merged (SETUP, `HARNESS_LAND`).
8. Tell the remaining panes `main` moved.

### 5. What the user judges

When a merge waits for the user, they judge three things and nothing else:

1. **Does it do what was asked?**
2. **Is every visible change one they like?** Bring before / after images, cropped to what changed, and open
   them where the user looks (a folder in Finder beats one file in Preview). **Render every option you raise**:
   "a fade at the edge would hint that it scrolls" got no answer until it was a picture next to the hard cut.
3. **Are the new rules and names ones they agree with?** Say them plainly: "controls on one size rung share
   Button's height", "descriptions use `text-meta`".

Correctness is the tests' and the reviewer's job, not the user's. Say so, so they don't feel they must read the diff.

**Where it waits: the inbox.** Every question for the user (a merge, a pick, a cost, a reflect proposal, a pane's
`BLOCKED` only they can answer) is a card in `.runs/inbox.md` (`templates/inbox.md`), with a **draft**: the answer
the lead recommends, written as the user would send it. The Herdr app's Inbox panel shows the open cards; the
user presses Send, or edits the draft first, or comments so the lead redrafts, or closes the card (Done: handled
it themselves; Drop: not doing it). The panel sets the card's status, logs what was sent, and tells the
recipient with `hc send`: `User: [l4] Land website-nav at 3f2a1c.` So the usual answer is one press, the lead's
chat stays short ("l4 in the inbox"), and the file keeps what was asked and answered. Without the panel the file
still works: the user edits it and tells the lead.

**How to report to the user** (adapted from pstack's `ketchup`), every time something waits on them or a merge
landed:

- The first line says what waits on them, or "nothing".
- Pictures first, opened as a folder in Finder, before any text about them.
- Each call is one bullet: the call, the lead's pick, what changes for people, the evidence, the risk (even when
  it's low: "low risk: only the colors change").
- A choice between options: each option's image, with its gain and cost under it.
- No SHAs, paths or test counts unless the user needs one to act. Never call something done that still waits on
  the user. Write in the user's language.

**Act, then report.** Every card carries the lead's draft and the panel logs what the user sent, so the inbox is a
record of how often the lead's call was the user's. `bin/run-agreement` counts it by kind of card (merge, pick,
reflect, other): as drafted (the draft, part of it, or a plain yes), added (the draft plus the user's own words),
different, and the cards it can't count (closed unsent, no answer logged, no draft). It reads one inbox, a repo,
or a folder of repos, and prints the cards that weren't answered as drafted: each is a correction worth reading.

A kind the user agreed with at 90% or more, over at least 10 answered cards, can move from "ask first" to "act,
then report" once it also holds up blind. The user saw each draft before answering, so the share is anchored; the
lead backtests the kind with atom63/harness `decision-shadow-run`, where an agent predicts the user's past decisions
without seeing them (on the atom63 design system: drafts 42 of 42, blind 66–72%). Then the user says so (their words go in `HARNESS_DECISIONS`) and the kind goes in
`HARNESS_ACT_THEN_REPORT`. Then the lead acts on its own pick and sends the card after, with the same images: "Landed
<pane>: keep or revert?", "Picked B: keep or switch?". Those answers keep the count going, and a kind whose
share falls under 90% goes back to "ask first". `HARNESS_USER_FILES` and the always-ask list (`skill/lead/` §4 step 7:
production, publishing, spending, unrecoverable deletes, permissions, a new product or design direction) stay
ask-first whatever the count. The lead runs the count at every close (`skill/lead/` §6).

### 6. Critique round

At most one per round of work: a fresh image-only critic, a scorecard, P1 / P2 / P3, a keep list. The lead maps
findings to panes; P3s go on one Later line.

#### UI review (on trial)

`skill/ui-review/` works with or without a run: a single session or a cloud thread uses it the same way. One Sonnet
subagent sees one to four screenshots and one line on what the screen is for, and scores the four criteria of the
design system's craft rubric that a still image can show: grouping, hierarchy, spacing rhythm and alignment. The
rubric is read from the design system at run time, never copied here.

Each round leaves a line in the pull request's body, with its token count, and the user's verdict goes beside it.
`node docs/harness/bin/ui-review report <owner/repo> ...` counts them. The rule for keeping it, set before the first
real pull request: decide at 8 pull requests with a verdict, or on 2027-01-20, whichever comes first.

- **Keep** when it caught at least 2 real problems and raised no more false alarms than it caught.
- **Remove** otherwise. With fewer than 4 verdicts by that date there isn't enough to decide on: say so and ask.

First test (2026-12-23), three versions of one debug panel (atom63-vite #678), reviewers blind to which was which:

| Reviewer | First version, which the user rejected | Second version | Third version |
| --- | --- | --- | --- |
| Sonnet | grouping 1 (2 of 2 runs) | grouping 3 | grouping 3 (2 of 2 runs) |
| Haiku | grouping 1 | not run | grouping 1, wrongly: the color key already had its own row |

About 60,000 tokens and 15 to 21 seconds a round for the three Sonnet runs whose count was read, in a session with many connectors,
as an `Explore` subagent. The `ui-reviewer` agent has only the Read tool, so it should cost less; not measured yet.
The reviewer finds what the rubric describes and little more: with the rubric as it was before the grouping criterion
(atom63-design-system #958), Sonnet passed the rejected version (one run). That criterion was written after this very
panel, so the test doesn't show that the reviewer finds problems nobody has described. When the user rejects a
screen it passed, the usual fix is a rubric criterion, not a longer prompt.

### 7. Handoffs

- **Pane:** `## Handoff` in `TASK.md` after every real commit (done, left, traps). It's how a restarted pane
  resumes and how the next pane on the same area starts.
- **Lead:** at about 40% context, `## Handoff` in `RUN.md`: panes with `hc` ids, state, queue, open steers. A new
  lead isn't the panes' parent, so it takes stock first (`hc ls --all --json`, `hc get` each, the open
  worktrees, each Handoff) and then follows `hc events --label run=<slug>`; events only report changes after
  it subscribes.

### 8. Close

Every pane merged or parked (a parked worktree stays, and the roadmap says so). Write `docs/runs/<slug>.md`:
`RUN.md` minus live state, plus a retrospective (what broke, what it cost, what to change in this guide). Merge it
without asking: it is the lead's own record. Keep `docs/runs/` out of `HARNESS_USER_FILES`, and list
`docs/runs/_common.md`, the pane rules, instead. Changes to this guide go to its own repository
as a patch, not into the repo's copy (see "Getting and updating the kit").

## The Herdr app: Inbox and Message a session (optional)

The harness runs on Herdr Core (`hc`) alone. With the Herdr desktop app, `bin/run-herdr-ui` adds two mods,
installed per machine from `herdr-app/` (the kit is their source; run it again after a kit update):

- **Inbox** (`lead-inbox`): the cards above, for every repo a live terminal is in, on this machine or another one
  Herdr reaches (`hc machine ls`; read every 5 s while the window shows, written on that machine), plus the
  run's live panes, laid out like a threads list: two tabs over a search box. Images shows each card's pictures
  under its title (New until you open the card); Cards has foldable groups (Needs you, Waiting, Panes, Resolved, and Repos: each repo it reads, its lead (by session title) and what its inbox holds, "no lead yet" / "is gone" / "has no agent" in the working colour, and how many terminals are in folders without the harness; open while nothing needs you), one row per card with a status mark,
  its title, a one-line gist and an unread dot; the picked card unfolds under its row. Its sender links to the pane,
  and a pane shows the cards it waits on you for. Done and Drop wait 5 s with Undo (u) before anything is sent. A card's `images:` show as thumbnails; one opens a viewer window (←/→, the whole image, Open
  in the system viewer). Herdr draws images only from its own folder, so they're copied to
  `<app home>/cache/lead-inbox/` by content (safe to delete; it fills again). Keys: ↑/↓, enter send, e edit, c comment, d done, x drop, u undo, / search; cmd+enter sends from a text box.
- **Message a session** (`say`): pick any agent (shown or a background pane) and send it one line, as
  `User: …`. A session waiting on a dialog is refused; answer it yourself. `bin/run-say` is the same from a
  shell.

```sh
docs/harness/bin/run-herdr-ui                          # the two mods (command palette: "Lead inbox", "Message a session…")
docs/harness/bin/run-herdr-ui --panel                  # and the Inbox beside Files and Changes, with a badge
docs/harness/bin/run-herdr-ui --panel --key cmd-shift-m    # and a key for Message a session
docs/harness/bin/run-herdr-ui --panel --refresh        # after a Herdr update
```

`--panel` clones Herdr's main layout as `main-inbox`, its tab bar (`sheet-tabs`) as `inbox-tabs` and its sidebar
(`sheet-side`) as `inbox-side`, adds the Inbox, and switches to it. In that sidebar, an agent whose row would read
as its tab's number ("1", e.g. several sessions split in one tab with no topic title) shows its pane's name
instead, when the pane has one (`pane.rename`); a session's own title (Claude Code's topic, or `/rename`) still
wins. Back to Herdr's own layout: `herdr-app do layout.switch '{"name":"main"}'`. Clones get no Herdr updates,
so after one, `--refresh` re-clones the tab bar and the sidebar from the new version; when Herdr changed a passage the patch
needs, it stops and says which, and the Inbox still opens from the palette. `--key` edits `keys.json`, which
makes that file the user's: Herdr stops adding new default shortcuts to it. Both are the user's call. It replaces only the mod folders it installed (each has a `.lead-harness` file); a
`lead-inbox` or `say` of someone else's is refused unless `--force`.

**Sessions outside a run.** Any agent session in the repo can use the inbox for its own questions: a card with
`to:` its own terminal (`$HC_TERMINAL_ID`), the answer arriving as `User: [<id>] …`. To make that the rule, add a
line to the repo's agent instructions (e.g. `AGENTS.md`): "A decision you need from the user is a card in
`.runs/inbox.md` (`docs/harness/templates/inbox.md`), `to:` your terminal, with a draft they can send as it is."

## Several machines (optional)

A lead and its panes run on one machine. Using more than one machine depends on whether they can reach each
other over SSH.

- **Machines that can reach each other over SSH**: Herdr can add a machine (`hc machine add <ssh target>`) and start
  terminals on it (`hc run --on <machine>`). The scripts don't drive worktrees on another machine yet, so a lead
  still runs its own panes locally; remote panes would be a change to `run-pane` and `run-land`.
- **When SSH between them isn't available**: give each machine its own clone and its own lead, and let the git
  remote be the only link between them.
  - Set `HARNESS_PUSH_URL` on each. Before merging, `run-land` checks that the local main already has every commit
    the remote main has; if not, it refuses and says to pull first (then rebase the branch and land again). After
    merging, it pushes.
  - At kickoff, the lead pulls main from that URL (`git pull --ff-only <url> main`).
  - Give each machine different work, so two runs never claim the same files; each keeps its own `RUN.md`.
  - Offline, `run-land --offline` skips the remote check and the push; push later.

## Pitfalls found so far

From the first pilot. Each one is already handled above or in the templates; listed so a port doesn't
reintroduce them.

| Pitfall                                                                                                                                                                      | Fix                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A pane ends its turn at a progress line and sits idle ("carry on without waiting" doesn't happen by itself)                                                                  | Pane rules: end the turn only at `READY`, `BLOCKED` or `STEER`; `DONE` is a line mid-turn                                                                                    |
| `hc run` panes didn't have the repo's package manager on `PATH`                                                                                                              | Put the PATH it needs in the pane's launch command or `TASK.md`                                                                                                              |
| A pane branch created from the lead's worktree inherits the lead's commits                                                                                                   | `git worktree add … -b <pane> main`, explicitly                                                                                                                              |
| A fast-forward merge carries whatever the pane committed after `READY`                                                                                                       | Pane stops at `READY`; merge checks head == reviewed SHA                                                                                                                     |
| Merging removes the worktree, so shots and the brief inside it vanish                                                                                                        | Copy evidence and `TASK.md` out before the kill                                                                                                                              |
| Panes die when the lead restarts                                                                                                                                             | `--outlive-parent`                                                                                                                                                           |
| After a lead restart the new lead isn't the panes' parent, so `hc wait --children` sees nothing (seen in the pilot: the lead came back as a new terminal, the pane lived on) | Take stock with `hc ls --all`, then `hc events --label run=<slug>`                                                                                                           |
| A lead restart also kills its background `hc wait` (`jobs SIGHUPed`); the panes don't notice                                                                                 | The new lead re-arms its watch after taking stock                                                                                                                            |
| Shell `&` in a tool call leaves a wait nobody hears (again in a later run, with the rule already written)                                                                   | Background it through the harness, re-arm after each result; `run-guard` refuses `hc wait … &`                                                                              |
| `codex exec` waits on stdin when run from a tool and prints only its banner                                                                                                  | Run it with `< /dev/null`                                                                                                                                                    |
| Screenshots only prove what they show (an empty content folder means every page is a 404)                                                                                    | Say what the shots can't prove; let tests carry it                                                                                                                           |
| A session started by hand (not by `run-pane`) has no name, so the board showed its worktree as unattended                                                                    | `run-pane` labels every pane `branch=<branch>`; label a hand-started one with `hc label <terminal> branch=<branch>`; the board lists live agent terminals no worktree claims |
| `hc wait --output` sometimes returned before the line it waited for was on screen                                                                                            | Poll `hc read`, bounded (the smoke test does)                                                                                                                                |
| A repo that gitignores `TASK.md` also ignores a template with that name                                                                                                      | Keep the template as `pane-task.md`                                                                                                                                          |
| Two panes claim one generated file                                                                                                                                           | Both regenerate on conflict, never hand-edit                                                                                                                                 |
| The lead's shell `cd` persists between tool calls, so a later `run-land` or `run-pane` runs from the wrong folder | Never `cd` away from the main checkout; `git -C <worktree>` and absolute paths; `run-guard` refuses the lead's `cd` into a worktree |
| A pane made its "before" shots by checking `main`'s files out into its worktree and lost an edit; another wrote into the main checkout by a relative path | "Before" shots from the main checkout, read-only (pane rules); `run-guard` refuses a pane's Write / Edit outside its worktree |
| Two lands raced: another session landed while the check ran, and the land was refused after minutes of checking | `run-land` lands one at a time (a lock in the git dir, refused at once), and says so when main moved during the check |
| A Codex review prints its whole transcript (up to 220 KB); reading it fills the lead's context | `codex exec -o <summary file>`; read only that |
| Review rounds never end: each pass finds new edge cases                                                                                                                      | Two rounds, then `test.todo` with the counterexample                                                                                                                         |

What the reviews caught in the pilot, as a reason to keep them: a refactor that was meant to change nothing
exported an empty-named size at the default dimensions; property tests that generated 3 changed params in 10,000
cases (a mutation dropping all changed params still passed); a copied shell command that broke on an empty
argument; a parser that read comments as code. None of these showed in a screenshot.

## Cost

Pilot, three items: three Opus panes at 10–16% context each; five Codex reviews of pane branches, 64k–113k tokens each (about 420k in all); lead context grew with every review read in full (read the summary block, keep the full text in
`evidence/`). Budget the reviews: one per item plus at most one re-review.

## Getting and updating the kit

The kit lives in its own repository (`<kit-url>`); a repo keeps a copy in `docs/harness/`.

```sh
# add it (SETUP.md step 3)
git subtree add  --prefix=docs/harness <kit-url> main --squash
# update it later: pull, copy the skills again, check
git subtree pull --prefix=docs/harness "$HARNESS_KIT_URL" main --squash   # the URL kept in .harness.conf
cp -R docs/harness/skill/lead/. .claude/skills/lead/        # and no-prose, if installed
docs/harness/bin/run-doctor && docs/harness/bin/run-smoke
```

`run-doctor` says when the copy is behind the kit's main. Read `CHANGELOG.md` before updating: a version can ask for a step (moving settings, a new ignore line). Change the
kit in its own repository, not in a repo's copy: a local edit makes the next pull conflict. A fix found while
using it goes back as a change to the kit's repository, then every repo pulls it.

## Porting checklist

[`SETUP.md`](SETUP.md) walks an agent through all of this, with checks. In short, the repo provides:

- [ ] A **full check** command that means "safe to merge" (`HARNESS_CHECK` in `.harness.conf`).
- [ ] A **setup** step for a fresh worktree, and what to run after a merge changes dependencies (`HARNESS_SETUP`,
      `HARNESS_AFTER_LAND`).
- [ ] `.harness.conf` at the repo root, from the kit's `harness.conf`.
- [ ] `.runs/`, `TASK.md` and the worktree folder in `.gitignore`.
- [ ] `docs/runs/_common.md` from [`templates/pane-rules.md`](templates/pane-rules.md), filled in, on main **before**
      the first pane starts (panes branch from main and must be able to read it).
- [ ] The repo's **decision log and roadmap** (or equivalent) named in `RUN.md`, so decisions land at once.
- [ ] For UI repos: a **screenshot command** and the pages each kind of change should be shot on.
- [ ] The **landing rule**: which files always need the user (taste, tokens, agent config).

The merge script, the board, the doctor and the smoke test come with the folder (`bin/`). A repo that already has
its own land, board or setup commands can keep them; the guide only needs their behavior.

## Borrowed from pstack

pstack (poteto's skill pack for Cursor, `cursor/plugins` `pstack/`, MIT) was surveyed on 2026-12-04. The harness
takes these ideas, not the plugin:

| Idea                                                                                                                                               | Where it lives here                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| A review finding counts only if a run proves it; pre-existing problems don't block; name and prove what the change is safe because of              | `templates/review.md` (from `interrogate`, `blast-radius`)        |
| Report to the user: what waits on them first, pictures first, one bullet per call with pick / change / evidence / risk                             | [§5](#5-what-the-user-judges) (from `ketchup`)                    |
| At close, turn corrections into the highest fix that works: a check, then a skill edit, then prose; the user accepts each                          | `skill/lead/` §6 (from `reflect`, `correct`)                      |
| A verdict can survive a clean rebase (no conflicts, main didn't touch the branch's files, `git patch-id` unchanged); re-review is sized to the fix | [§4](#4-integrate-one-pane-at-a-time) step 1 (from `autopilot-*`) |
| Settle an experiment-shaped fork by building it; after two failed fixes on one premise, test the premise                                           | `templates/pane-rules.md`, `skill/lead/` §5                       |
| `/no-prose`: rule docs shrink to what checks can't enforce; surviving text has to earn its place in a blinded eval                                 | `skill/no-prose/` (vendored, manual-only, with recorded changes)  |

Which to reach for: the same mistake keeps coming back → the reflect step (make it a check). The rule docs keep
growing → `/no-prose` (subtract). Not taken: `poteto-mode` and its playbooks (a GitHub PR flow, autonomy without
asking), anything that requires a second vendor's model (the reviewer here is Codex if installed, else a fresh
subagent), `unslop`, and `setup-pstack` (writes a global rule).

`skill/no-prose/` holds upstream bytes (commit aa9d1df, 2026-12-04) except three edits in `SKILL.md`: it points at
`encode-lessons.md` (a copied pstack principle) and the local `eval.md` instead of pstack paths, it asks for a cost
quote and the user's OK before any ablation run, and its judge is Codex if installed, else a fresh Claude subagent.
`eval.md` is written for this kit, adapted from pstack's eval playbook. Keep it Prettier-ignored in a repo that
formats Markdown, so updates diff against upstream.

## Related: remote orchestrators

Some teams have orchestrators that run each implementer on its own remote machine and deliver through pull
requests, with CI and review tracking. Use one of those for engineering work in large repos with a PR flow. This
harness is for the other case: a local repository, local merges, and a user who judges visual work.

## Command reference

```sh
hc ls --table                         # terminals, parents, status
hc read <pane>                        # its screen and history; the last line is its status
hc send <pane> "Lead: …"              # type into it and press enter
hc get <pane>                         # state (live / done / exit), status, parent
hc wait --children any --timeout 900 --json   # next news from any child
hc events --label run=<slug>          # stream changes (a new lead uses this)
hc attach <pane>                      # the user, to steer a pane directly (ctrl+\ detaches)
docs/harness/bin/run-say               # the user, to message any session from a list (as User: …)
hc kill <pane>                        # before merging its branch
docs/harness/bin/run-herdr-ui --panel  # this machine: the Inbox beside Files / Changes
node docs/harness/bin/run-agreement ~/Projects  # how often answers were the lead's draft, by kind, every repo

codex exec --sandbox read-only -C <worktree> '<prompt>' < /dev/null
```

## What changed from the original

| Original (one prototype per repo)           | Here                                                                |
| ------------------------------------------- | ------------------------------------------------------------------- |
| All panes in one checkout, one git index    | One worktree and branch per pane; no shared index                   |
| A todo-board file, a polling monitor script | `hc wait` / `hc events`; the board is derived from git              |
| A dozen process files per project           | One live `RUN.md` plus one `TASK.md` per pane                       |
| Docs committed as the run goes              | Live state outside git; decisions land at once; one record at close |
| Panes keep going to their queued item       | A pane stops at `READY`; the next item gets a fresh pane            |
| A design critic per round                   | Also a second-model code review per merge, and measured image diffs |
