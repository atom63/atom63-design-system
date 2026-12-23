# Changelog

The kit's source is its own repository. A repo that uses it keeps a copy in
`docs/harness/` and updates it with `git subtree pull` (README, "Getting and updating the kit"). `VERSION` holds the
number below.

## 4.35 (2026-12-23)

- `skill/ui-review/`, on trial: before the user sees a visible change, a fresh Sonnet subagent scores its screenshots
  against the design system's craft rubric, blind to the code and the conversation. One round a pull request, a second
  only after a fix. `bin/ui-review` writes the prompt, checks the answer and prints the record for the pull request's
  body; `report` counts catches, false alarms, misses and tokens. Tests in `tests/ui-review.test.mjs`. The keep-or-remove rule is in README
  §6, "UI review (on trial)". It replaces the lead's unspecified image-only critic (`skill/lead/` §4 step 6).
- After updating, copy `skill/ui-review` like the lead skill, and its `agent.md` to `.claude/agents/ui-reviewer.md`
  (SETUP step 6).

## 4.33 (2026-12-23)

- Who merges, in one place (`skill/lead/` §4 step 7). The lead's own records (a run record, a roadmap outcome line,
  the user's answer copied to the decision log) merge without a card. An always-ask list holds whatever
  `HARNESS_ACT_THEN_REPORT` says: production, publishing, spending, unrecoverable deletes, permissions, and a
  product or design direction the brief didn't set.
- `run-doctor` reports a `HARNESS_USER_FILES` that holds `docs/runs/`: it made every run record wait for the user.
  Name `docs/runs/_common.md` (the pane rules) instead. Test in `tests/run-doctor-kit.test.sh`.
- After updating, a repo with `docs/runs/` in `HARNESS_USER_FILES` must change that line, or `run-doctor` fails.

## 4.32 (2026-12-22)

- Kickoff: the lead picks the items from the user's request, says the split and starts, instead of waiting for it to be
  agreed. Before a pane starts, only design direction, product scope and names users see go to the user; the lead
  settles internal names, the approach and the order, and logs them. Merge and pick cards are unchanged.
- `HARNESS_MODEL` defaults to `claude-opus-5-6`. A repo that sets its own value in `.harness.conf` keeps it.

## 4.31 (2026-12-22)

- `preview/serve.mjs`: `PREVIEW_HOME` (a URL) redirects the index page to a page of your own that shows the same list, for
  a machine with several local sites in one design. Unset, nothing changes, and `/index` always shows the built-in page.

## 4.30 (2026-12-22)

- `preview/serve.mjs`: the index names each preview by branch, with the repo, the app and the time in the reader's own
  time zone, and follows light or dark. `/hub.json` on the index port gives the same list as JSON
  (`{"recent": [{title, note, port, time}]}`), for a page that gathers several local sites. Test in
  `tests/preview.test.mjs`.

## 4.29 (2026-12-22)

- `preview/serve.mjs`: `PREVIEW_REDIRECTS` (`<prefix>=<url>`, space-separated) sends a file the build doesn't hold
  under one of those prefixes to the bucket with a 302, as the hosting platform's rewrites do in production. Found on
  atom63-vite's first preview, whose portfolio images live in R2 and showed as broken. Preview README "Media", plist
  template, test in `tests/preview.test.mjs`.

## 4.28 (2026-12-21)

