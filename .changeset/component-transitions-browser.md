---
---

Collapsible and Carousel specify their transitions in `packages/design`. `pnpm generate:design` writes every transition case to `generated/transitions.json`, which each renderer runs: ui-react runs it in jsdom and, with `test:browser`, in Chromium, where components that need layout (Carousel) are proved.
