---
'@atom63/styles': patch
---

`atom63Styles()` from `@atom63/styles/vite` also writes the theme rules so a browser matches them faster. A style change on a window of 1,800 elements takes 14 ms instead of 100 ms in OS63, and its stylesheet is a fifth smaller. The styles themselves are the same.
