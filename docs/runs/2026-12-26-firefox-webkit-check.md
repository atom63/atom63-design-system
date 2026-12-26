# The fixes of 2026-12-25 in Firefox and WebKit (2026-12-26)

YZ asked for the next step ("xiayibu"). The coordinator picked this one: #1025 said its fixes were not checked in Firefox,
WebKit or on a phone. #1020 and #1027, from the same day, were checked with it.

## Outcome

The behaviour that was driven in #1020, #1025 and #1027 holds in Firefox 159 and WebKit 27.2 (Playwright 1.65.2's builds, on
Linux). Checked with real clicks and keys on the built Storybook, side by side with Chromium:

- LoadingRegion (fast and slow loads, hidden during the hold), ToolbarLink arrow keys, MediaLightbox with `actions` (three
  sizes, the dock growing by a caption), GitHub Markdown at phone width, PageTitle in its own scroller.
- ButtonGroup while pressed, SegmentedControl under CSS zoom and a scale, ChatComposer wrapping and going back, InputOTP
  typing, TextTicker under reduced motion, icon sizes in Command, AvatarGroupCount and Spinner.
- Dialog and AlertDialog closing, and the keyboard pattern tests (`a11y` project): 280 pass, 2 expected failures.

One bug turned up, older than those pull requests: a card-sized ArtPlate cut off long text in WebKit. It is fixed.
The fix also lets the card fill a taller row, so in a LayeredScene taller than the card's shape the picture reaches the foot
of the scene; before, it stopped short in every browser, and the theme review baseline had recorded that.

ui-react's browser tests now run in Firefox and WebKit too (`pnpm --filter @atom63/ui-react test:cross-browser`), nightly and
before a release, in the `cross-browser` job. Until now that job only rendered stories.

## Gotchas worth keeping

- **WebKit gives a box with `aspect-ratio` no automatic minimum height once it clips**, `overflow: clip` and `contain: paint`
  included, so its content does not make it grow. Put the ratio on a box in the same grid cell instead.
- After an animation is cancelled, `animation.finished` is a new, pending promise. Read it before the cancel.
- Firefox throws on `setPointerCapture` for user-event's made-up pointer, and keeps a closing dialog mounted for longer than
  a frame. Both are test matters: real input works.
- The golden recipe cells stay Chromium-only: they force states through DevTools and read `computedStyleMap`.
- A cloud session can run Playwright's own Firefox and WebKit: take `/ms-playwright` from the layers of
  `mcr.microsoft.com/playwright:v<version>-noble`, run `playwright install-deps firefox webkit`, and set
  `PLAYWRIGHT_BROWSERS_PATH`.

## Open

- Safari on a real Mac, iPhone or iPad is still unchecked: touch, the on-screen keyboard, safe areas and Safari's own toolbar.
- The ArtPlate fix reaches the apps with the next beta, which needs YZ's yes.
