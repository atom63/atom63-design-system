---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Add `edge` to Button and `variant="ghost"` to SelectTrigger.

- `edge="start" | "end" | "both"` pulls a Button out by its own inline padding (for an icon size, the space around its icon), so a ghost or link button's ink meets its container's inset instead of its hover box. Consumers no longer hand-roll negative margins for it. The contract lists the values as `buttonEdges` (`ButtonEdge`).
- `variant="ghost"` draws a SelectTrigger with no fill, edge or shadow at rest and a ghost button's fill on hover, for a trigger that stands in a title or a breadcrumb (`size="lg"` for a title). The contract lists `selectVariants` (`SelectVariant`), default `default`.

Both are recipe rules, so the golden cells carry their values for every renderer.
