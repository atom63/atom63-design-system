---
'@atom63/ui-react': patch
---

PageTitle's, LoadMoreTrigger's and TabBar's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). They draw the same: no computed-style difference in every display, variant, tone and state, in every look. LoadMoreTrigger's accent custom property is now `--load-more-trigger-accent` (was `--load-more-accent`), and its colour follows the row's `data-state`.
