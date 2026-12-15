---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/eslint-plugin': patch
---

AlertDialog takes a `container`: the alert dialog renders into that element and covers only it, traps focus in the popup, and leaves the page scrolling and in reach (so the popup no longer claims `aria-modal`, and it does not stick to the bottom on a phone). A confirmation that belongs to one region, such as a chat panel, no longer needs a hand-built popup around the AlertDialog parts.

A new `part-within-root` rule in `@atom63/eslint-plugin` reports a part placed outside the root its recipe styles it under, such as an `AlertDialogHeader` inside a hand-built `DialogPrimitive.Popup` or a `CardTitle` inside a `DialogPopup`. Since beta.45 the recipes style parts only inside their root's class, so such a part renders unstyled. It is on in `recommended`.