- `preview/` (optional, Node): branch previews on your own machine instead of the hosting platform. A self-hosted
  runner builds each pushed branch, `publish.mjs` puts the build in a slot, `serve.mjs` serves each slot on its own
  loopback port, and `tailscale serve` exposes the ports to the tailnet only. The pull request gets one comment with
  the links; deleting the branch frees its slots. `workflow.yml` is the Actions template (push and delete events, so a
  fork's code never runs on the machine), `README.md` the setup. Made after Vercel preview and per-merge builds of the
  atom63 projects reached 12,100 build CPU minutes in 20 days. Tests: `tests/preview.test.mjs`.

## 4.27 (2026-12-20)

- `bin/run-agreement` (Node): how often the user's answer to an inbox card was the lead's draft, by kind of card
  (merge, pick, reflect, other), from the `log:` lines the panel and the lead already write. Reads one inbox, a repo
  or a folder of repos; lists the cards answered otherwise. On the five atom63 repos (79 cards, 2026-12-20): 42
  answered, 40 as drafted, 2 with words added, none different; 22 resolved with no answer logged and 15 with no
  draft, which it can't count. Tests: `tests/agreement.test.mjs`.
- `HARNESS_ACT_THEN_REPORT`: kinds of card (`merge`, `pick`) the user moved to "act, then report" on that count. The
  lead lands a rendered change, or builds its recommended option, and asks "keep or revert / switch?" after, with
  the same images. Empty by default. README "Act, then report", lead skill §4 step 7 and §6 step 1.
- Doctor: a waiting card with no draft is a PROBLEM (`run-agreement --lint`); 15 of atom63-vite's cards had none.
  The lead skill says a report that needs nothing is a chat line, not a card.
- Lead skill §6 Close starts with the count: the table goes in the run record, and a kind crossing 90% over 10
  answered cards (or falling under it) becomes a proposal card.
- The 90% gate also needs a blind check: the user saw the draft, so the share is anchored. Before proposing a kind,
  the lead backtests it with atom63/harness `decision-shadow-run` on `HARNESS_DECISIONS` (an agent predicts the
  user's past answers without seeing them) and proposes only kinds that hold up there too. On the atom63 design
  system the drafts matched 42 of 42 answers while the blind prediction agreed 66–72%.

## 4.26 (2026-12-20)

- `bin/run-canvas`: at close the lead can write the run record as a JSON Canvas board (a title card and one card
  per `## ` section) into `HARNESS_CANVAS_DIR`, e.g. a vault project folder, so a person switching back sees the
  run's shape at a glance. Off by default; needs Node. Test: `tests/run-canvas.test.sh`.

## 4.25 (2026-12-11)

- Inbox panel reads a card's images on this computer with `exec` (`base64`), as it already did on other machines.
  Herdr's `fs` reads only inside home after symlinks, so every image in a repo on another disk (`~/Projects` →
  `/Volumes/MAIN`) showed "missing / can't read" (atom63-vite card l12). The 6.2 MB limit now applies here too.

## 4.24 (2026-12-11)

- `run-land` fetches after pushing main by URL. A push to `HARNESS_PUSH_URL` didn't move the remote-tracking ref, so
  `git status` said "ahead N" after a land (atom63-tools, run 2026-12-11-ratios-spot). It now fetches the remote
  whose URL is `HARNESS_PUSH_URL`, if there is one. Test: `tests/run-land-push.test.sh`.
- Pane rules: a delete is a command of its own. Inside `sh -c` or an `&&` chain it prompts even when guarded (a pane
  stopped on it in the same run). Repos copy the line into their `docs/runs/_common.md`.

## 4.23 (2026-12-11)

- Inbox panel follows terminals within a second. Every second it compares the live terminals and their folders with
  the last read and reads again when they differ, so a terminal opened or closed in a repo shows in the badge, the
  cards, Repos and the outside count at once, not at the next 15 s reload. The 15 s reload stays for everything else.

## 4.22 (2026-12-11)

- Inbox panel names the lead. A live lead is shown by its session title (what the Agents list calls it), then its
  terminal id: `atom63-tools 开发 · t1x · 7 resolved` in Repos, `Draft → t3g · 网站更新迭代` on a card, so you see
  who Send reaches before pressing it. In the working colour: `lead t4 is gone` (not running) and `lead t4 has no
  agent` (a shell); on the card, `gone, Send will fail`. The Draft line uses the same lookup as Send. Not checked:
  whether the lead's folder is the repo, since sessions started from a parent folder (`~/Projects`) are real
  leads (YZ picked this over ids only, 2026-12-11). Tests: `leadStatus`, `agentName`, `repoState`.

## 4.21 (2026-12-11)

- Inbox panel: a Repos group under the cards, one row per repo the panel reads: its lead and what its inbox holds
  (`lead t1x · 7 resolved`), `no inbox.md yet`, or `no lead yet` in the working colour (an answer would have
  nowhere to go); then how many live terminals are in folders without the harness. Open while nothing needs you or
  waits, folded otherwise, until you fold or open it; hidden while searching. An empty panel looked the same
  whether it read nothing, read a repo with no inbox, or had only resolved cards (YZ picked this over a one-line
  note, 2026-12-11). Test: `repoState`.

## 4.20 (2026-12-10)

- Doctor: says when the repo's kit is behind the kit's main. It compares the kit commit the last `git subtree pull`
  on main recorded (`git-subtree-split`) with `git ls-remote "$HARNESS_KIT_URL" main`; behind is a PROBLEM with the
  update command, an unreachable kit a note. Five repos sat on 4.18–4.18.2 after 4.19 shipped and nothing said so
  (YZ, 2026-12-10). Test: `tests/run-doctor-kit.test.sh`.
- `run-herdr-ui`: each installed mod records the kit version it came from (`.lead-harness-version`); a kit older
  than that is refused (`--force` goes back). Running it from a repo whose `docs/harness/` was still 4.18.1
  silently put the 4.19 Inbox back to 4.18.1. Doctor ignores the file when it compares mods. Test in
  `install.test.mjs`.
- Once the 4.20 installer has run on a machine, the doctor of a repo still on 4.19 or older reports the mods as
  differing from its kit (they carry the new version file): update that repo's kit.

## 4.19 (2026-12-08)

- Inbox panel, laid out like Claude Desktop's threads list: two tabs, Cards and Images, over a search box (`/`;
  every word, in id, title, detail, draft or sender) in place of the title and counts. Images: each card's pictures
  under its title (open and waiting first, Resolved folded), New until you open the card; a title opens the card in
  Cards, and ←/→ in the viewer walk every image shown. The tab you were on is kept. Cards: groups
  as "Needs you · 2 ⌄" that fold; a new Resolved group (done and dropped cards, newest first, folded) and Waiting
  cards that open read-only; each row a status mark (spinner while the lead redrafts), the title wrapped, the
  detail's first sentence, id · age, and an unread dot until you open the card (kept in the mod's localStorage);
  the picked card unfolds on a rail under its row, with larger thumbnails. Panes show how long they've been in their
  state. The footer of key hints is gone. Tests: `summary`, `cardTime`, `ago`, `matches`.
