---
'@atom63/styles': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Make the tokens products already read for floating material, borders and widget tiles public and read-only: `--a63-scrim`, `--a63-overlay-gloss`, `-texture-image`, `-texture-blend`, `-inner-shadow`, `-border-style`, `--a63-surface-border-width` and `-style`, `--a63-control-border-width`, and a new "Widget surface" group with the `--a63-widget-*` contract and the weather face's foreground, muted foreground, divider and text shadow. `internal-token` no longer flags reading them, and now fixes `--a63-action-control-border-width` to `--a63-control-border-width`.
