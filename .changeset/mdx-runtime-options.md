---
'@atom63/mdx': patch
---

`compileMdx`, `useMdxRuntime` and `MdxLivePreview` take options. `format: 'md'` reads plain Markdown, `remarkPlugins` and
`rehypePlugins` run your own plugins, and `allowCode: false` drops the code an MDX file carries (imports, exports,
expressions, spreads, scripts and event handler strings) while its blocks still render. Runtime Markdown now reads GitHub
Flavored Markdown, as the build does; pass `gfm: false` for the old reading. `useMdxRuntime(source, 300)` still works.
