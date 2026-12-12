---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/styles': patch
---

Progress's fill and Tabs' panel entrance now read the public motion tokens `--a63-motion-duration-slow` and `--a63-motion-duration-normal` instead of the internal primitives `--duration-slow` and `--duration-normal`. The values are the same (500ms and 250ms), so nothing moves differently; a theme that retunes the public durations now reaches them too. Progress's contract names the public token.

The shadcn bridge (`compat/a63-from-shadcn.css`) now defines `--a63-motion-duration-slow` (500ms, 0ms under reduced motion), which Progress reads.
