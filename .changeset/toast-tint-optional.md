---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': patch
---

A toned toast (`toast.success`, `toast.error`, …) now keeps the overlay fill and border of a neutral one and shows its tone in its icon and status word. The status tint is opt-in: `richColors` on the Toaster tints every toned toast, and `{ richColors: true }` in a toast's options tints that one, as in Sonner. Toaster's contract gains the `tints` list (`none`, `status`) and its recipe the `tint` axis; a binding axis may now map a recipe value to the value a library writes (`values`).
