---
'@atom63/ui-react': patch
---

Button no longer shrinks below its label in a crowded row (`flex-shrink: 0`), so a short action such as 「写一句」 is not cut to 「写…」 by its siblings. A label wider than the whole container still truncates. CardFooter, ItemHeader, ItemFooter and ItemActions wrap, so buttons that do not fit move to the next line instead of overflowing. Follow-up to #387.
