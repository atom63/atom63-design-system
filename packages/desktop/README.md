# @atom63/desktop

The window of a desktop app, with the habits of macOS or Windows. Not published yet.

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

See the design system's Desktop page for examples.
