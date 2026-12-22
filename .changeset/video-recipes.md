---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': patch
---

Draw VideoDialog, VideoModal and Video from recipes, and Image's placeholder from its recipe.

- VideoDialog's scrim takes the scrim backdrop blur (`--a63-scrim-backdrop`, 4px) like Dialog, Sheet and Command, where it blurred 8px; the player enters from 98% scale in the control-feedback motion, as a Dialog does.
- VideoModal's trigger shows on `:hover` and `:focus-visible` from CSS instead of a hover state in React; the preview, plate and ring ease in the normal-length motion.
- VideoThumbnail fades its first frame in with Image's reveal motion (`IMAGE_MOTION.reveal`), so a video tile and a photo tile arrive alike.
- New contracts: `video-dialog`, `video-modal`, `video`. Image gains the `placeholder`, `placeholder-text`, `skeleton` and `fill` parts.
