---
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/create': patch
'@atom63/cli': patch
---

`Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.
