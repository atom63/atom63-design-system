---
'@atom63/ui-react': patch
---

`WidgetViewport` measures every viewport on the page through one shared `ResizeObserver` and reads all of them before writing any scale. It no longer measures synchronously in a layout effect, so a page of widgets pays one layout on its first frame instead of one per widget.
