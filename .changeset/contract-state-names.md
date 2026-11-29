---
'@atom63/ui-foundation': minor
'@atom63/ui-react': patch
'@atom63/ui-ios': patch
---

Contracts use the canonical state and slot names. Input, Textarea and SearchField name their keyboard focus state `focus-visible` (was `focus`), Field and LoadMoreTrigger name their resting state `rest` (was `default` and `idle`), and each keeps the earlier name as a deprecated alias (`inputStateAliases`, `fieldStateAliases`, `loadMoreTriggerStateAliases`, …). `LoadMoreTrigger` now sets `data-state="rest"` where it set `idle`, and still accepts `state="idle"`. SidebarNavTree's contract lists the `data-slot` values it renders as `slots` (`sidebarNavTreeSlots`), replacing the `parts` list (`sidebarNavTreeParts`). ToggleGroup's contract now lists the `sizes` and `tones` its props accept, with their defaults. In SwiftUI, `AtomPaginationIntent.idle` has the raw value `rest`.
