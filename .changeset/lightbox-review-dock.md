---
'@atom63/design': patch
'@atom63/ui-react': patch
---

`MediaLightbox` with caller `actions` keeps pictures and videos clear of its controls and dock, and its chrome stays up
instead of idling away, so nothing covers a picture while it is being decided on. A touch tap still hides the chrome,
and the picture holds still when it does. On a phone held sideways the dock is one row. A gallery without `actions`
still fills the screen and idles its chrome away. The floating controls now clear the notch: their safe-area inset had
no effect.
