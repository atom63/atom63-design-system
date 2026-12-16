---
'@atom63/ui-react': patch
---

Component-private custom properties no longer use the public `--a63-*` namespace: AppView's
`--a63-app-view-inset-*`, PageTitle's `--a63-page-title-inset-top`, Toaster's
`--a63-toast-icon-inset` and `--a63-toast-line-offset`, Prose's `--a63-prose-heading-gap`,
TextTicker's `--a63-text-ticker-*` and Dialog's `--a63-dialog-panel-fade-*` drop the `a63-` prefix
(Toaster's take its slot prefix, `--toaster-`). No consumer reads them and no computed style
changes.
Drawer's `--a63-drawer-closed-transform` and `--a63-drawer-translate-*` become
`--drawer-content-closed-transform` and `--drawer-content-translate-*`.
