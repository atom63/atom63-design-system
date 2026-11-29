---
'@atom63/ui-react': minor
'@atom63/cli': patch
---

`MediaLightbox` treats a `render` item as a page to read. Its chrome stays up instead of idling away, since pointer moves over an iframe never reach the lightbox and nothing could bring the chrome back (#399). It shows no zoom pair and takes no pinch, double-tap, wheel or key zoom; the new `MediaLightboxItem.zoomable` turns zoom back on (#396). Its slide is padded clear of the chrome, so content sized `100cqw` by `100cqh` fills the clear area, and the dialog publishes the chrome's extent as `--a63-media-lightbox-inset-top` and `--a63-media-lightbox-inset-bottom`, safe areas included. The custom box is no longer held to the photo's 92vw cap, which clipped slide-sized content. Overlay Buttons in the `actions` row take the same dark glass as the toolbar, so they hold contrast above `sm` and over light content, and the counter is no longer dimmed below AA on the themed page (#398).
