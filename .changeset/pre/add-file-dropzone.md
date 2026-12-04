---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Add FileDropzone: a zone that takes files dropped onto it or chosen with the system picker. The native file input covers the zone, so a click, Enter or Space opens the picker and screen readers announce a file button named by `label`, described by `description`. Drops are filtered by `accept` (MIME types, `type/*` and extensions) and reported through `onFilesChange` and `onFilesRejected`; without `multiple` only the first accepted file is taken. `orientation` is `vertical` (default, a centred block) or `horizontal` (a compact row); `busy`, `invalid` and `disabled` set the states, `draggingLabel` replaces the label during a drag, and `icon` replaces the upload icon or hides it with `null`.
