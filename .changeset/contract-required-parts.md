---
'@atom63/ui-foundation': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Contracts can declare `composition.requiredParts`: a part that must appear inside another, with the reason. Dialog, AlertDialog, Sheet, Drawer (title in the popup), Select (trigger and popup), Tabs (list and tabs), Accordion (trigger and content in an item) and DropdownMenu (content) declare theirs. `atom63 component` and the docs contract section list them, and the new `complete-composition` lint rule reports a composition that leaves one out.
