---
'@atom63/demo-recorder': patch
---

Push-ins are sharp: frames are rendered at the scale each shot needs (the output width over the viewport, times the camera's zoom, 3x at most) instead of coming from the screencast, which gave CSS-pixel frames whatever the device scale factor, so a zoomed shot was upscaled. Wide shots get sharper too.
