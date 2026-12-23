# Independent review prompts

Before a pane's branch merges, a reviewer that didn't write it reads the diff. Give it the diff, the files to read in
full and the repo's rules; never the author's reasoning or the lead's opinion. `HARNESS_REVIEW` in `.harness.conf`
picks the reviewer: `claude` (a fresh subagent), `codex`, or empty (Codex if it's installed, else a subagent).

- **Codex** (`codex`, or empty and `command -v codex` finds it): a different model catches more of what the author's model
  misses. Run it read-only, with stdin closed (from a tool call, `codex exec` otherwise waits on stdin and prints
  only its banner):

  ```sh
  E=<main>/.runs/<run>/evidence/<pane>
  codex exec --sandbox read-only -C <worktree> -o "$E/review.summary.txt" '<prompt>' < /dev/null > "$E/review.txt" 2>&1
  ```

  Read `review.summary.txt` (Codex's final message). `review.txt` is the whole transcript (86–220 KB in a
  trial run); keep it for evidence, don't read it into the lead's context. A re-review points at the summary file.

- **Otherwise, a fresh Claude subagent** (the Agent tool, `general-purpose`) with the same prompt, told to run only
  read-only commands. Its reply is already a summary: save it to `evidence/<pane>/review.summary.txt`, the
  same file a re-review points at.

Either way, keep the full text in `evidence/`. Spot-check the
findings that would change what you do before acting on them. Budget: one review per item, at most one re-review.
A Codex review of a few hundred changed lines cost 64k–113k tokens in the pilot; of a ~100-line change, 40k–50k
in a trial run (four runs, ~188k tokens, several times what the two panes spent).

## Review (first pass)

The same prompt for either reviewer.

Fill in `<…>`. Keep the "be strict" paragraph when the lead will merge without the user looking.

```text
Cross-review branch <pane> (head <sha>) against main in this repo. Run "git diff main...<sha>" and read in full:
<changed files>, plus <reference files: what the change must stay consistent with>, and <CLAUDE.md / AGENTS.md>
for the repo rules.

Intent: <one or two lines: what the branch is meant to do, and what it must not change>.

Find: correctness bugs; behavior changes against main (compare the old and new code path for every caller:
defaults, empty and unknown values, types, encoding, ordering); whether the tests test a real invariant and
would fail on a plausible regression (try a mutation); <domain checks: e.g. render-time access to browser
globals, accessibility, exact visual parity of replaced classes>; violations of the repo rules.

[If the lead will merge it alone:] This branch would merge without a human looking at it, so be strict, and say
explicitly whether you found any behavior change.

Proof rules: a P1 or P2 counts only with the exact command you ran, what it printed, and what the intent requires
it to print. Anything you suspect but didn't run goes in a "Not run" count, not the list. A problem main already
has gets one line under "Pre-existing" and doesn't block. Name the one fact this change is safe because of (e.g.
"every caller passes a resolved size") and prove it with a command, or mark it "unproven".

Output in English: findings P1 / P2 / P3, each with file:line, the command and its output, and a concrete fix;
"Pre-existing"; "Not run: <n>"; "Safe because: <fact> (proven / unproven)"; then "Keep" (at most 3 things that
are right and should stay). No general praise. Do not modify files.
```

## Re-review (after fixes)

```text
Re-review branch <pane> (head <new sha>) against main. The earlier review is in <path to review.summary.txt>;
read it. For each finding, rerun its command on the current code (git diff main...<new sha>; <files>) and quote the
new output. Then look for anything the fixes introduced, under the same proof rules as the first review, and compare
behavior with main once more.

Output in English: a table finding -> fixed / partly / not fixed, with evidence; new findings P1 / P2 / P3 with
file:line; and one line "Behavior change vs main: yes / no". Be brief. Do not modify files.
```

## When a verdict still holds, and when to review again

This is the one place this rule lives; the guide and the lead skill point here.

- **After a rebase**, the earlier verdict holds only when all three are true: the rebase had no conflicts; none of
  main's commits since the reviewed base touch a file the branch changes
  (`git diff --name-only <old-base> <new-base>` against `git diff --name-only <new-base>...<head>`); and
  `git patch-id` of the branch's diff is unchanged. Patch-id is a hint, not proof: it ignores whitespace, even
  inside strings. And files can be disjoint while a contract isn't: if main's new commits change anything the
  branch calls or relies on (a type, a function, a config value), that also counts as a change. If any of the three fails, review what changed. Either way, rerun the full check and the shots.
- **After fixes**, size the re-review by what changed. Proofreading only (typos, code comments): none. A change to
  text an agent follows (a skill, a rule, a prompt) counts as a behavior change, however small. A small code fix:
  a review scoped to the fix. New behavior or a large new diff: a full review.
- At most one re-review per item. What's left that no current code triggers becomes a `test.todo` naming its
  counterexample, and a Later line.

## Before acting on a review

Rerun the command of every P1 and P2 yourself before sending it to the pane; drop what doesn't reproduce.

## After the re-review

Fix P1s. A P2 that only an edge case no current code reaches would trigger becomes a `test.todo` naming its
counterexample (and a Later line), not a third round. Say which you deferred when you bring the merge to the user.
