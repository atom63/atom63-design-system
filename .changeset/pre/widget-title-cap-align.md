---
'@atom63/ui-react': patch
---

Centre the `WidgetCardTitle` icon on the label's capitals. The label's line box is trimmed to its cap height with `text-box`, so uppercase chrome labels no longer sit about 1.75px above the icon's centre; browsers without `text-box` keep the previous layout.
