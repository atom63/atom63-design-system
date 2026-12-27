---
'@atom63/ui-react': minor
'@atom63/design': patch
'@atom63/ui-foundation': minor
---

The inform surfaces are drawn from recipes (`packages/design/components/inform`, `inform-banner`, `inform-corner-flyout`, `inform-dialog` and `inform-spotlight`), the first components outside `@atom63/ui-react` to be: the recipe pipeline now reads web bindings from inform, widgets and mdx as well. Nothing looks different. Every surface now styles its title and the banner its edge from `data-severity`, so the surfaces no longer add `a63-Inform-text-*` or `a63-Inform-border-*` classes, and `SEVERITY_TEXT_CLASS` and `SEVERITY_BORDER_CLASS` are removed: a surface of your own styles itself from `data-severity` the same way. The banner sets `data-slot="inform-banner"`. `@atom63/ui-foundation` exports the five contracts.
