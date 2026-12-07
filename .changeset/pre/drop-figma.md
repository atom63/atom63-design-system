---
'@atom63/styles': minor
'@atom63/cli': patch
'@atom63/create': patch
---

The Figma pipeline is removed. `@atom63/styles` no longer exports `./figma-sync.json`, token manifest entries no longer carry a `figma` mapping (`Atom63TokenFigmaMapping`, `Atom63FigmaTokenManifest` and `Atom63FigmaTokenManifestEntry` are removed, and so is `summary.figmaMappedDeclarations`), and the `tokens:apply` patch importer is gone. `atom63 token` no longer prints a Figma path. The site starter no longer mentions SwiftUI and Figma.
