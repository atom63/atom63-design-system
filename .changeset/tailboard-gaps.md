---
'@atom63/ui-react': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
'@atom63/cli': patch
'@atom63/create': patch
---

- `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
- `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
- `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
- `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.
