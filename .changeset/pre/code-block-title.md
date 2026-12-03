---
'@atom63/mdx': minor
---

`CodeBlock` takes an optional `title`, such as a file name, and shows it in the header in place of the language. In MDX, write it on the fence: ```` ```md title="AGENTS.md" ````. The `figure` that rehype-pretty-code wraps around a titled fence now moves its caption into the block's header, so the title no longer renders as loose text above the block. Any other `figure` renders as written.
