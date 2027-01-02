# A Lightbox page to try by hand (2027-01-02)

The step after the promotion work (`2027-01-02-ds-promotion.md`): the viewer was only described, in a section of the Media page.

## Outcome

- `/docs/lightbox`: a live gallery of four pictures, a table of what to try by touch, mouse and keyboard, then the usage docs that
  were on the Media page, which now points here.
- `MediaLightbox` puts the keyboard focus on the thumbnail the photo closed into. It used to go back to the one it opened from,
  which is another picture once the gallery was paged.
- The blue mark of the current page in the docs sidebar sat 8px too high: it was drawn on the sidebar row's `::before`, which is
  the row's touch target and has its own height and shift. It is on the current row's `::after` now.

## Gotchas

- `Image` with `aspectRatio="fill"` takes its size from its box: without `size-full` it collapses, and the tile is empty.
- The wallpapers are ATOM63's own, drawn in code for OS63, so they need no credit.

- The sidebar row's `::after` is the hover plate on every row but the current one: a rule on all rows takes the hover fill away.
- A view transition hands over the closing thumbnail in the commit that unmounts `Lightbox.Content`, so Content never renders
  with it. Root keeps it and Content reads it in its cleanup. A test with only the `flip` transition misses this.
- `docs (1/2)` failed on a page this work does not touch: axe read the phone table of contents trigger while it swapped its label.
  `settleAnimations` in `route-check.mjs` counted elapsed time as quiet, and one long task on a busy runner passes any period. It
  counts looks now, and DOM changes too. To reproduce such a race, throttle the page's CPU 12 times over CDP.

## Open

- The gestures were run in Chromium, with touch emulated. Pinch and flick on a real phone are YZ's to try.
