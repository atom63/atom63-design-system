---
'@atom63/design': patch
'@atom63/ui-react': patch
---

TextTicker takes `autoPlay="once"`: the text scrolls past one time, then settles back on the truncated line with its ellipsis and no edge fade. Hover and focus still scroll it after. A pass of five seconds or less draws no pause toggle (WCAG 2.2.2).
