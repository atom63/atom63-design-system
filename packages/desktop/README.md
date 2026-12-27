# @atom63/desktop

The window of a desktop app and its commands, with the habits of macOS or Windows. Not published yet.

```css
@import '@atom63/styles';
@import '@atom63/ui-react/recipes.css';
@import '@atom63/desktop/styles.css';
```

```tsx
<UIProvider os="windows">
  <Window active={isFront} maximized={isMaximized}>
    <WindowTitleBar onClose={close} onMaximize={toggleMaximized} onMinimize={minimize} title="Notes" />
    <WindowBody>…</WindowBody>
  </Window>
</UIProvider>
```

- `os` decides the behaviour: which end the controls sit at, their order, names and shape, where the
  title sits, and whether the secondary click opens the window's menu. The data is
  `packages/design/policies/platforms.json`.
- The theme decides the look. Any theme works with either system.
- Position, size, stacking and dragging are the app's. Put drag handlers on `WindowTitleBar`; a press
  on a control, the window's or one you pass as `children`, does not reach them.
- The window menu has no Move or Size yet: they need the window manager.

## Commands

Define each command once. The menus draw it, `useAppShortcuts` answers its keys, and
`listAppCommands` hands it to a command palette.

```tsx
const menus: AppMenu[] = [
  {
    id: 'go',
    label: 'Go',
    items: [
      { id: 'back', label: 'Back', keys: platformCommands.back, run: back, disabled: !canGoBack },
      { id: 'forward', label: 'Forward', keys: platformCommands.forward, run: forward },
    ],
  },
]

useAppShortcuts(menus, { enabled: isFront })
```

- `WindowMenubar` draws the menus in the window on Windows and nothing on macOS, where the desktop
  draws an `AppMenubar` for the front app at the top of the screen.
- `AppMenuItems` draws the rows inside a DropdownMenu; pass it the menus to fold a whole bar into one.
- A key stays with a text field that would use it, an open menu and a modal dialog.
- The hook marks a key it takes with `preventDefault` and skips one already marked. A desktop with
  window-level handlers of its own checks `defaultPrevented` in them and calls the hook first.
- Alt does not open the menus or underline their letters yet.

See the design system's Desktop page for examples.
