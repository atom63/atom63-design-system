---
'@atom63/styles': patch
---

The shadcn bridge (`@atom63/styles/compat/a63-from-shadcn`) now stops motion under `prefers-reduced-motion` exactly as the full stylesheet does: `--a63-motion-duration-normal` and `--a63-control-feedback-duration` drop to 0ms, and `--a63-motion-duration-fast` keeps its 150ms for colour and opacity feedback. Before, a shadcn host still animated Tabs panels, Collapsible content and every other normal-duration transition for people who asked for less motion.
