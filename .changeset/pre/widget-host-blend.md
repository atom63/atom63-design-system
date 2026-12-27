---
'@atom63/ui-react': patch
---

Muted ink in a hosted widget now blends with the card face. The crossfade slot of `WidgetHostedShell` no longer sets `isolation: isolate`, and its layers (content and title) hold `will-change` only while they animate. Either one made an isolated group with a transparent backdrop, so `text-weather-muted` and `text-on-media-muted` drew as plain 60% white instead of adding light to the face.
