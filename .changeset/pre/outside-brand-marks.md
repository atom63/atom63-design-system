---
'@atom63/design': patch
'@atom63/cli': patch
---

The `content-colors` rule says where another company's mark keeps its exact colours: in an `.svg` file of its own, never
in a class, a style or a stylesheet. No check changes; `raw-color` still flags those values in classes and stylesheets.
