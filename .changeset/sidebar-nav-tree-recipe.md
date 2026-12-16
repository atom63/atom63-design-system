---
'@atom63/ui-react': patch
'@atom63/design': patch
---

SidebarNavTree draws its group title, row colours and type, current-row plate in both tones, the
expand toggle's radius, colour, hover plate and focus ring, and the nested list's guide line from a
recipe. The tree's group now carries the `a63-SidebarNavTree` class. Each part keeps the weight
of one class, so a caller's class on a part still overrides it. No computed style changes.
