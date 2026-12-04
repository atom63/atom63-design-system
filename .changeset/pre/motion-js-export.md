---
'@atom63/styles': minor
'@atom63/ui-react': patch
---

`@atom63/styles/motion` exports the public motion tokens for JavaScript animation: `MOTION_DURATION_MS` (instant, fast, normal, slow, overlay), `MOTION_EASE` (standard, emphasized and overlay as cubic-bezier points) and `MOTION_CSS` (the same tokens as `var()` strings). They are generated from the DTCG sources. The `compat/mdx` bridge now reads the public `--a63-motion-*` tokens, so MDX motion stops under reduced motion. The Sidebar, CopyButton, ConnectedPanel and MediaLightbox recipes take their timings from the motion tokens instead of literal milliseconds; the Sidebar now slides on the standard curve at the normal duration and stops under reduced motion.
