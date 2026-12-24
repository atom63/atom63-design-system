---
'@atom63/styles': patch
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
'@atom63/mdx': patch
'@atom63/inform': patch
'@atom63/cli': patch
---

Fixes from drawing every component of every package in every theme and mode.

- Tints are mixed in oklab, so a near-neutral tint no longer turns pink: Sheet and Drawer footers, selected setting buttons and diagram nodes in Aqua.
- Round controls over a Carousel and a ScrollableList are square in Retro and Terminal, like a round Button.
- InformBanner keeps its edge in Aqua and Retro, and InformDialog's title sits on the caption bar in Retro and Terminal, icon included.
- A Drawer's handle shows in every theme, and Terminal's hover and selection fill is tinted instead of grey.
- Hovering an outer ScrollArea no longer reveals the scrollbars of the ones inside it.
- Code blocks take the colours of the nearest mode, so a light block on a dark page is readable.
- MediaPlaceholder draws its dashed edge, a colour swatch's checkerboard stays inside its edge, and MdxResourceList lays out by its own width.
- MdxSourceEditor loads in bundlers that hand it the CommonJS editor module.
- A selected setting button's icon is legible in dark mode.
