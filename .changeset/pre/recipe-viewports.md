---
'@atom63/design': patch
'@atom63/ui-react': patch
---

Recipes can name a viewport step: a rule's `when.viewport` holds from that width up, with the steps
(`sm` 40rem, `md` 48rem, `lg`, `xl`, `2xl`) in `policies/viewports.json`, the widths the type scale
and Tailwind already break at. Golden cells draw every cell again at each step a recipe names.
LayeredScene is drawn from a recipe: its copy's spacing and its stage's width, margins, radius and
shadow, wider from the medium viewport up. Its layout breakpoints now read the same 48rem step.
