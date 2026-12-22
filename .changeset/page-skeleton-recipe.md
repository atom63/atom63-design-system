---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': patch
---

PageSkeleton is drawn from a recipe (`packages/design/components/page-skeleton`) and composes the design system's `Skeleton`, so its blocks take the skeleton fill and shimmer instead of a pulsing `bg-muted`. Its gaps come from the spacing hierarchy (`--a63-spacing-item`, `-group`, `-section`), no fixed-width block is wider than its column (the lede and the search field overflowed a phone), and the grid variant lays out by the width it is given with container queries instead of the viewport. It is now a polite, busy status named "Loading content". The shadcn bridge declares `--a63-spacing-group` and `--a63-spacing-section`.
