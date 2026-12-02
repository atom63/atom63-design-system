# @atom63/eslint-plugin

## 0.1.0-beta.2

### Patch Changes

- [#487](https://github.com/atom63/atom63-design-system/pull/487) [`64dee3e`](https://github.com/atom63/atom63-design-system/commit/64dee3e67dc2e80430ffcbc4ae69935d7a506dcd) Thanks [@atom63](https://github.com/atom63)! - Contracts can declare `composition.requiredParts`: a part that must appear inside another, with the reason. Dialog, AlertDialog, Sheet, Drawer (title in the popup), Select (trigger and popup), Tabs (list and tabs), Accordion (trigger and content in an item) and DropdownMenu (content) declare theirs. `atom63 component` and the docs contract section list them, and the new `complete-composition` lint rule reports a composition that leaves one out.

- [#486](https://github.com/atom63/atom63-design-system/pull/486) [`75627c6`](https://github.com/atom63/atom63-design-system/commit/75627c68ce66d1ee2768acfb591817f46bcf8452) Thanks [@atom63](https://github.com/atom63)! - Add `icon-button-label`: an icon-only control (a Button with an `icon*` size, or any `…IconButton`) with no `aria-label`, `aria-labelledby`, `title` or text inside is reported, since a screen reader announces it only as "button". The rule is in every config.

- [#484](https://github.com/atom63/atom63-design-system/pull/484) [`87de4e3`](https://github.com/atom63/atom63-design-system/commit/87de4e39c25421a46c2c5da0166e62ea13a8aa20) Thanks [@atom63](https://github.com/atom63)! - Fewer false findings. `no-raw-value` passes grid tracks and aspect ratios that hold no length or colour (`grid-cols-[auto_minmax(0,1fr)]`, `aspect-[4/3]`), since no token stands for them; `grid-cols-[12rem_1fr]` still counts. `no-component-override` passes `Atom63Theme` and `UIProvider`, whose className paints the page they scope rather than a recipe. `no-raw-control` now points an `<a>` at `DestinationLink`, the component that exists, instead of `Link`. The replication benchmark and vibe measures share these definitions, so their escape counts drop by the same findings.

- [#494](https://github.com/atom63/atom63-design-system/pull/494) [`62453fe`](https://github.com/atom63/atom63-design-system/commit/62453fe53bebf3cc5408d793659c733367229c2f) Thanks [@atom63](https://github.com/atom63)! - `no-raw-control` no longer reports an element that only spreads the props it is given (`<a {...props}>{children}</a>`), such as the default anchor for a `renderLink` slot. The component it renders into supplies its classes and semantics. An element with attributes of its own is still reported.

- [#500](https://github.com/atom63/atom63-design-system/pull/500) [`0e7f3ba`](https://github.com/atom63/atom63-design-system/commit/0e7f3ba1186d63edb59764eb848fee4848f1bb9c) Thanks [@atom63](https://github.com/atom63)! - `no-reach-in-selector` no longer reports state variants with a bracketed value, such as `data-[selected]:`, `aria-[current=page]:` and `group-data-[open]:`. They read the element's own attributes or an ancestor's state rather than reaching into other markup. Arbitrary variants (`[&_svg]:`) and `has-[…]:` are still reported, and a paint utility on a design-system component is still a `no-component-override` finding whatever its variant.

## 0.1.0-beta.1

### Patch Changes

- [#478](https://github.com/atom63/atom63-design-system/pull/478) [`4e41820`](https://github.com/atom63/atom63-design-system/commit/4e41820ab21adea221d2ca417b6633ee1849e1db) Thanks [@atom63](https://github.com/atom63)! - `@atom63/eslint-plugin` releases with the other packages. It ships 16 rules that keep screen code on Atom63: raw controls, component overrides, reach-in selectors, raw values, inline styles, the `check:craft` token and focus rules, deprecated contract values (with an autofix) and the Button emphasis warnings. It has `recommended`, `strict` and `migrate` configs, a per-file shrink-only baseline, and runs in ESLint 9+ and in Oxlint as a JS plugin.
