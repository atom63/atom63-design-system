---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Add Prose: plain HTML from Markdown, a CMS or an agent (headings, paragraphs, links, lists and GFM task lists, quotes, code, tables, images and rules) set in the system's type ramp and reading colours. Wrap react-markdown output or stored HTML in it instead of styling each element. `size` is `sm` for a panel or window, `md` (default) for an article and `lg` for a long read; `render={<article />}` changes the element. Its rules have no specificity, so a class on an element inside wins. Prose table cells wrap and a wide table scrolls inside itself, and a task list shows its checkbox without a bullet. MDX documents keep using `@atom63/mdx`.
