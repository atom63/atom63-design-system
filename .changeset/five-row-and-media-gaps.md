---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

- **Hover plate.** What rests with no fill (a ghost `Button`, a linked or pressable `Item`, a sidebar row, an accordion trigger, the back link of `PageTitle`) draws its hover on one shared plate behind its content, which fades in and grows from just under its size. In a joined `ItemGroup` the plate keeps clear of the card's edge. An accordion trigger takes the plate in place of its underline. Themes drawn after a system keep the hover still, and reduced motion only fades. `hover-plate` gives an app's own row the same plate. The fill is now on `::after`: an app that overrides one with `hover:bg-*` writes `hover:after:bg-*`.
- **`AccordionActions`** holds the controls of an accordion row, beside its trigger and outside the heading, so a button in the row does not open it.
- **`MediaFrame`** holds one picture or video at its own ratio, as large as its width and a `maxHeight` allow, and has its size before the file has loaded.
- **`Empty variant="plain"`** draws no frame, for a page or a panel that holds nothing else.
- **`Toaster variant="inverse"`** stays between both screen edges on a phone and hugs its message there too.
