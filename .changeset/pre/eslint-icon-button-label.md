---
'@atom63/eslint-plugin': patch
---

Add `icon-button-label`: an icon-only control (a Button with an `icon*` size, or any `…IconButton`) with no `aria-label`, `aria-labelledby`, `title` or text inside is reported, since a screen reader announces it only as "button". The rule is in every config.
