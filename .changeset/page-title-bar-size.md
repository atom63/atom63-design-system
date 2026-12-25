---
'@atom63/ui-react': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

`PageTitle` publishes `--a63-page-title-bar-size` on the element around it: how far down the scrolling area its bar
reaches, safe area included. A filter row, a step rail or a section header sticks right under the title with
`top: var(--a63-page-title-bar-size)`. In an `AppView` with a top bar that scrolls the document, the title's bar now sticks
under that top bar instead of behind it, and the safe area is counted once. The compact title no longer stays hidden
after a fast scroll.
