---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': minor
---

Menubar takes `variant="ghost"`, with no box of its own, for a bar that sits on a desktop's menu bar or in a window. `useShortcutResolver` resolves shortcuts one at a time, for a list of commands whose length changes, and `useKeyboard` says whether the person has Apple's keyboard or a PC's. `platformConventions` says where each system keeps an app's menus: at the top of the screen or in the window.

`@atom63/desktop`, not published yet, draws and answers an app's commands from one definition: `WindowMenubar`, `AppMenubar`, `AppMenuItems`, `useAppShortcuts` and `listAppCommands`.
