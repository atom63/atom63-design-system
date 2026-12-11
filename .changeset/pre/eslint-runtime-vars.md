---
'@atom63/eslint-plugin': patch
---

`unknown-token` (and `atom63-craft-css`) no longer report the `--a63-*` variables a ui-react component sets at runtime, such as AppView's `--a63-app-view-top-bar-size`, `--a63-app-view-bottom-size` and `--a63-app-view-tab-bar-size`. The rule data now collects them from the components' `style.setProperty` calls (#697).