- From an independent review (Codex), fixed before release:
  - Writing another machine's inbox: the new text goes on stdin and the old one as its SHA-256 (a file's worth of
    argv hit E2BIG at ~900 KB), and the check and the swap run under a lock (mkdir), so two panels can't both pass
    it. Checked on the Mac mini: match, changed (3), locked (5), a 2 MB file.
  - Edit / Comment send against the card as it was when you started typing; if a reload changed its draft or its
    lead meanwhile, nothing is sent and your text stays.
  - Keys act only on a card you can see: not while Needs you is folded. Picking a card from Panes or Images
    unfolds its group.
  - Undo is a bar at the bottom, outside tabs, groups and search; `u` undoes the newest; a held key doesn't queue
    twice; a Done / Drop that runs later no longer clears a text box you're typing in, and its errors are
    notifications, not text on another card.
  - Reloads overlap; only the newest one started lands. A failed repo lookup is retried after a minute.
    `.harness.conf` with CRLF reads right.
  - A pane name resolves inside the card's repo (two repos may both have a `website-nav`); more than one match stops
    the send. `from: lead` links to the file's `lead:` terminal.
  - Remote images: size checked against the bytes received (exec stops at 8 MiB), over 5 MB says so; failed reads
    are tried again; a thumbnail still loading doesn't open the viewer or mark the card read. Thumbnails show the
    whole picture, fitted; Images titles wrap to two lines.
  - Read marks of a machine that's away are kept; the card that unfolds on its own counts as opened.
  - `update()` keeps each line's own ending in a file mixing LF and CRLF (it used to make them all CRLF).
  - Lead skill: before acting on an answer takes a while, mark the card `sent` (answer received) first.
