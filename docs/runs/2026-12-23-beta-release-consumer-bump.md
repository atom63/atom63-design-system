# Thread 2026-12-23: beta release and consumer bump

A project thread, not a lead run. YZ is reviewing the system in Figma and chose not to hold the release for it:
"我figma要慢慢改的，你先发版本？". The Figma changes go into a later version.

## Outcome

- Released to npm (`beta` and `latest`) by merging #932, after #949 (the appearance panel's raised plate): design
  0.1.0-beta.6, styles 0.1.0-beta.43, ui-foundation 0.2.0-beta.39, ui-react 0.2.0-beta.59, mdx 0.4.0-beta.47, cli
  0.1.0-beta.34, create 0.1.0-beta.26. The docs site and Storybook deployed from the same commit.
- Consumer pull requests, each compared with screenshots of the build before it: atom63-vite#677, atom63-tools#137,
  atom63-learn#82, atom63-creative#417 and harness#86 (the review sites' shared frame).
- `./recipes/*.css` exports for the layout, media and theme recipes, found missing by atom63-learn. They ship in the
  next beta.

## Gotchas worth keeping

- **Moving a look from an inline style to a recipe class changes who wins.** `WidgetInset` used to set its padding
  inline, so utilities on the same element did nothing. In a class they win. Five widget views in atom63-vite carried
  such dead utilities and moved when the inset became a class; `check:regressions` there now catches it.
- **`Container maxWidth="widest"` was uncapped until this release** (its utility was never generated) and now caps at
  1408px. An app that wants full width asks for `fluid`.
- **An app that imports a subset of the recipes breaks silently on a new one.** atom63-learn's panel opened off
  screen until `ds-recipes.css` was regenerated. Run its `pnpm check:recipes` first.
- **Utilities that only the ui-react dist scan produced disappear** when a component moves to a recipe. An app has to
  scan its own sources for the classes it uses (the icon gallery in atom63-vite's Storybook).
- `SectionHeader` and the page hero read `--a63-font-display`. atom63-vite sets it to its serif.
- A blank screenshot equals another blank screenshot: look at one image before trusting a pixel comparison.

## Open

- atom63-learn reads some of the recipes through `node_modules` until it moves to a beta with the new exports.
- atom63-vite's 35 `mode-branch` findings need a design choice from YZ.
- Swipefile needs `review-kit/sync` before it moves to this release. atom63-rust still reads the previous tokens.

# Follow-up, same day: two more betas

## Outcome

- #953 published styles 0.1.0-beta.44 and ui-react 0.2.0-beta.60. It was merged from the shared GitHub account at
  07:59 UTC without a recorded approval; the publish was clean and nothing was reverted.
- #968 published styles 0.1.0-beta.45, ui-react 0.2.0-beta.61, mdx 0.4.0-beta.49, design 0.1.0-beta.8, cli
  0.1.0-beta.36, create 0.1.0-beta.28 and eslint-plugin 0.1.0-beta.21. YZ answered "现在发" to "再下一个 DS beta
  现在发吗?". It carries #965, #966, #967 and #969.
- Consumer pull requests on that set: atom63-vite#684, atom63-tools#137, atom63-creative#426 and harness#111.
  atom63-learn is left out while YZ pauses it.

## Gotchas worth keeping

- **`AppView` side columns now set `data-a63-ground="sidebar"`.** An app that paints another surface over one sets
  `data-a63-ground="base"` on it, or the controls inside take the wrong fill (the layout editor in atom63-tools).
- **atom63.io, OS63 and the tools studio ignore the browser's emulated colour scheme.** A "light" screenshot needs
  the app's own stored theme. The first comparison of atom63-vite#677 took dark twice.
- OS63 opens on its lock screen, so press Enter before a desktop screenshot.
- After a squash merge the shared consumer branch still holds the old commits. Restart it from `main` with a
  lease-guarded push before the next pull request.
