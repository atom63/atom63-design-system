---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

The stylesheets of ChatComposer, ChatConversation, ChatSteps, ChatSuggestions and ChatTypingIndicator are now generated from their recipes in `packages/design` (ADR 0010), which finishes moving every component with a recipe off hand-written CSS. They draw the same: no computed-style difference in any look, state or layout. The ChatSteps contract lists the trigger's `hover` and `focus-visible` states, and the ChatComposer contract lists `multiline`, the inline composer whose text has wrapped.
