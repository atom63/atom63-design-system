# README, homepage and package texts say one thing (2027-01-02)

YZ asked for the outside of the system to keep up with its promotion: 「我们的ds需要做一整个宣发的包装改版，比如github readme，比如官网等等，要跟上宣传」.

## Outcome

- #1156. Every public text leads with "One React app. Any look. Mac or Windows habits." ([ADR 0012](../design-system/adr/0012-look-and-habits-positioning.md)): the README,
  the npm descriptions and READMEs, the docs introduction and the site metadata. YZ chose it on a card, 「外观和习惯分开选」.
- The homepage is one window of the system, with a Look knob and a Habits switch that change the whole page. YZ picked the mock
  (「对的 开工」), then asked for a second pass (「unslop一下，然后调用ui skill优化」) and accepted it (「可以继续」).
- The README opens with the homepage's knob turning, then one window in every theme, the habits clip, custom themes and OS63. The
  homepage has a share picture of its own, `apps/docs/public/landing/share.png`.
- Two component fixes found on the way (「再开工过程发现问题也要修进ds」): a Switch in a horizontal `PropertyRow` keeps its size, and
  today's dot in `Calendar` shows on a selected day in dark mode.
- YZ chose to put it live with the next beta: 「一起上线」.

## What broke, and gotchas

- A failed load of the three.js chunk made the homepage reload itself through the stale-chunk handler. A chunk the page can do
  without goes through `ignoreOptionalChunkErrors()` (`apps/docs/src/lib/optional-chunk.ts`), called before `installStaleChunkReload()`:
  Chrome runs window listeners in the order they were added, so a later capture listener is too late.
- axe read a label in the middle of its fade and reported its contrast. The route check now waits for running animations.
- GitHub gives a bare `<picture>` no space below it. Wrap it in a `<p>`.
- Animated WebP plays in a GitHub README, smaller and cleaner than a GIF. A `prefers-reduced-motion` source gives a still one.
- The brand's `og.png` is written by `sync-brand-logo.mjs`, so the homepage's picture is a separate file.
- Habits cover macOS and Windows only, and other systems have OS themes too. Never write "any operating system", "only" or "first".

## Open

- The homepage has not been tried on a real phone.
- Some buttons in the homepage's demo windows do nothing, such as Cancel and Print in the Print window.
- The knob is the homepage's own, not a component. Making it one is YZ's call.
- Next: how atom63.io and OS63 point here, then a page to try the Lightbox on.
