---
'@atom63/eslint-plugin': minor
---

The rules now point consumers at public tokens they can trust, and catch the hardcoded values the public layer, motion, elevation and radius tokens replace.

- `internal-token` and `internal-primitive` suggest only a public token with the same value, in every theme, mode and density (`--a63-overlay-shadow` → `--a63-elevation-3`, `--z-layer-sticky` → `--a63-layer-sticky`, `--a63-space-2` → `--a63-spacing-item`), and `--fix` swaps it in where the token is read. Where no public token has the same value, the message names the closest choice and says its value differs (`--duration-333` → `--a63-motion-duration-normal`). Before, the suggestion followed any token the value happened to read, so `--a63-text-tertiary` and `--a63-overlay-shadow` both pointed at `--a63-action-primary`.
- New rules, warnings in `recommended` and errors in `strict`: `raw-z-index` (`z-50`, `z-[959]`, `z-index: 959`; 10 or less passes), `raw-motion` (`duration-300`, `ease-out`, `200ms`, `cubic-bezier()`; an `infinite` animation passes) and `raw-shadow` (`shadow-lg`, `drop-shadow-sm`, a literal blur; a hairline with no blur passes). `check:craft` and the CSS check also run `raw-radius` (`border-radius: 999px`).
- New `atom63-craft-css` bin checks a project's stylesheets, which ESLint does not read, with the same scanner, a per-rule, per-file baseline and `--fix`. The rule data is exported as `@atom63/eslint-plugin/rule-data`.

Migrating: run `eslint --fix` and `atom63-craft-css src --fix` for the same-value swaps, then record what is left with `atom63-lint-baseline` and `atom63-craft-css --baseline <file> --write-baseline`.
