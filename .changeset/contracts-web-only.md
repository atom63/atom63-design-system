---
'@atom63/ui-foundation': minor
'@atom63/cli': patch
---

Component contracts describe the web renderer only. The iOS platform, the Swift fields of the cross-renderer contract (`catalogItem`, `swiftUIRenderer`, `swiftUIRendererByVariant`, `parity`, `platformAdaptations.swiftUI`), the `ContractParity` type and the `A11yIos*` types are removed. `atom63 component` describes the behavior contract instead of a web and iOS one.
