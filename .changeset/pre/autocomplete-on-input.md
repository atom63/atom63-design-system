---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

Autocomplete and Combobox now draw their fields with Input's chrome. `AutocompleteInput`, `ComboboxInput` and `ComboboxChips` render an InputGroup (`.a63-InputGroup`, Input's text field and in-field buttons), so Input's recipe draws them in every size and state, and they take Input's `variant` (`default`, `filled`, `plain`; contracts gain `variants` and `defaultVariant`). The visible changes: the disabled field fades to Input's 0.56 (was 0.64), hover strengthens the border on any pointer as Input's does, and the clear and trigger buttons are InputGroupButtons (icon-xs ghost buttons, named by `data-trigger-slot`). The autocomplete and combobox list now fades and scales in and out (the transition sat on an element Base UI never marks), and a Combobox chip on a `filled` field takes the control fill so it stays visible. An InputGroupButton keeps its quiet in-field look when a caller gives it its own `data-slot` (SearchField's clear lost it). The Autocomplete recipe keeps only the list's copy; Combobox's keeps the chips row, its text box and the chips.
