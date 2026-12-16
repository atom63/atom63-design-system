---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': patch
---

Add `CheckboxGroup`: it holds the checked values of a set of checkboxes as one list and stacks them. A `Checkbox` with `parent` inside it checks or clears every value in `allValues` and shows the mixed state when only some are checked. The checkbox contract gains the `checkbox-group` slot, and its spec the group part and four outcomes.
