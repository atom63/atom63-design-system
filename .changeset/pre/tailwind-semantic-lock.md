---
'@atom63/styles': minor
'@atom63/ui-react': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

**Breaking:** the Tailwind theme (`@atom63/styles/tailwind`) exposes semantic colour roles only, and the default entry no longer loads the Tailwind palette.

Removed:

- Tailwind's default colours: `bg-red-500`, `text-white`, `bg-black/50` and every other `<hue>-<stop>`, `white` and `black` utility.
- The Atom63 primitive ramps as utilities: `bg-brand-<hue>-<stop>`, `bg-surface-<family>-light|dark-<step>`, `bg-success|warning|info|danger-<stop>` and the `white-<n>` / `black-<n>` alpha steps.
- `tokens/foundation/palette.css` (`--color-<hue>-<stop>`) from `@atom63/styles` and `@atom63/styles/tokens/foundation`. The `--a63-category-*` and weather tokens that read it now carry its values, so they render the same. Overriding a palette variable (`--color-blue-500`) no longer restyles the category and weather tokens; override the `--a63-category-*` token instead.

Migrate to the semantic role: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-success` / `bg-success-subtle`, `text-success-text`, `bg-category-<hue>` (with `-subtle` and `-subtle-foreground`), `text-on-media-foreground` and `bg-media-stage` over pictures.

Escape hatch: a prototype that needs the primitives imports `@atom63/styles/tailwind/open` instead of `@atom63/styles/tailwind`. It loads the full palette and restores all of the colour utilities above, including Tailwind 4.3's `mauve`, `olive`, `mist` and `taupe`, which the palette now carries too. It replaces the locked entry: never import both, since an `@atom63/styles/tailwind` imported after it resets the colours and drops the primitives again.

`@atom63/ui-react`'s prebuilt `utilities.css`, the lint rule data and the CLI index are regenerated against the locked theme.
