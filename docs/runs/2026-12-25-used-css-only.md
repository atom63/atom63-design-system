# Ship only the CSS an app uses (2026-12-25)

The second step of 「下一步」, after the page-tier tokens: #874. An app in one theme shipped every recipe and all four
themes. The coordinator gave the go-ahead, in line with YZ's standing instruction to continue with recommended steps.

## Outcome

- `@atom63/styles/vite`: `atom63Styles({ themes: ['modern'] })`, an optional Vite plugin. In a client build it removes the
  rules that need a component no chunk names, or a theme the app does not list. An app that does not add it gets the CSS
  it got before.
- Built CSS, before and after:

  | App | Before | After |
  | --- | --- | --- |
  | Starter, `app` kind | 1,271 KB (120 KB gzip) | 508 KB (59 KB gzip) |
  | Creative board, modern only | 1,357 KB (131 KB gzip) | 661 KB (79 KB gzip) |
  | Creative board, all four themes | 1,357 KB (131 KB gzip) | 1,101 KB (98 KB gzip) |

- Same rendering. The starter's five pages: 2,204 elements, no difference in any computed value. The docs site's theme
  review page with component pruning only, all four themes: 11,456 elements, no difference but the angle of a spinning
  spinner. With the docs built for modern alone, its modern specimens differ only in positions and page heights, because
  the other themes' specimens beside them lose their styles.
- The starters set the plugin up. The Vite installation page documents it.

## Agent choices, not YZ's

- A build plugin instead of one stylesheet import per component (option 1 in the issue). Imports from the components would
  change the cascade order and load twice beside `recipes.css` in apps that work today.
- Themes are listed by the app, never guessed from its code: a theme can come from storage or a URL.
- `@atom63/styles` depends on `postcss` and `postcss-selector-parser` now. A regular expression cannot tell a branch of
  `:is()` from a required class.

## Gotchas worth keeping

- **Editing CSS in `generateBundle` keeps the old file name.** A browser then mixes a cached stylesheet with a new build.
  The plugin renames the stylesheet by its new content, and feeds what decides the pruning into every chunk's hash, because
  a chunk names the stylesheets it loads. A test builds the same app six ways and fails if one name has two contents. The
  builds have to run in one folder: the bundler hashes module paths, so separate folders never collide and hide the bug.
- **A block's class name has to appear whole in the source** (`a63-Card-${part}`, never `a63-${name}`), or the plugin drops
  its rules. All 196 blocks do, and a test in `packages/styles/scripts/lib/vite-plugin.test.mjs` holds it.
- Tailwind scans every folder Git does not ignore. A build kept in `dist-old` beside the source adds utilities to the next
  one, so compare builds written outside the project.
- `getComputedStyle` lists registered custom properties in a different order from one page load to the next. Sort before
  comparing.

## Open

- App adoption after the next beta: atom63-creative (modern only), then atom63.io, OS63 and tools with `themes` left out
  wherever people can pick a theme.
- About 150 KB more (6 KB gzipped) sits in `@supports (color: color-mix(…))` fallbacks in the built CSS. Left alone: it
  changes what an old browser gets, for little on the wire.
