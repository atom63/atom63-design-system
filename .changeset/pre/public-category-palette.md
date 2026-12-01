---
'@atom63/styles': minor
'@atom63/cli': patch
---

The category palette (`--a63-category-{hue}`, `-subtle` and `-subtle-foreground`) joins the public tier as a read-only group. Rule 9 tells products to draw content that carries its own colours with it, but the manifest marked it internal, so `check:craft` flagged every use as `internal-token`. `atom63 token` now reports these tokens as public and stable. The cap of 64 now counts only the tokens a product may override; read-only groups (environment, category) do not count.
