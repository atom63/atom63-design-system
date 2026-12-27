---
'@atom63/mdx': minor
---

Take `@atom63/ui-react` as a peer dependency instead of an exact-pinned dependency. The published range is `^` the `@atom63/ui-react` version `@atom63/mdx` was built against, so an app installs one copy of `@atom63/ui-react` and `@atom63/mdx` renders with it, rather than pulling its own pinned copy. Apps must now install `@atom63/ui-react` themselves, along with its required peer `react-hook-form`; the install docs say so.
