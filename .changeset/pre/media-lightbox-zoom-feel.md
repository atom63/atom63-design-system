---
'@atom63/ui-react': patch
---

`MediaLightbox`: a zoomed photo now moves under the fingers as an object does. A flick coasts, an edge stretches and springs back, a pinch can go a little below fit and returns, two fingers carry the photo while they zoom it, and the finger left after a pinch keeps panning. On a trackpad, scrolling with two fingers pans a zoomed photo. A double-tap on a photo whose largest zoom is below 2.5x lands on the spot that was tapped, and the pan limits follow the photo as it is fitted now. Reduced motion lands every release at once.
