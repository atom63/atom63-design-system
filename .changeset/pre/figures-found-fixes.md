---
'@atom63/design': patch
'@atom63/ui-react': patch
---

Fixes found while drawing every component's states on its docs page. A size utility now sizes `Spinner` and
`AnimatedCheck`, and a parent that sizes its icons sizes them too. An icon in a `CommandItem` is 16px
unless a class sizes it; an icon's `size` prop does not. A press on a
quiet `ButtonGroup` member shows the selected fill. `SegmentedControl`'s plate covers its segment under CSS `zoom` or a
scale. `ChatComposer` opens as a block when its first value wraps. `InputOTP` takes `defaultValue` without a React
error. `AvatarGroupCount` keeps its icon size with a `label`. An external `DestinationLink` ends its underline with the
last word. `TextTicker` under reduced motion keeps its truncated text under the pointer. A `SidebarNavTree` section
without a page keeps the row gap between its icon and label. `PageTitle` collapses inside a scroller of its own, not only when the page scrolls. A
`SidebarMenuAction` stays on its row while the row's sub-list is open.
