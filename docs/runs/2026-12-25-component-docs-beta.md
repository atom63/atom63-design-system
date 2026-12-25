# 2026-12-25: the beta with the component docs and the used-CSS plugin, and the apps on it

YZ answered 「发」 to whether to publish the next beta and then upgrade the apps. Version Packages #1017 carries #1020 to
#1022, #1024 to #1028 and #1030.

## Outcome

Published: `styles` beta.50, `ui-react` beta.66, `ui-foundation` beta.44, `design` beta.13, `mdx` beta.54, `cli` beta.41,
`create` beta.33 and `eslint-plugin` beta.25. The docs site deployed from the same merge.

| Repo | Pull request | Beyond the version |
| --- | --- | --- |
| atom63-vite (atom63.io, OS63, Storybook) | atom63-vite#698 | the timeline job card drops its `border` prop; OS63's window sidebar and dialog stack on `--z-layer-window-chrome` |
| tools | atom63/tools#22 | |
| atom63-creative (board) | atom63-creative#454 | first app on `@atom63/styles/vite`: 133 to 81 KB of CSS, gzipped |
| harness (review sites' index) | harness#148 | the review kit gains the `sidebar` word |

atom63-learn is paused and stays on its earlier beta. Before and after screenshots of atom63.io, OS63 and tools match, apart from
the job card's faint edge and the Blurb widget, where the stray space between a link and the punctuation after it is gone. On the board no computed value differs between the small and the whole stylesheet.

## The release waited for a Firefox bug

The nightly run on `main` failed (#1029) while the draft Version Packages pull request was green: a draft skips Firefox and
WebKit, and so did #1025, which added the behaviour. In a MediaLightbox with `actions`, the picture stayed 10px under the dock
after the dock grew by a caption. #1030 fixed it, and the release went out about 40 minutes later than it could have.

From merge to `beta` took 7 min 15 s.

## Gotchas worth keeping

- **Firefox does not recompute `cqh` or `cqw` when only a size container's padding changes.** Change the container's own size
  (`max-block-size` and a margin) instead.
- **Look at the last nightly run before marking the Version Packages pull request ready.** It is the first run of new code in
  Firefox and WebKit.
- Firefox can be run in a cloud session without Playwright's build: `firefox` and `geckodriver` from conda-forge, driven over
  WebDriver against the Storybook dev server.
- A new required word in `UILabels` (`sidebar`) breaks the typecheck of every app that passes a full translation. Here that was the
  review kit, in harness and atom63-creative.

## Open

- The used-CSS plugin in atom63.io, OS63 and tools, with `themes` left out where people can pick a theme.
- The Rune sync with this beta, in a thread of its own.
- Swipefile's copy of the review kit takes the `sidebar` word when it moves to this beta.
