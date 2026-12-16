---
'@atom63/design': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/widgets': patch
---

The springs and tweens components run in JavaScript (the media lightbox, Image, CopyButton, ConnectedPanel, Carousel, CreditsBlock, ImageCompare, PageTableOfContents and the hosted widget shell) are now design data in `@atom63/design`'s `motion/component-motion.json`, printed into each package as one generated module per component. Values that a motion token already held (the scrim and standard curves, the fast and normal durations) read the token. Every value is unchanged.
