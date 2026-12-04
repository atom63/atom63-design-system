---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Media grids: picking pictures and video stills.

- `MediaTile` gains `indicator="check"` (an on-media check over the picture's top-start corner, filled when pressed, icon replaceable with `checkIcon`), a `corner` slot over the top-end corner outside the button, a `muted` state for a tile set aside, and `tone` (`neutral` by default, `accent` for a selection that is one of the view's accent cues). The contract lists the new `indicators`, `tones`, `media-tile-check` and `media-tile-corner` slots and the `muted` state.
- `VideoThumbnail` takes `poster`, `alt` and `playback` (`auto`, the default and today's behaviour; `hover`; `still`, which draws only the poster through `Image` and fetches no video). It reads the `<source type>` from the path without its query or fragment, or from `type`; `isVideoSrc` ignores the query too.
- `Image` calls `onLoad` with the picture's natural size, `{ width, height }` (new `ImageNaturalSize` type). Callers that ignore the argument are unaffected.
