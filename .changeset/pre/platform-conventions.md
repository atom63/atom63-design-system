---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': minor
---

Components follow the habits of the system chosen with `os`, in any theme. `UIProvider` takes `os`, and the personalization controller passes on the one the person picked.

- The actions in AlertDialog, Dialog and Sheet footers take the system's order: main action last on macOS, first on Windows. Tab order follows, and an alert dialog still starts focus on Cancel. Write footers with Cancel first.
- `KbdGroup` and the menus' and command palette's shortcut parts take `keys` (`Mod+K`, or `platformCommands.rename`) and write them for the system and the keyboard. `useShortcut` answers the same keys.

Without `os`, nothing changes. An app that uses the personalization controller already has an `os`: with `windows` chosen, its dialogs now lead with the main action.
