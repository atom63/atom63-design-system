---
'@atom63/cli': patch
'@atom63/ui-react': patch
---

The `useAppUpdate` toast has a close button, whatever the Toaster's setting, so it can be put off from the keyboard. Closing it no longer ends the watch: `watchForUpdates` calls `onUpdate` once for each new deploy instead of once in all, so the next deploy is offered and the one the reader closed is not. `useAppUpdate` takes a `position` for this toast alone, for a page whose Toaster sits over its header.
