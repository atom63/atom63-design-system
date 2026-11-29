---
'@atom63/mdx': minor
'@atom63/inform': minor
'@atom63/widgets': minor
---

Take `@atom63/ui-react` as a peer dependency instead of an exact-pinned dependency. The published range is `^` the `@atom63/ui-react` version each package was built against, so an app installs one copy of `@atom63/ui-react` and these packages render with it, rather than each pulling its own pinned copy. Apps must now install `@atom63/ui-react` themselves, along with its required peer `react-hook-form`; the install docs say so.
