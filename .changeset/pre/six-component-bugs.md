---
'@atom63/ui-react': patch
---

Six fixes:

- `InformProvider` no longer breaks the page in a browser that blocks site data. Messages show as if none had been dismissed.
- `Chart` no longer crashes, or shows an empty tooltip, when its data shrinks while a category is being read.
- `DatePicker` in range mode starts a new range on the first press after opening, and reports it as `{ from, to: undefined }` until the second. An empty range submits an empty value instead of `/`.
- `FileDropzone` with a `name` puts dropped files in its file input, so the form submits them.
- `ScrollableList` with `draggable` lets the buttons and links inside be clicked.
- `Carousel` leaves the arrow keys to a field, slider or other control inside a slide that uses them. An `onKeyDown` handler can call `preventDefault()` to keep a key from changing the slide.
