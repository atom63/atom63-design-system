---
'@atom63/styles': patch
'@atom63/ui-react': patch
---

Nested `UIProvider` scopes now apply every personalization axis. A nested `radius` scope recomputes the `--radius-*` ramp and the control radius (aqua, retro and terminal keep their own control radius there), and a nested `typeScale` scope recomputes every type step at each breakpoint and window size; both used to keep the values `:root` resolved. Aqua's tinted surfaces and terminal's phosphor palette now follow a mode set on a nested scope, and a theme-only scope under a mode set by the `<html>` class, keyed to the nearest mode scope. `UIProvider mode="system"` now stamps the OS colour scheme and follows changes to it, where it always stamped light.
