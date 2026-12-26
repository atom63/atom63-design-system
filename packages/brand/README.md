# @atom63/brand

The ATOM63 logo as React components, for this repository's docs site and Storybook. The package
is private and is not published to npm: the logo is not part of the design system's public
surface. The ATOM63 name and logo are not covered by the repository's MIT license (see
[LICENSE](../../LICENSE)).

Every mark is an inline SVG drawn in `currentColor`, so it
takes the color of the text around it; `colored` paints the symbol with `--a63-action-primary`,
which follows the active brand and mode.

```tsx
import { AppLogo, Atom63Logo } from '@atom63/brand'

<AppLogo variant="symbol" height={24} />
<AppLogo variant="horizontal" height={32} colored />
<Atom63Logo height={32} />
```

| Export | Use |
| --- | --- |
| `AppLogo` | The symbol, the wordmark, or both in a `horizontal` or `vertical` lockup. `height` sets the symbol size; the wordmark and gap scale from it. |
| `Atom63Logo` | The monogram mark (40 × 48). |
| `LOCKUP` | The proportions of the combined logos, for renderers that cannot use `AppLogo`. |
| `SYMBOL_SVG`, `SYMBOL_SMALL_SVG`, `WORDMARK_SVG` | Raw path data, view boxes and fill rule, for favicons, canvases or other renderers. Paint them with their `fillRule`: without it the symbol is a solid shape. |
| `SYMBOL_SMALL_BELOW` | The height, 32px, under which `AppLogo` draws the small symbol. Use it in other renderers too. |

Each logo is an image named "ATOM63" (`title` changes it on `Atom63Logo`). A lockup names the
whole group once instead of each part.

The package needs no stylesheet and no Tailwind: layout and color come from inline styles and
design tokens.

## One source for the logo

The drawings come from [atom63/atom63-brand](https://github.com/atom63/atom63-brand) (`logo/`), copied unchanged into
`src/logo/primitives.ts`, which names the commit. Change a drawing there first. The `LOCKUP` proportions match its
horizontal and vertical files, and `SYMBOL_SMALL_BELOW` is set here.

For code, `src/logo/primitives.ts` is the only place both are set. The other repositories copy
them from this file on `main`, and a scheduled check there fails when a copy differs:

- atom63-vite: `pnpm sync:brand-logo` (`AppLogo` and the project share cards), checked nightly.
- atom63-creative: `creative brand-logo` (the brand guidelines and the lockup SVGs), checked weekly.

Both read the exports as text, so keep the names `SYMBOL_SVG`, `WORDMARK_SVG` and `LOCKUP` and their shape.
