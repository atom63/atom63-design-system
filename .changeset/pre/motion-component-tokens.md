---
'@atom63/styles': patch
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Three component motions that used hand-written durations now read motion tokens: `--a63-motion-disclosure-duration` (200ms, Accordion's panel and indicator), `--a63-motion-spinner-duration` (800ms, LoadMoreTrigger's spinner) and `--a63-motion-progress-sweep-duration` (1000ms, Progress's indeterminate sweep). The values are unchanged, and each drops to 0ms under reduced motion. The shadcn bridge defines them too. Accordion's and LoadMoreTrigger's contracts name the tokens.
