# @atom63/eslint-plugin

## 0.1.0-beta.4

### Patch Changes

- [#553](https://github.com/atom63/atom63-design-system/pull/553) [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34) Thanks [@atom63](https://github.com/atom63)! - Add public stacking layers: `--a63-layer-raised`, `-sticky`, `-overlay` (the scrim behind a modal), `-modal`, `-popover`, `-tooltip`, `-toast` and `-max`, in a read-only `layers` group of the public tier and a new `@atom63/styles/tokens/layer` entry. Set `z-index` from them (`z-(--a63-layer-modal)`) instead of the internal `--z-layer-*` primitives.

- [#552](https://github.com/atom63/atom63-design-system/pull/552) [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039) Thanks [@atom63](https://github.com/atom63)! - Make motion public. Five durations (`--a63-motion-duration-instant`, `-fast`, `-normal`, `-slow`, `-overlay`) and three curves (`--a63-motion-ease-standard`, `-emphasized`, `-overlay`) join the public tier as read-only tokens, with Tailwind utilities of the same names (`duration-normal`, `ease-standard`, …). `normal` and `slow` are new and, like `overlay`, drop to 0ms under reduced motion. Products can now build their own transitions without reading internal tokens or literal curves.

## 0.1.0-beta.3

### Minor Changes

- [#528](https://github.com/atom63/atom63-design-system/pull/528) [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e) Thanks [@atom63](https://github.com/atom63)! - Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.
  
  - `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
  - `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
  - `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them. The prebuilt utilities in `styles.css` now sit in a `utilities.prebuilt` sub-layer, so an app that also runs Tailwind keeps its own utilities: before, a loaded `styles.css` beat the app's responsive variants (its `.grid-cols-1` overrode the app's `@xl:grid-cols-2`).
  - `@atom63/cli`: new agent rule `fluid-layout`.
  - `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.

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
