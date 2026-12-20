---
'@atom63/mdx': patch
'@atom63/design': minor
'@atom63/ui-foundation': minor
---

PageMeta, MediaPlaceholder, ScrollStage, VideoBlock and CreditsBlock draw from the `mdx-page-meta`, `mdx-media-placeholder`, `mdx-scroll-stage`, `mdx-video` and `mdx-credits` recipes instead of Tailwind utilities and hand-written sheets. They render as before, except that the CreditsBlock trigger's hover plate now eases with the control feedback motion (150ms, the standard curve, no motion under reduced motion) instead of a fixed 200ms ease-out.
