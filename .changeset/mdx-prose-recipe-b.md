---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

Draw the rest of the MDX article from recipes and remove `styles/base.css`. Tables, the article's rules for raw-JSX figures and body text, and the flow spacing of blocks (`mdxStyles.spacing`, now class hooks) join the `mdx-prose` recipe; captions, embedded media and raw-JSX figure media join `mdx-media`; a new `mdx-frame` spec draws the MDX frame's header and footer; an embedded code block in a frame item, a callout's flow and inner spacing and a key idea's paragraph spacing join their components' recipes. `mdxStyles.root` is now just the `mdx` hook and `mdxStyles.layout` is gone (the callout reads its spacing from its recipe). Table rows ease their hover veil with the Table's own control feedback instead of Tailwind's `transition-colors`.
