---
'@atom63/cli': minor
'@atom63/design': patch
---

`atom63 optical <url>` measures the small misses a person sees at once: content off the shared edge, icons and labels
off centre, buttons too close for the space inside them, cut text, a part rounder than its box and menus from outside
the system. `--shots` saves enlarged crops in light and dark. Tests can run the same rules through
`measureOptical` from `@atom63/cli/optical`. A new rule, `optical-pass`, makes it a step before any screen is shown.
