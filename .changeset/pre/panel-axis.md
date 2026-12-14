---
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Add the panel personalization axis: `data-a63-panel="solid"` (the default) or `"translucent"`. Translucent makes the panel and overlay fills 80% opaque and blurs what shows through them (`--a63-surface-opacity`, `--a63-panel-backdrop`); a theme with its own surface material (aqua, terminal) keeps it on either value. `applyPersonalization` stamps the attribute, `parsePersonalization` reads it, `PANEL_OPTIONS` lists the values and the appearance panel shows a Panels choice when the controller has `setPanel`. `PersonalizationState.panel` and `setPanel` are optional, so existing controllers keep type-checking. The token manifest now types backdrop tokens as `blur`, not `color`.
