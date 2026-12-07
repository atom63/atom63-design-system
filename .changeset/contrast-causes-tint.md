---
'@atom63/styles': patch
---

Hold contrast as the surfaces tint. At the default settings (no tint) two colours move: the dark
`--a63-border-input` is six parts step 9 to four parts step 10 (#6e6e6e to #737373, 2.81:1 to 3.03:1 on
the dark overlay), and the light `--a63-border-danger` is step 600 at 64% instead of 62% (3.02:1 to
3.11:1 on the muted fill). With the tint, the light input border tints toward brand 600 (was 500) and
the dark one toward brand 400 (was 500); the light danger border turns opaque; `--a63-status-warning`
(light) moves toward step 700 and the light `--a63-status-success` switches to step 700 above 60% tint, with no blended band in between; the disabled
label darkens (light) or lightens (dark) with the tint; the light `--a63-text-secondary` darkens toward
brand 900 (was 800); in the terminal theme the dark `--a63-text-secondary` lightens with the tint and the
dark `--a63-border-input` grows more opaque with it. A plate scope from
`scripts/design-system/plate-palette.mjs` now sets `--a63-text-tertiary` too, picked with secondary on
the least favourable of the plate's page tone and the theme fills: tertiary at 4.6:1, secondary targeted
at 1.35 times that (the floor is 1.3); both follow the tint, checked after the tint mix from 0 to 100%,
and follow less of it where the full share would break them.
