---
'@atom63/inform': patch
'@atom63/design': patch
'@atom63/ui-foundation': minor
---

InformBanner draws from a recipe (`packages/design/components/inform-banner`), the first component outside `@atom63/ui-react` to do so: the recipe pipeline now reads web bindings from inform, widgets and mdx as well. The banner looks the same. It now sets `data-slot="inform-banner"` and draws its edge from `data-severity`, so it no longer adds an `a63-Inform-border-*` class; `SEVERITY_BORDER_CLASS` is deprecated and will be removed in a later release. `@atom63/ui-foundation` exports the banner's contract (`informBannerContract`, `informBannerSeverities`, `informBannerSlots`).
