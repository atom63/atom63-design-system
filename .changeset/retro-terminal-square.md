---
'@atom63/styles': patch
'@atom63/ui-react': patch
---

Retro and Terminal draw every corner square. Under either theme the whole `--radius-*` ramp and `--radius-pill` are zero, whatever the Radius personalization axis says (switches, slider thumbs, badges and swatches turn square too), so Win98 bevels and terminal cells no longer mix round and square corners. Modern and Aqua recompute the ramp on their own scope, so a Modern or Aqua preview nested in a Retro page keeps its corners and pills. The appearance panel's Radius cards read "Square in Retro" (or Terminal) and turn off under those themes; `VisualChoiceControl` gains a `disabled` prop for that.
