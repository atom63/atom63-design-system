# @atom63/create

## 0.1.0-beta.4

### Patch Changes

- Updated dependencies [[`7571d28`](https://github.com/atom63/atom63-design-system/commit/7571d28b7ea42ef582ce20f82ed1b40054803305)]:
  - @atom63/cli@0.1.0-beta.13

## 0.1.0-beta.3

### Patch Changes

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
- Updated dependencies [[`eeb1352`](https://github.com/atom63/atom63-design-system/commit/eeb1352ba5977704259d43a80e8a96b3ecc268a3), [`70f7e8b`](https://github.com/atom63/atom63-design-system/commit/70f7e8bf7959dd779160f7ab492895dfa5ddcc46), [`c955ffc`](https://github.com/atom63/atom63-design-system/commit/c955ffcd9fd312407dcaaa3ae7db26e9248c56cf)]:
  - @atom63/cli@0.1.0-beta.12

## 0.1.0-beta.2

### Patch Changes

- Updated dependencies [[`318a984`](https://github.com/atom63/atom63-design-system/commit/318a984a31d6463178d6a37f5d9d6f89ef1801e8), [`256ddfa`](https://github.com/atom63/atom63-design-system/commit/256ddfa4bfa41dcc8bd6028dbd6d9c719f00046a)]:
  - @atom63/cli@0.1.0-beta.11

## 0.1.0-beta.1

### Minor Changes

- [#427](https://github.com/atom63/atom63-design-system/pull/427) [`ea41108`](https://github.com/atom63/atom63-design-system/commit/ea4110882443c14d1a6f98478b042a0867c740e9) Thanks [@atom63](https://github.com/atom63)! - `@atom63/create` is now a public package, so `pnpm create @atom63 my-app` starts a project on the design system from npm. It writes the dependency versions it installs into `versions.json` when it is packed, so the published starter needs no checkout of this repo.
