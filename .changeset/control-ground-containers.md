---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-react': minor
---

Controls stay visible on the system's own muted containers. Frame, a filled Card, a muted inset ItemGroup, the Dialog, AlertDialog, Sheet and Drawer footers, Sidebar and the side columns of a flush AppView now set `data-a63-ground` themselves, so a secondary Button, a Tabs or segment track, a Slider or a Badge inside them draws its fill one step deeper; a FramePanel or Card nested in one goes back to the normal fill. A filled Input and Textarea, Kbd and the Avatar fallback follow the ground too. New ground value `sidebar`, for `--a63-surface-sidebar`.
