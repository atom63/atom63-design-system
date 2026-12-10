---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

DestinationLink's and Amount's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). They draw the same: no computed-style difference in every variant, tone, size, fraction placement and state, in every look. DestinationLink's contract now lists the `hover` state its recipe draws (`destinationLinkStates` is `rest`, `hover`, `focus-visible`).
