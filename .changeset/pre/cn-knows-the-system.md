---
'@atom63/ui-react': minor
'@atom63/create': patch
---

`cn` is public and knows the design system's own utilities. A plain `twMerge` reads `text-footnote` or `text-wu-14/12` as a colour, so merging it with `text-muted-foreground` dropped the size or the colour without a warning, and it kept both `p-4` and `p-inset`. This happened inside every component that merges a `className`. The type roles, the spacing steps, `rounded-pill`, the `z-*`, `shadow-elevation-*`, `duration-*` and `ease-*` utilities and the widget units now merge as what they are.

In an app, replace a local `twMerge(clsx(inputs))` with `export { cn } from '@atom63/ui-react'`. New projects from `@atom63/create` do.

The prebuilt `utilities.css` no longer carries classes only the package's own tests name (`px-4`, `text-secondary`, `bg-transparent` and three more).
