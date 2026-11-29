---
'@atom63/styles': minor
---

Add a public token tier. `src/tokens/public-tier.json` (exported as `@atom63/styles/tokens/public-tier.json`) lists the 59 tokens a product may read and override: the semantic roles behind the shadcn role table, the brand ramp (read-only), the scale knobs, the safe-area insets (read-only) and the media tokens. The token manifest (`@atom63/styles/tokens.json`) now gives every entry a `tier` (`public` or `internal`), marks the public ones `lifecycle: stable`, and adds a `publicTier` map and a `summary.publicCssVariables` count. No token value changes.
