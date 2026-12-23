# 2026-12-23 · Record-only docs merge on green CI

**Outcome:** #961 adds the rule to `AGENTS.md` and the answer to `DECISIONS.md`. Two kinds of docs change no longer
ask YZ again: `DECISIONS.md` lines that only quote an answer already given, and `roadmap-next.md` lines that only
record a result or a status. The vault-harness project proposed it; #959 is the lead-harness side.

**YZ's decision:** "可以直接 merge" (card). A decision with interpretation or extension, and a change to goals, order
or scope, still asks first.

**What broke:** `styles (2/2)` failed once because npm answered 502 while corepack fetched pnpm. The diff was not the
cause.

**Gotcha:** `HARNESS_USER_FILES` still lists both files on purpose: it names whole files, and other changes to them
need YZ.

**Open:** nothing.
