---
'@atom63/styles': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Make motion public. Five durations (`--a63-motion-duration-instant`, `-fast`, `-normal`, `-slow`, `-overlay`) and three curves (`--a63-motion-ease-standard`, `-emphasized`, `-overlay`) join the public tier as read-only tokens, with Tailwind utilities of the same names (`duration-normal`, `ease-standard`, …). `normal` and `slow` are new and, like `overlay`, drop to 0ms under reduced motion. Products can now build their own transitions without reading internal tokens or literal curves.
