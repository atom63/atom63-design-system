# Thread 2026-12-23: debug visuals

A project thread, not a lead run. YZ asked to improve the dev package's debug visuals ("另外我想优化一些我们的dev package
就是debug vis那些东西") and gave a full spec for a spacing inspector.

## Outcome

- The spacing inspector and a dev panel live in atom63-vite's `@atom63/dev` (atom63/atom63-vite#675), loaded in
  development only.
- `@atom63/styles/utils/debug` sorts elements into four groups (interactive, text, media, layout) plus a warning, by
  element, role and content. It sets only `outline`. YZ has not chosen the groups or colours; they are a proposal,
  shown with before and after screenshots in the thread.

## Gotchas worth keeping

- The old rules matched class-name substrings: `flex-1` counted as a flex container, and components styled by
  `a63-*` classes were missed.
- CSS cannot read an element's computed `display`, so there is no flex or grid group; the spacing inspector shows gaps.
- Browser tests of `packages/styles` run in a cloud container with a temporary config that sets Playwright's
  `launchOptions.executablePath` to `/opt/pw-browsers/chromium`.

## Open

- A legend for the outlines in the dev panel, once atom63-vite takes the release with the `--debug-*` colours.
- OS63's sticky note has a textarea with no label, which the new warning marks.
