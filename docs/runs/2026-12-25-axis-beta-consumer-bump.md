# 2026-12-25: the beta with the axis fixes, and the apps on it

YZ answered 「发吧」 to whether to publish the next beta now. Version Packages #1008 carries #1009 (14 components follow
the density and type-scale axes) and is the first release after #1006 (a faster publish) and #1010 (a draft Version
Packages pull request).

## Outcome

Published: `styles` beta.49, `ui-react` beta.65, `design` beta.12, `mdx` beta.53, `cli` beta.40 and `create` beta.32.

| Repo | Pull request |
| --- | --- |
| atom63-vite (atom63.io, OS63, Storybook) | atom63-vite#693 |
| tools | atom63/tools#7 |
| atom63-creative (board) | atom63-creative#447 |
| harness (review sites' index) | harness#143 |

atom63-learn is paused and stays on its earlier beta. No app needed a code change. Before and after screenshots of
atom63.io, OS63 and tools are identical, at the default settings and at the large type scale; no app draws a Mermaid diagram.

## How long the release took

| Step | Time |
| --- | --- |
| Ready for review to `ci-full` green | 8 min 2 s |
| Merge to `beta` moved | 8 min 39 s (was 15 to 25) |
| of which npm processing the tarballs | 5 min 17 s |
| of which our own steps | about 3 min 20 s |

The preflight took the pull request's CI for the merge commit in seconds, as #1006 intended. What is left is mostly npm;
the last tarball it served was `design`.

## Gotchas worth keeping

- **A pixel diff of 0 can be two blank pages.** With a fake clock OS63 stays on its boot screen, so before and after
  matched with nothing drawn. Look at one of the pictures before trusting the number. For OS63, let it boot on the real
  clock, then freeze the time; its album tiles are picked at random and always differ.
- In a cloud session, tools' `sync:ds-tokens` needs `PW_CHROMIUM=/opt/pw-browsers/chromium`.
- `@atom63/icons` in atom63-vite can fail its tests on a busy machine: an `@iconify/react` timer fires after jsdom is torn
  down (`window is not defined`, from `behance-badge.test.tsx`). It passed on three re-runs and is not fixed.

## Open

- The `@atom63/icons` test above.
