---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.
