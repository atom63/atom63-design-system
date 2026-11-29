---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': patch
---

Add Stat, a key figure on a dashboard: a label, the value in the title-1 role in tabular figures, and an optional change with its comparison (`change={{ direction, text, tone }}`, `comparison`). Direction picks the arrow and tone the colour, separately, so a rising cost can read as bad news. It renders a description list and draws no surface: put it in a Card. The shadcn bridge now defines the title-1 and subhead line-height type tokens and `--a63-text-success` it reads.
