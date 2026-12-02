---
'@atom63/eslint-plugin': patch
---

`no-raw-control` no longer reports an element that only spreads the props it is given (`<a {...props}>{children}</a>`), such as the default anchor for a `renderLink` slot. The component it renders into supplies its classes and semantics. An element with attributes of its own is still reported.
