# Thread 2026-12-20: agent workflow lessons applied to our setup

A project thread, not a lead run ("Apply agent workflow lessons to our setup"). YZ shared a data engineer's write-up
of six lessons from running Claude Code around the clock and asked to study it ("另外深度学习一下"). The thread
compared it with our setup (lead-harness, harness, project threads, this repo's docs), ranked proposals in a Claude
Doc, and YZ chose the top three ("1+2+3 一起做"). A second session worked the same write-up in parallel; the two sets
of pull requests were reconciled and merged in one order ("好", then "你帮我合").

## Outcome

| What | Pull requests |
| --- | --- |
| Draft agreement: `run-agreement` counts how often YZ's inbox answer was the lead's draft, by kind; the doctor flags a waiting card with no draft; `HARNESS_ACT_THEN_REPORT` moves a kind to act-first; a kind is proposed only when it also holds up blind | lead-harness #17 (4.27), #18 (run-canvas, 4.26); here #931 |
| Merges act, then report (`.harness.conf`); thread work ends with a `docs/runs/` record; agent memory keeps pointers | #930 |
| Blind backtest of YZ's decisions (`decision-shadow-run`), `no-bs-brief`, a Dagu pilot | harness #77 |
| Scheduled Mac mini checks (CI on main, runners, disk, kit, DS versions, stale pull requests, inbox drafts, weekly retro) as Dagu DAGs beside #77's | harness #78 |
| The write-up as a vault note | vault63 #89 |

Numbers (2026-12-20): 79 inbox cards in five repos, 42 answered, all as drafted or with words added; the blind
prediction of this repo's `DECISIONS.md` agreed 66–72%, missing where YZ moves faster than the agent and where the
agent gives a visual element less weight. Merges were delegated on both; picks still ask first.

## Gotchas worth keeping

- Draft agreement is anchored: YZ sees the draft before answering. Gate delegation on the blind number too.
- Read what ships, not the range: `^0.4.0-beta.43` allows beta.46 while the lockfile still pins beta.43. Reading
  package.json ranges gave 39 noisy lines a day; reading lockfiles through the GitHub API gives 4 real ones.
- One Dagu per machine: two DAG folders under the same `com.yz.dagu` label replace each other. A check exits 1 on a
  finding, so it must not carry a failure hook that opens an issue.
- macOS ships bash 3.2 (no associative arrays); launchd jobs need Full Disk Access to read MAIN.
- This repo's clone in a cloud session is shallow: `git fetch --unshallow` before `git subtree pull`.

## Open

- Install Dagu on the Mac mini (`dagu/README.md` in atom63/harness), give its binary Full Disk Access, start each
  DAG from the UI two or three times, then load the LaunchAgent.
- atom63-tools main CI was red on 2026-12-20 (the first `ci-main` finding).
- 15 atom63-vite inbox cards have no draft and 22 have no logged answer; the count starts clean from here.
