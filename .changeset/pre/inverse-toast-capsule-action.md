---
'@atom63/cli': patch
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

`Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
variant keeps its visible close button.

`atom63 optical`: the `label` rule also measures the words before an icon.
