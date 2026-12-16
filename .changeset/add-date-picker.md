---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/design': patch
---

Add `DatePicker` to the `@atom63/ui-react/calendar` entry: a field that shows the chosen date, or a range with `mode="range"`, and opens a Calendar in a Popover. The field is Select's trigger, so it lines up with selects and inputs in a form (height, edge, focus ring, danger state); the date is written in the reader's locale or the one given (`locale`), the field is named by its label followed by the date it shows, and `name` submits it as ISO 8601. Choosing a day closes the calendar and returns focus to the field; a range closes after its second end. `UILabels` gains `pickDate` and `pickDates` for the placeholder.
