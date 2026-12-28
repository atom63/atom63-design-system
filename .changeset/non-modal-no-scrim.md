---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

`DialogContent`, `SheetContent` and `CommandDialogPopup` draw no scrim under `modal={false}` and let the page behind take input, as `DrawerContent` already does. For a dialog that should dim the page and still leave it in use, put `DialogOverlay` in a `DialogPortal` of its own.
