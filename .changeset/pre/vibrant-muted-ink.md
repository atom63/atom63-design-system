---
'@atom63/styles': minor
'@atom63/ui-foundation': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

Draw secondary text over media and on a weather face with `mix-blend-mode: plus-lighter` instead of a faded white. New tokens `--a63-on-media-muted-foreground` and `--a63-on-media-muted-blend`, and `--a63-weather-muted-blend` beside `--a63-weather-muted-foreground`; the utilities `text-on-media-muted` and `text-weather-muted` set each ink with its blend. Plus-lighter adds 60% white to the ground instead of mixing 70% white into it, so the line keeps the picture's or the sky's hue instead of turning a milky grey, and on every weather tone it reads no lower than before. Aqua, retro and terminal keep the normal blend (a dark text-shadow or an opaque ink), and forced colors turn both blends to `normal`.

Consumers: `--a63-weather-muted-foreground` is now white at 60% in the default and modern themes. Draw it with `text-weather-muted` (or add `mix-blend-mode: var(--a63-weather-muted-blend)`) and put `isolate` on the weather face; without the blend the line is fainter than before.
