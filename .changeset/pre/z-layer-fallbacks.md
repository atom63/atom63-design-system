---
'@atom63/ui-react': patch
---

The z-index fallbacks in the component recipes now equal their tokens (popover 970, menu 960, tooltip 980, base 10), so a host without the token layer stacks menus, popovers and tooltips in the same order as an Atom63 app. A recipe test keeps every fallback equal to its token.
