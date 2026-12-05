---
'@atom63/styles': minor
'@atom63/ui-ios': patch
---

`@atom63/styles/motion` adds springs and ready-made transitions for Motion, so an animation in JavaScript stops hand-rolling `{ type: 'spring', stiffness, damping }`:

- `MOTION_SPRING.snappy` (0.25s, no bounce), `.smooth` (0.45s, no bounce) and `.bouncy` (0.45s, bounce 0.2), in Motion's `{ type: 'spring', visualDuration, bounce }` shape.
- `MOTION_TRANSITION.fast`, `.normal`, `.slow` and `.overlay`: a duration in seconds with its public curve.
- `motionTransition(transition, reducedMotion)` returns `MOTION_REDUCED` (`{ duration: 0 }`) under reduced motion.

SwiftUI gets the same springs as `AtomTokens.Motion.Spring.snappy`, `.smooth` and `.bouncy`.
