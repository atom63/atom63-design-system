---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Tabs select as the arrow keys move focus (automatic activation, the WAI-ARIA APG recommendation when panels show without delay). Pass `activateOnFocus={false}` to `TabsList` to keep manual activation, where Enter or Space selects the focused tab, for panels that are slow or expensive to show. The Tabs contract's accessibility option `activation` is now `automatic`.
