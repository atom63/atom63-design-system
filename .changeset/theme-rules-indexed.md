---
'@atom63/styles': patch
---

A browser matches the theme rules many times faster, also in an app that does not use `atom63Styles()` from `@atom63/styles/vite`. Each rule for the scopes inside a theme now names its class or attribute instead of ending in an `:is()` list, which browsers try on every element of the page. In WebKit, styling a phone page of 364 elements in one theme takes 9 ms instead of 246 ms. Every token keeps its value.
