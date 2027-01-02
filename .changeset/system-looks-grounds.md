---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-foundation": patch
"@atom63/ui-react": patch
"@atom63/cli": patch
---

The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `#252525` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.

The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.

Icons in icon-only controls follow the macOS look's shorter controls: 14px in the 24px button, where 18px nearly filled it.
