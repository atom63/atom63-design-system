# Thread 2026-12-24: one page to review every theme

A project thread. YZ asked: "下一步，我没有没有方案更全面的one pager一样可以review不同theme的ui结果".

## Outcome

Pull request #997. The docs site has a Theme review page, `/themes/review`. It draws the real components in Modern, Aqua, Retro and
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

## Open

Seen on the page, not changed here:

- On a phone the Dialog footer has square bottom corners that show outside the rounded popup: `dialog.css` rounds the
  footer only from 640px.
- In Retro and Terminal, which are square, the chat suggestions, the composer's send button and Switch stay round.
- The Message tail leaves a stray corner on a square bubble.
- Terminal sets some text in sans (dialog titles, descriptions) and some in mono.
- In light Aqua the Frame's inner panel hardly separates from its tray.
