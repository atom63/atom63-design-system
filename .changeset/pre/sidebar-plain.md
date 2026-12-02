---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/create': patch
---

`Sidebar` takes `variant="plain"`: no fill and no divider, so the column reads as part of the page it sits on, as a docs site's navigation does. In the icon rail it collapses to the same width as the default variant. The docs starter uses it in place of `className="bg-transparent"`.
