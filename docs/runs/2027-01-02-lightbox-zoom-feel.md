# How a zoomed photo moves in MediaLightbox (2027-01-02)

YZ: 「另外看一下我们的lightbox组件 对标 https://ramka.dev/ 还差什么？」. The same touch script ran on atom63.io and on Ramka's
default preset in an emulated iPhone 13. Paging, the thumbnail morph, pull to dismiss and the keyboard were level; the gap was what a
photo does once it is zoomed.

## Outcome

One pull request, in `use-media-zoom.ts` with its arithmetic in `zoom-physics.ts`. No change to the look or the API.

| Gesture | Before | Ramka | Now |
| --- | --- | --- | --- |
| Flick a zoomed photo | stops dead | runs on 123px | runs on 110 to 150px |
| Drag past an edge | hard stop | stretches 24px, springs back | stretches, springs back |
| Pinch below fit | nothing | 87%, springs back | 80%, springs back |
| Two fingers slide 60px while pinched | 0 | 60px | 60px |
| Two-finger trackpad scroll while zoomed | nothing | pans | pans |

Also fixed: the finger left after a pinch could not pan; a double-tap on a photo with a largest zoom below 2.5x aimed wrong.

The pan limits now hold the photo's edge to the edge of the slide, clear of the dock, where they used to hold it to the photo's own frame.

## Release

YZ, 2027-01-02: 「好 先上beta」. ui-react beta.83 (#1154) is the only package with a new version. Merged 20 minutes after that, on npm
within 9 minutes of the merge. atom63.io took it in atom63-vite #773; the other apps wait for a later round.

On the site's production build, in an emulated iPhone 13, a flick coasts and a pinch below fit springs back; on beta.82 both stood still.

- Running `ci.yml` on `main` by hand before marking the Version Packages pull request ready shows a Firefox or WebKit failure early,
  while other pull requests are still landing. This one had none.

## Gotchas

- Measure a photo's place from the layout (`offsetLeft`), never from `getBoundingClientRect`: the open animation is still drawing it
  at the thumbnail when the zoom hook mounts, and limits taken from there left the photo off to the side for good.
- Measure at the start of each gesture. The photo is fitted again once the dock has been measured, and no resize event says so.
- Motion skips an `inertia` animation whose two keyframes are equal. Pass one: `animate(from, [from], { type: 'inertia' })`.
- A settle moves the transform to its target at once while the chrome follows on arrival. Anything that interrupts it (the gallery
  turning, a key in mid-drag) must reset both; an independent reviewer found four such cases, each now a test.
- The `ui-react` size budget moves from 178 to 181 kB: this adds 2.2 kB gzip to `./media`, nothing to the root.

## Open

- Measured in Chromium only. The feel needs a try on a real phone.
- Desktop Safari sends a trackpad pinch as gesture events, which the lightbox does not listen for. Not checked there.
- Ramka also has very large galleries, a photo with a side panel, a vertical feed and looping. Add one when a product needs it.
