# Five gaps found by an app (2027-01-02)

An app built on the system worked around five missing things. YZ: 「要 一起修了」. On the hover plate, 2027-01-01:
「hover可以做成scale hover plate inset那种吗」.

## Outcome

One pull request closes #1141 to #1145.

- **Hover plate** (#1142): `packages/styles/src/utils/hover-plate.css`. One box and one motion for every part that rests with no
  fill: ghost `Button`, `Item`, sidebar rows and actions, `SidebarNavTree`, the back link of `PageTitle`, the accordion trigger, the
  trigger of `ConnectedPanel`. `hover-plate` gives an app's own row the same. Each part's recipe still owns its fill. The five themes
  drawn after a system keep the hover still, through `--a63-control-hover-plate-*`.
- **`AccordionActions`** (#1141), **`Empty variant="plain"`** (#1144), **`MediaFrame`** (#1145).
- **Inverse `Toaster`** (#1143) stays between both edges of a phone screen.

Agent choices, not YZ's words: an accordion trigger takes the plate in place of its underline; menus, selects and command lists have no
plate, because the keyboard moves their highlight and it must arrive at once; a `MediaTile` has a surface of its own, so it has none.

## Gotchas

- A fill on `::after` covers whatever paints the element itself. Hover goes on the plate; pressed, open and selected stay on the
  element, and the plate steps aside there. A reviewer found four places where it did not: a grouped button, a window tool that is
  on, a pressed button in forced colours, an open sidebar row.
- A pseudo-element that reaches past a row makes a scrolling parent scroll sideways. `contain: layout` on the row turns what it
  overflows into ink, which no scroller counts.
- The current sidebar row's `::after` is the mark a theme may draw, so that row has no plate.
- `MediaFrame` measures its parent. In a parent that shrinks to its content it has no width; sizing it the other way would widen a grid
  column past a phone screen.
- `max-height` on a box as wide as its column breaks `aspect-ratio`. Limit the height through the width.

## Open

- It reaches the apps with the next beta, which needs YZ's yes.
