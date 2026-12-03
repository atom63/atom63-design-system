---
'@atom63/ui-react': patch
---

`MediaLightbox` fixes found through the creative board (#544, #514, #406).

- Horizontal swipes on a `render` slide page again: its box gives the browser only the axes its content actually scrolls on, instead of every touch.
- The previous and next buttons show at every width, not only from `md` up, and not at all for a single item.
- Keys typed into a layer opened over the lightbox (a Drawer, Dialog or menu) no longer page, close it or trap focus in it.
- The counter sits on the on-media glass, so it stays readable over a white photo or page.
- A video is capped at the slide height less the chrome insets, so a portrait video no longer runs off a laptop screen, and videos have no zoom controls unless `zoomable: true`.
- A photo that fails to load shows a message and a Retry button, keeps its thumbnail when that loaded, and holds the chrome up. New labels: `imageError` and `retry`.
