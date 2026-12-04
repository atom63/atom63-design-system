---
'@atom63/ui-react': minor
---

`UIProvider` takes `labels` to translate the words components add on their own: the close button of Dialog and Sheet, the Autocomplete and SearchField buttons, the Spinner, Pagination, Carousel arrows and dots, CopyButton, CommandInput and the Sidebar toggle. A nested provider merges over its parent, and a component's own `label`, `aria-label` or `children` still wins. `useUILabels`, `defaultUILabels` and the `UILabels` type are exported.
