---
'@atom63/styles': patch
'@atom63/design': patch
'@atom63/ui-react': patch
'@atom63/widgets': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.
