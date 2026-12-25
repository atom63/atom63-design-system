---
'@atom63/ui-react': minor
'@atom63/ui-foundation': minor
'@atom63/design': minor
'@atom63/styles': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

`LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.