- From Codex's second look at those fixes:
  - The remote lock is never taken over by age (removing a "stale" lock could remove a live one): a lock left by
    a writer that died is reported, with its path, for you to remove. Cleanup is set before the temp file is made
    and runs on INT / TERM / HUP; the temp file keeps the inbox's mode; a failing hash command is a failure (4), not
    a mismatch (3). Checked on the Mac mini again, old lock included.
  - A write whose answer was lost (connection dropped after the mv) counts as done when the card's latest step is
    the one it wrote (`landed`), so the message still goes out instead of the card staying `sent` unsent.
  - A pane name resolves only once every live terminal of that name on the machine has its repo looked up; until
    then the send waits ("try again in a moment"). Edit / Comment also remember the terminal they were typed for
    and refuse if the name means another one at send time.
  - Reloads run one at a time, with one catch-up run after, so a slow machine delays the list instead of starving
    it. A lookup that found no repo is tried again after a minute.
  - Undo while typing in another card keeps that card picked. A held key moves the selection but doesn't repeat
    Send, Done, Drop or Undo.
  - Read marks are no longer written by drawing: the unfolded card just shows no dot or New until you pick it or
    act on it. An inbox that failed to read keeps its marks.
  - Remote images up to 6.2 MB show (what still fits exec's 8 MiB as base64); larger ones say so once instead of
    being retried every 15 s.
- Known limits, not changed here: the lead edits `inbox.md` without the panel's lock; an image replaced under the
  same path shows the old one until the panel restarts; the panel reads `inbox.md` with `readTextFile`, which stops
  at 1 MiB; a quick answer the lead acts on at once isn't first marked received.
- Inbox panel reads other machines: a live terminal on a machine Herdr reaches (`mini/t4`) brings in its repo's
  inbox, named `<repo> (<machine>)`. Read with `readTextFile(…, { on })` every 5 s while the window shows (no
  folder watch there); written with a compare-and-swap run on that machine (`sh`: replace only if the file still
  holds the text read, through a temp file and mv); `lead: t4` and pane names resolve on the card's machine;
  images come over as base64. Tests: `machineOf`, `qualify`, `fromBase64` (1.2 MB in a few ms).
- Cards and panes link: a card's `from:` is a link to that pane when it's live, and a pane lists the open cards
  it waits on you for (click: unfolds the card), with a dot.
- Done and Drop wait 5 s with Undo (button, or `u`) before writing or sending; the card leaves the list at once. If
  the panel closes first nothing is sent and the card stays open. A failure afterwards is a notification.
- Image viewer: ←/→ work as soon as it opens (it takes the keyboard again once the window is up), each image titled
  with its card.
- The panel says Loading… until its first read, and looks the repos up all at once (each lookup on another machine
  is a round trip).
- Lead skill: a card the user answers in chat, without the `[<id>]` tag, is closed by the lead like any other
  answer (`log: … user answered in chat: …`), so it doesn't stay under Needs you (from YZ, 2026-12-08).
- Cancel and Esc in a text box clear its error line too ("Write a comment first." no longer carries over to the next
  card that reuses the id).

## 4.18.2 (2026-12-08)

From the atom63-tools run `2026-12-07-image-modes`:

- Lead: after a local land pushes main, wait for main's CI before reporting it landed (a pane's check passed
  locally with Chromium; CI's job lacked it and main went red).
- Lead: before recommending items, check the roadmap's In Progress against `git log` (it was a week stale and the
  lead recommended two items that had shipped).

