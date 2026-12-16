---
'@atom63/ui-react': patch
---

Selected items in forced-colors mode now keep their text readable. Button, Command, Menu, NavigationMenu, PanelSettingButton, SegmentedControl, Steps, Table, Tabs, Toggle and ToggleGroup paint a selection as `Highlight` with `HighlightText`, and now set `forced-color-adjust: none` on it, so the browser no longer draws a Canvas backplate behind the text that hid it.
