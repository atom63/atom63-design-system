---
'@atom63/ui-react': patch
---

ChatMessage's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference across every role and appearance, with and without an avatar and an error, in every look. The duplicate error and actions rules the hand-written stylesheet carried are gone.
