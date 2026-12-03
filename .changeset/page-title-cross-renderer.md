---
'@atom63/ui-foundation': minor
'@atom63/cli': patch
---

`page-title` gets a cross-renderer contract: `PageTitle` in React and `.atomPageTitle(_:display:)` in SwiftUI (a new modifier in Atom63UI over `.navigationTitle` and the large or inline title display), with `.atomPageGutter()` as the SwiftUI side of `Container`'s `--a63-page-gutter`. The page layout docs map page, container and section across the two renderers.