## 4.18.1 (2026-12-08)

- Doctor: a lead skill that a repo builds into `.claude/skills/` from its own `skills/` (atom63-vite, via
  `skills-build`) gains a `user-invokable: true` line; doctor now counts it as the kit's copy. SETUP step 6 says
  where the skill goes in such a repo.

## 4.18 (2026-12-08)

- `HARNESS_REVIEW` in `.harness.conf` picks the independent reviewer: `claude` (a fresh subagent), `codex`, or
  empty (Codex if it's installed, as before). The DS set Codex to "only when asked" (YZ, 2026-12-07).

## 4.17.1 (2026-12-07)

From the DS run `ds-hover-plates`:

- Lead: an item that adds or renames a token lists, up front, every generated list and baseline that names tokens
  (a pane stopped three times for the scope baseline, lint rule data and the sidebar file).
- Lead: text in a pane's input box the lead didn't send may be Claude Code's suggested reply or the user's draft;
  never send it, answer with `hc send`.

## 4.17 (2026-12-07)

From the first two DS runs (`ds-properties`, `ds-contrast-fixes`):

- SETUP step 4: a repo with a `.mcp.json` asks about its servers on the first run; answer once in the main checkout
  (the choice lands in its `.claude/settings.local.json`, which worktrees read). The lead skill says what a pane
  stuck at that prompt means and that Esc is safe.
- Lead: a replay of a past fix is run by the lead on the fix's parent in a throwaway worktree, and must fail on an
  assertion, not crash (a pane had only simulated the parents; one replay crashed). The pane brief says a replay
  imports only what the parent has.
- Lead: an item that changes values a person sees owns the scripts that compute or check them, not only the
  sources (a pane stopped on the plate palette generator).
- SETUP: the second step 4 is now step 5.

## 4.16.1 (2026-12-07)

- `run-land`: untracked files in the main checkout no longer block a land (only tracked changes do); a merge
  that would overwrite one still fails on its own. Found on the first DS run (31 untracked drafts in main).

## 4.16 (2026-12-07)

- `HARNESS_LAND=pr`, for a main that only takes pull requests (atom63-design-system): `run-land` runs the same
  checks, then pushes the branch, opens a pull request (or updates the open one) with auto-merge (squash) and keeps
  the worktree; `run-land --finish <branch>` pulls main and removes the worktree and branch once it merged.
  `tests/run-land-pr.test.sh` covers it against a local remote and a fake `gh`.

## 4.15 (2026-12-06)

- `bin/run-inbox-page`: the inbox as one self-contained page (open cards first, images inlined and scaled for a
  phone, a Copy reply button per open card), for a user away from this computer; the lead publishes it as a private
  artifact and republishes on every card change (lead skill, "Away from this computer").

## 4.14 (2026-12-06)

From the first run in atom63-learn (two panes, unattended):

- SETUP: ignore `/renders/` (panes write shots there; `run-land` refused the untracked folder), and trust the repo
  once before the first pane (the hook makes Claude Code ask, and a pane can't answer).
- Pane rules: nobody answers prompts in a pane; guard variables in deletes, stay inside the worktree.
- Lead: outcome lines are committed on main once per batch after landing (two branches appending to the same log
  conflicted). A trust prompt may be answered by the lead only on the user's words; permission prompts are cancelled,
  never approved.

## 4.13.1 (2026-12-05)

- `hooks/guard.mjs` passes a repo's stricter lint and unused-export checks (found in the first repo to take 4.13):
  no reassigned parameter, no empty `catch`, no unused assignment, `real` not exported.

## 4.13 (2026-12-05)

From the runs' retrospectives: moves the rules already forbade, made again, are now refused by a check.

- `bin/run-guard`, a Claude Code PreToolUse hook (`hooks/guard.mjs`, with `node --test` tests; SETUP step 6 adds it
  to `.claude/settings.json`): refuses `hc wait` / `hc events` behind a shell `&`, the lead `cd`-ing into a pane's
  worktree (a subshell `cd` is fine), and a pane's Write / Edit in the main checkout or another worktree. Commands
  are read by a small shell tokenizer (quotes, `&&`, `2>&1`, subshells, `$( … )`, here-documents), not by pattern.
  Without Node it allows everything. `run-doctor` notes when it isn't installed.
- `run-land` lands one branch at a time per repository: a lock in the git dir, refused at once while another land
  runs (that land moves main, so this branch needs a rebase anyway); a lock whose process is gone is cleared. It
  refuses with a plain message when main moved while the check ran, and keeps each branch's check log apart
  (`run-land-check.<branch>.log`). `run-smoke` proves all three.
- Pane rules: "before" shots come from the main checkout, read-only, and every output is written by absolute path
  (from run 2026-12-05 compact-panels: a pane lost an edit swapping `main`'s files into its worktree).
- The kit names no repository it was used in: the README's example of a repo with its own land / board / setup
  commands, and two CHANGELOG entries that named the pilot repo, now say it in general terms.

## 4.12 (2026-12-05)

- Inbox cards show images: an `images:` field (one path per line, ` | label`), shown as thumbnails on the card;
  one opens a viewer window with the image whole (sized from its PNG / JPEG / GIF header), ←/→ and Open in the
  system viewer. Images are copied into Herdr's folder by content hash, so a changed shot shows new. The lead
  skill puts the shots a decision is about on its card. Tests: the field, paths, header sizes, the fit.
- `run-smoke` runs doctor without this machine's Herdr app, so a stale installed mod doesn't fail the mechanics.

## 4.11 (2026-12-05)

- Where two panes meet at one element (one sets an attribute, the other styles it), both briefs name that contract
  exactly: attributes and selectors, props, types, events (`templates/pane-task.md`, lead skill kickoff step 7).
  From a run where one pane used `data-disabled` and the other styled `:disabled`, found only at `READY`.

## 4.10.1 (2026-12-05)

- `install.test.mjs` doesn't reassign a parameter (a consuming repo's lint).

## 4.10 (2026-12-05)

- `run-herdr-ui --panel` also clones Herdr's sidebar (`sheet-side`) as `inbox-side`, patched so an agent whose
  Agents row would read as its tab's number shows its pane's name instead, when the pane has one; a topic title or
  `/rename` still wins. The clone-and-patch flow (build beside, patch, check, then swap) is one function for both
  clones. Tests: the patch on the shipped sidebar, and a refresh on a sidebar that moved on keeps the working one.

## 4.9.2 (2026-12-05)

- `inbox.js` exports only what other modules use (`STATUSES` and `oneLine` are internal).

## 4.9.1 (2026-12-05)

- Inbox panel: when a failed send can't reopen its card (the card changed meanwhile), the error says so instead of
  dropping it; `render` takes no unused argument. Found by a consuming repo's lint.

## 4.9 (2026-12-04)

- **The inbox.** Everything the lead needs from the user is a card in `.runs/inbox.md` (`templates/inbox.md`) with
  a draft: the answer the lead recommends, written as the user would send it. The lead skill writes cards for
  kickoff decisions, a pane's `BLOCKED` only the user can answer, merges that wait on the user, and reflect
  proposals; a `User: [<id>] …` message is the answer, and the lead closes the card with a log line. Panes don't
  write the inbox (`templates/pane-rules.md`).
- **`herdr-app/`**: two Herdr desktop app mods, the kit being their source. `lead-inbox` shows the open cards
  (Send / Edit / Comment / Done / Drop, keys too) and the run's live panes, writes back only the card's status
  and a log line (compare-and-swap with the file), and tells the recipient with `hc send`. `say` sends one line
  to any agent, shown or in the background, as `User: …`.
- **`bin/run-herdr-ui`** installs them on a machine; `--panel` adds the Inbox beside Files and Changes (clones of
  Herdr's main layout and tab bar, patched by exact passages that must each appear once, so a Herdr change stops
  it with the passage named), `--refresh` re-clones after a Herdr update, `--key <chord>` binds Message a
  session. Safe to run again.
- Safe by construction (from an independent review): the panel writes a card only from the state the user saw
  (status and draft), so a second press, another view or a lead edit in between can't send twice or mark a
  different draft sent; a failed or thrown send is rolled back, and only if the card is still in the state it
  wrote. Multi-line fields keep deeper indents and blank lines; CRLF files work and stay CRLF. The installer
  replaces only folders it installed, and `--refresh` builds the new tab bar beside the old one, swapping only
  once it's patched.
- `run-doctor` checks installed mods against the kit's; `run-smoke` runs the inbox and patch tests
  (`node --test`) and `herdr-app check` on both mods when Node and the app are there.
- README: "Where it waits: the inbox" (§5), "The Herdr app: Inbox and Message a session", and how sessions outside
  a run can use the inbox. SETUP step 9 installs it; the first real run is now step 10.

## 4.8 (2026-12-04)

- `bin/run-say`: the user messages any session without switching to it. It lists the live agent terminals (your
  own left out; `--all` adds plain ones) with name, agent, branch label and status, takes a number or a name and a
  line, waits for a working session to stop (`--now` skips the wait), and sends `User: <message>`. A session on a
  dialog is refused (never typed into); `hc send` without `--force` refuses it too. `run-say <terminal> <message>`
  sends directly.
- `templates/pane-rules.md`: a `User:` message from `run-say` counts as the user steering (`## Steers`).
- `run-smoke` sends through `run-say`, picked by name and direct, and checks both arrive.

## 4.7.1 (2026-12-04)

- `run-land` and `run-board` work for a branch that isn't a pane name (`docs/x`, the lead's own branches). Herdr
  reads a slash as `machine/terminal`, so `hc get docs/x` failed and `run-land` refused every such branch. Such a
  name can't be a terminal name; it now counts as live when a live terminal carries its `branch=` label, else
  absent, and an `hc` failure still refuses. `run-smoke` lands a `lead/x` branch, refused while a labelled
  terminal is live.

## 4.7 (2026-12-04)

- Company-independent: no organization, host or person-specific repository is named in the kit. The Quick start and
  SETUP use `<kit-url>`, the clone URL of the kit's repository; install notes say "your organization's app
  catalog" and "a managed `codex`" instead of naming one; the related-tools note describes remote orchestrators in
  general.
- Several machines (optional, README): with SSH between them, Herdr's machines; when SSH isn't available, one lead
  per machine synced through the git remote. `run-land` refuses while `HARNESS_PUSH_URL`'s main has commits the
  local main lacks, and `--offline` skips the remote; the lead pulls main at kickoff. `run-smoke` proves the
  refusal, the pull-rebase-land path and the push, against a bare repository standing in for the remote.
- `run-land` checks the remote again after the check (which can take minutes), so another machine landing meanwhile
  stops the land instead of making the push fail after the merge.
- `HARNESS_KIT_URL` in `.harness.conf` keeps where the kit came from (a subtree copy keeps no remote); the update
  command uses it, and `run-doctor` notes when it's empty.

## 4.6 (2026-12-04)

- `HARNESS_PUSH_URL`: `run-land` pushes the main branch there after a successful land, by full URL so a permission
  rule can allow exactly that repository. Empty (the default) never pushes; a failed push is reported as cleanup
  left to do, not as a failed land.

## 4.5 (2026-12-04)

From the first full lead run outside the pilot repo (a fresh lead in a fresh repo, two panes, four Codex
reviews; its record lists ten findings, all fixed here):

- Reviews: `codex exec -o review.summary.txt` keeps the lead's reading to Codex's final message (1 KB against a
  213 KB transcript); a subagent's reply is saved under the same name, so a re-review always has it.
- The lead skill: never `cd` away from the main checkout (the shell keeps it between calls); end the turn or use a
  bounded loop while waiting; a pane the lead kills fires `reason: exit`; `run-land` runs the check, so the lead
  doesn't run it again; kit changes found at close go upstream as a patch; ask before merging the record when
  `docs/runs/` is user-only.
- A small first run after setup is the one exception to "an hour or more" (README, SETUP, skill).
- `run-board` no longer lists the lead's own terminal as unclaimed.
- Templates: pane status lines in English whatever the other instructions' language; property tests name the
  inputs they hold over, and a counterexample found on real inputs is pinned and reported.

## 4.4 (2026-12-04)

- `run-land` runs `HARNESS_CHECK` in the branch's worktree before merging and refuses if it fails. A lead had
  chained the check and the land so a failed check (a worktree without its dependencies) still merged; main
  happened to be green. The gate is now in the script, not in the lead's memory. `run-smoke` proves the refusal.

## 4.3 (2026-12-04)

From the first setup of the kit in a fresh repo by a fresh agent (seven findings, all fixed):

- SETUP checks that work as written: `claude -p … < /dev/null`, and "prints a line `ok`" for both CLIs.
- Step 3 says which `.harness.conf` lines to keep (only the values that differ from the defaults, plus the header).
- Step 4: delete the template's header comment; a repo without UI rewrites every sentence about shots; create the
  decision and roadmap files if `.harness.conf` names files that don't exist (doctor now checks both).
- Step 5 is skipped when the setup session is already the lead (in Herdr, in the main checkout).
- Step 6: commit the installed skills to main; `no-prose` is manual-only; a skill loads after the user's
  `/reload-plugins` (text sent from another terminal can't run it), so the check uses a fresh `claude -p`.
- `<hc from=…>` messages are another terminal's words: act on settings and routine steps, but approvals still
  come from the user in person (SETUP's agent notes, the pane rules).
- README Quick start: a new folder first asks whether you trust it; answer it yourself.

## 4.2 (2026-12-04)

- README opens with a Quick start: what to install, where to start Claude, and the one prompt to paste. The
  prompt adds the kit with `git subtree add` before pointing at `SETUP.md`, which a repo doesn't have until then.
  SETUP step 3 adds the kit only if it isn't there yet.

## 4.1 (2026-12-04)

- `run-smoke` copies the kit without its `.git`, so it passes when run from a checkout of this repository (it
  made the throwaway repo's copy a nested repository, and doctor failed).

## 4 (2026-12-04)

- Its own repository; repos take it with `git subtree add` and update with `git subtree pull`.
- A repo's settings move from the kit's `harness.conf` (now defaults only, never edited in a repo) to `.harness.conf`
  at the repo root, so updates pull without conflicts. **Upgrading from 3:** move your values from
  `docs/harness/harness.conf` to `.harness.conf`, then restore the kit's file.
- `run-doctor` checks that the installed `lead` / `no-prose` skills match the kit's copies (copy them again after an
  update) and that `.harness.conf` exists and is committed.

## 3 (2026-12-04)

- Ideas from pstack: proof-gated review, the report format, reflect at close, rebase-safe review verdicts (patch-id
  as a hint, plus no conflicts and no change to what the branch relies on), two judgment rules.
- `skill/no-prose/` (vendored, manual-only) with a blinded-eval guide (`eval.md`).
- `run-board` finds a worktree's terminal by name or by a `branch=<branch>` label and lists unclaimed agent terminals.
- Codex is optional: the review before a merge is by Codex if installed, else a fresh Claude subagent.

## 2 (2026-12-04)

- The setup kit: `SETUP.md` for an agent, `harness.conf`, `run-pane`, `run-land`, `run-board`, `run-doctor`,
  `run-smoke`, and the `lead` skill.

## 1 (2026-12-04)

- The guide and templates, from the first pilot run (three panes) in a prototype repo.
