---
'@atom63/styles': minor
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/inform': patch
'@atom63/widgets': patch
---

Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.
