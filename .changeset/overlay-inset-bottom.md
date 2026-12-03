---
'@atom63/styles': minor
'@atom63/ui-react': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Overlays can leave room for persistent bottom chrome. A new public token, `--a63-overlay-inset-bottom` (0 by default), is the room a dock or player bar takes from the bottom of the viewport while overlays are open. Set it once on `:root`: Dialog and AlertDialog end above it, and Sheet and Drawer pad their content past it where they reach the bottom edge. `--a63-drawer-gutter` (6rem) is now a public token too, so a host can read the drawer's gutter instead of the recipe's internal `--a63-drawer-viewport-gutter`, which keeps working.
