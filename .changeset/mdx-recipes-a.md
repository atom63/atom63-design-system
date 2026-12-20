---
'@atom63/mdx': patch
'@atom63/design': minor
'@atom63/ui-foundation': minor
---

The first MDX blocks are drawn from recipes in `packages/design`: StatCard (`mdx-stat-card`), the frame item that Compare sets side by side (`mdx-frame-item`), and Compare (`mdx-compare`). Their type, colours and spacing moved out of Tailwind utilities and `styles/base.css` into the recipes; the generated stylesheets are imported into `@layer components`, and the frame item's after `base.css`, so every rule keeps the precedence the utility it replaces had. The blocks render the same. Each now sets `data-slot` on its own parts (`mdx-stat-card-value`, `mdx-frame-item-body`, `mdx-compare-items`, ...), and `@atom63/ui-foundation` exports their contracts. Recipe expressions accept the `ch` unit.
