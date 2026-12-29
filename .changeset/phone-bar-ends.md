---
'@atom63/ui-react': patch
'@atom63/styles': patch
---

On a phone, a window's toolbar keeps the page's 16px margin at both ends: a plate starts on it, and where
the theme draws no plates the icon does, so the tools line up with the text under them. Tools without
plates sit evenly apart there, and the Windows theme's title takes the size of the other themes' titles.

The plates of the macOS theme stand 12px apart there and 12px above the line under the bar (were 8 and 4), so each
group of tools reads as one.

The colour sliders of the appearance panel keep their thumb and band inside their column at both ends, and on a touch
screen the band sits as near its name as any other control.
