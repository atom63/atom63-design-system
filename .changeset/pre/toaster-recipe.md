---
'@atom63/ui-react': patch
---

Toaster's look is now generated from its recipe in `packages/design` (ADR 0010). Each toast carries `a63-Toast a63-Toast--<variant>`; its fill, edge, text colour and corner are `--toaster-*` slots in `toaster.css` that feed Sonner's `--normal-*` and `--border-radius` on the toast (no longer inline on the host); the status icon colours, the description, cancel, close button and action are recipe rules (with `!important` where Sonner's unlayered sheet paints them); and the toast's overlay contract or pill geometry at rest comes from the generated `toaster-style.ts` as its inline style, as before. The app font moves from the host to each toast. `toastOptions.style` still overrides the inline style.
