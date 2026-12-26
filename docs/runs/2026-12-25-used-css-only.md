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
  | Starter, `app` kind, all four themes | 1,271 KB (120 KB gzip) | 948 KB (79 KB gzip) |
  | Starter, `app` kind, modern only | 1,271 KB (120 KB gzip) | 508 KB (59 KB gzip) |
  | Creative board, all four themes | 1,357 KB (131 KB gzip) | 1,101 KB (98 KB gzip) |
  | Creative board, modern only | 1,357 KB (131 KB gzip) | 661 KB (79 KB gzip) |

- Same rendering. The starter's five pages in each of the four themes, and again built for modern alone: 2,204 elements a
  theme, no difference in any computed value. The docs site's theme review page, components only: 11,456 elements, no
  difference but the angle of a running spinner. Computed values at rest; hover and open states were not compared.
- The starters set the plugin up without `themes`, since their settings offer all four. The Vite installation page
  documents it.

## Agent choices, not YZ's

- A build plugin instead of one stylesheet import per component (option 1 in the issue). Imports from the components would
  change the cascade order and load twice beside `recipes.css` in apps that work today.
- Themes are listed by the app, never guessed from its code: a theme can come from storage or a URL.
- The whole stylesheet stays in the build under its first name, beside the pruned one. A server build works that name out
  by itself (`import href from './app.css?url'`), and would link a file that is gone.
- Vite 8 only. On Vite 7, Rollup hashes a chunk before the others are rendered, so the hash can miss a component another
  page uses.
- `@atom63/styles` depends on `postcss` and `postcss-selector-parser` now. A regular expression cannot tell a branch of
  `:is()` from a required class.

## Gotchas worth keeping

- **Editing CSS in `generateBundle` keeps the old file name.** A browser then mixes a cached stylesheet with a new build.
  The plugin renames the stylesheet by its new content, and feeds what decides the pruning into every chunk's hash, because
  a chunk names the stylesheets it loads. A test builds the same app six ways and fails if one name has two contents. The
  builds have to run in one folder: the bundler hashes module paths, so separate folders never collide and hide the bug.
- An independent review found that the starters listed only modern while their settings offer four themes. The build check
  reads the starting theme from `index.html` and cannot see a theme a setting picks. It also found that a theme of the
  app's own was dropped in silence; the build now stops and names it.
- **A block's class name has to appear whole in the source** (`a63-Card-${part}`, never `a63-${name}`), or the plugin drops
  its rules. All 196 blocks do, and a test in `packages/styles/scripts/lib/vite-plugin.test.mjs` holds it.
- Tailwind scans every folder Git does not ignore. A build kept in `dist-old` beside the source adds utilities to the next
  one, so compare builds written outside the project.
- `getComputedStyle` lists registered custom properties in a different order from one page load to the next. Sort before
  comparing.

## Open

- About 150 KB more (6 KB gzipped) sits in `@supports (color: color-mix(…))` fallbacks in the built CSS. Left alone: it
  changes what an old browser gets, for little on the wire.
- The plugin could leave the whole stylesheet out of a build with no server part, so an app with a service worker does
  not have to filter its precache.

## App adoption (2026-12-26)

Main stylesheet, gzipped, before and after:

| App | Themes kept | Before | After | Pull request |
| --- | --- | --- | --- | --- |
| Creative board | modern | 131 KB | 79 KB | atom63-creative #454 |
| Tools | modern | 129 KB | 69 KB | atom63/tools #33 |
| OS63 | all four | 166 KB | 128 KB | atom63-vite #699 |
| atom63.io | all four | 168 KB | 143 KB | atom63-vite #699 |

atom63-learn is paused and not done.

- **A service worker precaches both stylesheets.** OS63's precache grew from 7,021 to 8,362 KiB until a Workbox
  `manifestTransforms` step (`apps/os63/vite-plugins/precache-used-css.ts`) dropped the stylesheet no page or chunk names.
- **To compare two stylesheets, freeze the page first.** Clocks, wallpapers and widgets change between two loads. Save the
  rendered DOM without its scripts, load that, swap the stylesheet in place, wait for its fonts, then compare. No computed
  value differed in Tools, OS63 or atom63.io; screenshots differed by at most 4 levels of 255 in a few pixels, which is raster noise.
