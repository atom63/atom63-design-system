# Theme rules every browser can index (2026-12-30)

The nightly WebKit run got slower from 26 to 30 December: the 100 theme stories went from 112 s to 272 s, and the list
page's `Themes` story passed its 15 s limit. The OS63 phone thread found it in the CI logs and asked whether real iPhones
pay for it too.

## Outcome

- **The cause is in the generated theme CSS.** A theme's rule for the scopes inside it ended in a list:
  `[data-a63-theme='aqua'] :is([data-a63-brand], .dark, …):not(…)`. Browsers file a rule under a class, attribute or tag
  of the element it styles and do not look into a list, so each of these was tried on every element, with a `:not()` that
  walks the ancestors. Tailwind then cuts each rule into dozens, one per `color-mix()` fallback: 975 of them in Storybook.
- **Two new themes doubled it.** macOS and Windows brought 573 such rules. Every page paid, a page of one theme too.
- **The fix is in the generator** (`stopAtNestedTheme` in `build-css-from-dtcg.mjs`): one branch per scope. The specificity is
  the same. `theme-selectors.test.mjs` fails on a theme rule no browser can index.
- **OS63 and atom63.io were not slow.** `atom63Styles()` has rewritten these rules at build time since #1066. What paid was
  everything without the plugin: this docs site, Storybook and its tests, and dev servers.

Style work in WebKitGTK 2.52, a production Storybook build, the story taken out and put back:

| | 26 December | Before | After |
| --- | --- | --- | --- |
| List page, phone, one theme (364 elements) | 122 ms | 246 ms | 9 ms |
| Item, all themes | 66 ms | 195 ms | 22 ms |
| List page, all themes | 1,057 ms | 2,945 ms | 118 ms |

The docs site at phone width: 336 ms to 21 ms. Chromium gains too: the one-theme list page goes from 21 ms to 2 ms.
OS63's own build: 12 ms before, 11 ms after.

2,206 custom properties compared on 876 randomly nested scopes, before and after: no difference.

## Gotchas

- **A build-time fix in a plugin hides the cost, it does not remove it.** #1066 fixed OS63 and left the source as it was, so
  the next theme doubled the cost where nobody measured.
- The guess was `:not(… *)` in general and `theme-scope.css`. Removing groups of rules in the live page showed otherwise in
  half a minute: without `theme-scope.css` nothing changed, without the macOS and Windows rules the time halved.
- Putting `:not()` before the list instead makes it worse in Chromium (21 ms to 100 ms). Only a name the browser can index helps.
- WebKit without Playwright's download: Ubuntu's `gir1.2-webkit2-4.1` and a short Python script under Xvfb. Send
  `Cache-Control: no-store`, or a second build on the same port is served from the first one's cache.
- The CSS is longer without the plugin: the docs stylesheet goes from 2.0 to 3.5 MB before compression, 2 KB more over the
  wire with Brotli, and about 40 ms more to parse, once.

## Open

- Not measured on a real iPhone.
