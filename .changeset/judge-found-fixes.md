---
'@atom63/ui-react': patch
'@atom63/styles': patch
---

Fixes from the replication benchmark's visual judge:

- Avatar initials scale with the frame, at 40% of its diameter, so two letters keep clear space to the edge and the status badge at every size and form factor (#421).
- The Aqua gloss highlight on a Button follows the button's shape: on a wide rounded rectangle it spans the face instead of floating as a pill in the middle; pill buttons keep a pill highlight (#424).
- In the Terminal theme, incoming Message bubbles draw their text in a neutral colour through the new `--a63-message-incoming-foreground` hook, so a conversation no longer reads as a run of links (#423).
