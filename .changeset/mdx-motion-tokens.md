---
'@atom63/mdx': patch
'@atom63/design': patch
---

`motionDurations` and `motionEasings` now come from the system motion tokens through the `mdx-motion` entry in `packages/design/motion/component-motion.json`. `base` moves from 0.3s to 0.25s and `slow` from 0.6s to 0.5s, so Reveal, Stagger, ScrollStage and the Mermaid line draw run on the same timing as the CSS transitions. The unused `motion-tokens.css` with its literal `--mdx-motion-*` values is removed (the `@atom63/styles/compat/mdx` bridge still provides those names). The Mermaid line draw reads `--a63-motion-duration-slow` and `--a63-motion-ease-standard`.
