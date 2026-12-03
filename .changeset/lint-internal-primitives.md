---
'@atom63/eslint-plugin': minor
'@atom63/cli': patch
---

Add `internal-primitive`, which holds the token tier to every prefix the manifest lists, not only `--a63-*`. It reports a read or write of an internal primitive (`var(--color-red-500)`, `z-(--z-layer-modal)`, `var(--duration-167)`, `--spacing-4: …`) and a numbered status-ramp utility (`bg-danger-500`, `text-success-700`), where the role (`bg-danger`, `text-success-text`) is the public surface. It is a warning in `recommended` and an error in `strict`; it joins `internal-token` as an error in the next major.

Migrating: colours go to an `--a63-*` role or the `--a63-category-*` palette, durations and curves to `--a63-motion-*` (or `MOTION_DURATION_MS` from `@atom63/styles/motion`), stacking to the `--a63-layer-*` tokens, space, radius and type to their utilities and `--spacing()` / `--theme()`. Each message names the closest public token where one exists. A codebase with a baseline can record the new findings with `atom63-lint-baseline` and pay them down.
