---
'@atom63/styles': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

The corner ladder is public and read-only: `--radius`, `--radius-2xs` to `--radius-4xl`, `--radius-full` and `--radius-pill`, the values the `rounded-*` utilities read. A corner of your own (`rounded-[calc(var(--radius-md)-2px)]`) no longer reports `internal-token`. "Extend Atom63" documents the tier model for the rest of the Tailwind theme: space, type and faces are public through their utilities and theme functions, while the numbered `--spacing-*` and `--font-family-*` primitives, the `--color-*` palette and `--z-layer-*` stay internal.
