---
'@atom63/ui-foundation': patch
---

Button's cross-renderer contract is now generated from its spec in `packages/design` (ADR 0010, Phase 3). Its motion now names what the web draws: `easing` is `control-feedback-ease` (was `ease-out`) and `reducedMotion` is `static` (was `none`), since the press feedback stops under reduced motion.
