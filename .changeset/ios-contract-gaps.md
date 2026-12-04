---
'@atom63/ui-foundation': minor
'@atom63/cli': patch
---

Amount becomes a cross-renderer contract: `Amount` in React and `AtomAmountText` in SwiftUI, strict parity, with conformance evidence on both sides. The badge cross-renderer required states use `primary` instead of `accent`, matching the iOS rename, and the badge intent lists `accent` as an alias of `primary` on iOS.
