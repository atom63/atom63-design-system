---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
---

The Modern theme takes shadcn/ui's default look (`base-nova`, neutral) as its visual baseline: a white page, panels and
controls, a neutral grey scale, light hairline borders, no shadow on controls, and shadcn's type sizes, padding and
radii. The brand accent stays, and Aqua, Retro and Terminal keep their own materials.

- Fields, unchecked boxes and off switches draw a light border or track in Modern. Under `prefers-contrast: more` they
  go back to a 3:1 edge.
- `CardFooter` is a muted band with a top edge. Pass `variant="bare"` for a footer that is only a line of text.
- New `--a63-action-destructive`, `-hover`, `-foreground` and `-border` tokens color the destructive Button and Badge;
  Modern draws them as a tint, the other themes as the solid danger fill.
- A theme nested in itself through another theme (Modern in Aqua in Modern) resolves its own values again.
