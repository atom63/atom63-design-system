---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

MDX prose draws from a recipe (`mdx-prose`): the headings, body text, lead and small print, links, inline elements, inline code, code blocks without highlighting, quotes, lists, the rule, keyboard keys and disclosures. `mdxStyles.headings`, `mdxStyles.text` and those `mdxStyles.content` entries are now class hooks (`mdx-h2`, `mdx-body mdx-p`, `mdx-link`, …) instead of Tailwind utilities, so the prose renders from `@atom63/mdx/styles` without a Tailwind scan of the package. The prose renders as before, except a link's resting underline, which now takes the `--a63-mix-ink-faint` ink (32%, was 30%) and eases only its colour on hover. `MDXContentProvider`'s root is the prose root (`data-slot="mdx"`). The recipe expression schema gains the keywords `italic`, `disc`, `decimal`, `sub`, `super`, `dotted` and `help`.
