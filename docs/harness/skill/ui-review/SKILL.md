---
name: ui-review
description: Have an independent reviewer score a UI change from its screenshots before the user sees it. Use when a change alters what a person sees on screen, after taking its screenshots and before showing them, and to record the user's verdict on it. Not for code-only or docs-only changes.
---

# ui-review

Lint and token checks don't see grouping, hierarchy or alignment, and whoever built a screen reads it knowing what
it means. A fresh, cheap reviewer sees only the screenshots and scores them against the design system's craft rubric.

`UR` below is `node docs/harness/bin/ui-review`. The skill asks for one subagent, and that is the only one it needs.

**Skip it** when nothing a person sees changed, or the change is only copy or a value the user named. Say nothing
about skipping.

## Run it once per pull request

1. **Pick one to four shots** that show the change: the part itself at 1:1, the whole window, a phone width. Take
   them of the finished state, at `deviceScaleFactor: 1`. More shots cost more and add little.
2. `UR prep --for "<what the screen is for, one line>" <shot.png>...` copies them under neutral names and prints the
   path of the prompt it wrote. Say what the screen is for, never why it looks the way it does.
3. Start one subagent of type `ui-reviewer`. If that type isn't listed, use `Explore` with `model: sonnet`. The whole
   prompt is: "Read <path> and do exactly what it says. Your final message is the JSON object alone." Add nothing
   else: no code, no pull request, no explanation. Haiku failed a good screen in the first test, so don't go below
   Sonnet.
4. Save its answer to `answer.json` beside the prompt, and run
   `UR check <answer.json> --round 1 --model sonnet --tokens <n>`. The agent result gives the token count; if it shows
   none, read `usage.total_tokens` from the session's newest `task_notification` event (claude-code-remote
   `list_events`, `kinds: ["system"]`, `limit: 20`), and if you can't, leave `--tokens` out. Never estimate it.
5. **Paste the lines it prints into the pull request's body.** They are the trial's only record.

## Act on it

- **A 1 fails.** Look at the shot yourself. If the finding is right, fix it, take the shots again and run a second
  round (`--round 2`). If it's wrong, leave the screen and say why in one line under the record.
- **There is no third round.** What still fails after the second goes to the user with the shots, named first.
- **A 2 is advice.** Fix it when it's quick and you agree. It never starts a second round.
- **A pass is not approval.** Don't tell the user the design is good because the reviewer passed it. The look is
  theirs to judge.

## When the user answers

When the user says what they think of the look, add the line that
`UR verdict <accepted|changes> --finding <fixed|wrong|none> --note "<their words, short>"` prints to the same body.
`accepted` or `changes` is about what they saw first. `--finding` is what became of the reviewer's 1s: `fixed` (it was
right), `wrong` (you left it) or `none` (there were none).
