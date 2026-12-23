---
'@atom63/ui-react': patch
---

Calendar no longer overflows a container narrower than seven full cells. On a 320px screen with iOS touch cells, the
seven columns now narrow together to the width there is, and the dates stay square. At any wider size nothing changes.

Pagination's list now holds its visually hidden labels, so a list that scrolls no longer widens the page with it.
