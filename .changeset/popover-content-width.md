---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/design': patch
---

`PopoverContent` takes `width`: `reading` (default, the fixed reading width) or `content`, where the panel hugs what it holds, such as a calendar. DatePicker uses it and composes Select's trigger recipe, so it has no stylesheet of its own.
