---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Show the choice in the appearance panel with a raised plate instead of a black or white ring.

- VisualChoiceControl and SwatchTokenControl are drawn as SegmentedControl is: a recessed tray in the theme's segment track treatment, and a raised plate that slides behind the chosen card or swatch. The cards drop their own edge and fill, and the choice takes each theme's material (Aqua's gel, Retro's bevel, Terminal's glow).
- Terminal shows which card and swatch are chosen: its neutral action colour is close to the panel, so the old edge and ring could not be seen.
- The panel's previews follow their card's text colour, secondary at rest and primary when chosen, so type scale and radius, whose names are hidden, have a second cue.
- The surface swatches spread over the panel's width, and each whole cell takes the pointer. In forced colours the swatches keep their colours and the plate takes the system highlight.
- New slots: `visual-choice-plate` and `swatch-plate`.
- AppearanceMenu draws the overlay's inner edge with its shadow, as the popover and the dialog do.
