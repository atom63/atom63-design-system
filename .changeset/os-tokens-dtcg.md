---
'@atom63/design': patch
'@atom63/styles': patch
---

The OS chrome tokens (`--a63-os-*`: title bar and caption-button geometry, launcher sizes, the Windows caption and taskbar paint) are now design data: `@atom63/design`'s `tokens/os.resolver.json`, an `os` axis with `macos` (the default, also on `:root`) and `windows` contexts, built to `@atom63/styles`'s `tokens/os.css`. The four keywords and the 100% sizes DTCG has no type for are in `os.native.css`. `@atom63/styles/os/macos` and `/os/windows` import it and keep only the legacy `--os-*` aliases and the Windows slot rules. Every value is unchanged; the tokens now sit in the `a63.tokens` cascade layer like every other token, and appear in the token manifest (tier internal).
