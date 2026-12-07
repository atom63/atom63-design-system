# Decisions

YZ's decisions on this repo, newest last, one line each: date, the question, the answer in YZ's words.

- 2026-12-07 · How does lead-harness land work on DS `main`, and who merges? · "按推荐做，token 不算，决定用 DECISIONS.md": pull requests with auto-merge once CI passes (`HARNESS_LAND=pr`); YZ is asked only for files in `HARNESS_USER_FILES` (token values are not on it); decisions go in this file.
- 2026-12-07 · Contrast invariants: does `--a63-text-tertiary` have to meet 4.5:1 on every surface? · "tertiary 收窄规则，其他反例先记卡片": only on the surfaces its role doc promises (page, panel, field fill, muted fill); every other counterexample stays a todo and goes to YZ as a card.
- 2026-12-07 · Contrast counterexamples: which causes to fix first? · "c1 按建议做": causes 2, 3, 9 and 11 in one PR, with before/after shots for YZ; cause 1 (hover plates) a separate item later; the rest stay todo.
- 2026-12-07 · Land the fix for causes 2, 3, 9 and 11 after seeing the shots? · "c2 合并": landed as #629.
