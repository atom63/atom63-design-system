---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': minor
---

AlertDialog places itself on a phone with `mobilePlacement`, as Dialog does. Migration: `bottomStickOnMobile` is `mobilePlacement="bottom"` and `bottomStickOnMobile={false}` is `mobilePlacement="center"`. The default has not changed: the bottom edge, and centred in a `container`.
