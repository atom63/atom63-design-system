---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

TabBar destinations take a `badge`: a number or short string draws a count in the primary fill at the icon's top-end corner (capped at `99+`), `true` draws a dot, and `0` draws nothing. The badge is read after the label ("Board, 8"); `badgeLabel` sets the words. The tab-bar contract adds the `tab-bar-badge` slot and a cross-renderer contract that maps the bar to SwiftUI's `TabView` with `.badge(_:)`.
