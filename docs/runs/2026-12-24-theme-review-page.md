# Thread 2026-12-24: one page to review every theme

A project thread. YZ asked: "下一步，我没有没有方案更全面的one pager一样可以review不同theme的ui结果".

## Outcome

Pull requests #997 (the page) and #998 (the self-check). The docs site has a Theme review page, `/themes/review`. It draws the real components in Modern, Aqua, Retro and
Terminal side by side, in nine groups from buttons to whole views, light, dark or both. On a phone each group is a
strip that swipes from theme to theme.

- `theme-specimens.tsx` holds the specimens. A test fails when a component of the catalog is neither shown there nor
  listed in `themeSpecimenOmissions` with a reason, so a new component cannot be missed.
- On wide docs pages the Copy Page button no longer floats over the content.

## Gotchas worth keeping

- An overlay stays inside its pane when its portal container has a `transform`. `overflow: clip` with an
  `overflow-clip-margin` keeps the popup's shadow; Chrome drops a `calc()` there, so the margin is a plain length.
- A horizontal strip needs `position: relative`, or visually hidden text inside it widens the page on a phone.

- The docs shell locks the document (`overflow: hidden` on `html` and `body`) and scrolls inside. A page built from the
  docs styles without that shell cannot scroll: YZ hit this on a phone ("手机上无法上下滚动页面").
- Sonner toasts set `touch-action: none`, so a swipe that starts on one does not scroll the page.
- A mix of a tinted grey and a neutral one goes in `oklab`. In `oklch` the hue swings between them: Steps turned pink on
  Aqua's blue muted surface.
- The text roles are held to 4.5:1 on the muted surface over every brand, plate and tint, and the plate palette bounds how
  dark a theme's fills may go. A theme that needs more separation lightens its page or draws a line; it cannot deepen the
  muted fill.
- A `:root` alias of a theme token (`--a63-elevation-1`) is declared again on mode scopes only when something switches it
  there. The generator now does that for a theme's own mode pairs too.
- A label with `line-height: 1` and `overflow: hidden` cuts the tail of a g. Its clip box needs block padding, with a
  negative margin to take the room back.

## Self-check of Modern and Aqua

YZ asked: "我review前你先做一个自检查吧，前两个theme都有完整的ref推到优化过，但是后两个没有". This thread took Modern and Aqua; the
"Polish Retro and Terminal themes" thread took the other two, with the round controls and mixed fonts seen on the page.

Fixed: the Dialog footer's corners on a phone, the Message tail on a square bubble, cut descenders in Badge, Toggle and
SegmentedControl, and in Aqua the warm greys, the faint separators, the dark-mode edges, the Frame's inner panel and the
elevated Card. Modern needed nothing of its own.

## Open

- A filled Card and the muted Badge stay quiet on light Aqua, because the muted fill is at its floor.
