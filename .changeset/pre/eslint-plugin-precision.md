---
'@atom63/eslint-plugin': patch
---

Fewer false findings. `no-raw-value` passes grid tracks and aspect ratios that hold no length or colour (`grid-cols-[auto_minmax(0,1fr)]`, `aspect-[4/3]`), since no token stands for them; `grid-cols-[12rem_1fr]` still counts. `no-component-override` passes `Atom63Theme` and `UIProvider`, whose className paints the page they scope rather than a recipe. `no-raw-control` now points an `<a>` at `DestinationLink`, the component that exists, instead of `Link`. The replication benchmark and vibe measures share these definitions, so their escape counts drop by the same findings.
