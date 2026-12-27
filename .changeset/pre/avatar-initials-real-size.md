---
'@atom63/ui-react': patch
---

Avatar initials stay centred when a class or a style resizes the frame. They were centred from the `size` step, so in a larger frame they sat too high.
