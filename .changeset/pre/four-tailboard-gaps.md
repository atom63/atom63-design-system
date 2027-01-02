---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

- **`MediaTile variant="plain"`** is the picture with its caption under it, with no fill and no padding, for a page of pictures. The hover shade and the pressed edge sit on the picture. A tile with its caption hidden keeps the height of its picture beside a taller tile.
- **`Toaster variant="inverse"`** draws its action and cancel as words in the pill's own text, with no fill at rest, after the message and its status icon. Its description, cancel and close button take the pill's colours in place of Sonner's, so the description is readable and the × stays in view under the pointer.
- **Hover plate.** On a touchscreen the plate shows while the finger is down and no longer stays on the row that was tapped last. The hover of `Button`, `ConnectedPanel`, `MediaTile` and the rows of `Sidebar` and `SidebarNavTree` needs a pointer that hovers too. `hover-plate` on an app's own row takes the fill of an accordion row (`--a63-surface-control-hover`), which is stronger than before. A `SidebarNavTree` row with a toggle keeps its plate for keyboard focus only, not after a click.
