---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': patch
---

AppView gains `scroll="document"`: the page scrolls the document instead of the main region, so a phone web app gets the browser's own scroll (collapsing toolbars, scroll restoration, pull to refresh). The top bar, bottom bar, tab bar and side columns stay sticky, and AppView publishes their sizes as `--a63-app-view-top-bar-size`, `--a63-app-view-tab-bar-size` and `--a63-app-view-bottom-size`. A new `mainRef` prop reaches the main element, and `ref` now reaches the root.
