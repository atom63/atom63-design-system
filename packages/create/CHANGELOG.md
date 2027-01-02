# @atom63/create

## 0.1.0-beta.46

### Patch Changes

- Updated dependencies [[`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89), [`3412d51`](https://github.com/atom63/atom63-design-system/commit/3412d511399a74cc5b63bc44c990081e0d3e64c0), [`5a6357d`](https://github.com/atom63/atom63-design-system/commit/5a6357d7fdde2b67cc6213cff2e40b66fe78aff2)]:
  - @atom63/cli@0.1.0-beta.54

## 0.1.0-beta.45

### Patch Changes

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.
- Updated dependencies [[`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28), [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181), [`d7826e2`](https://github.com/atom63/atom63-design-system/commit/d7826e2c69179b4107ac50fde98b6bd8396ce269), [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b), [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41)]:
  - @atom63/cli@0.1.0-beta.53

## 0.1.0-beta.44

### Patch Changes

- Updated dependencies [[`66eebc6`](https://github.com/atom63/atom63-design-system/commit/66eebc6738908b7d51136db19e88453f07fcba49)]:
  - @atom63/cli@0.1.0-beta.52

## 0.1.0-beta.43

### Patch Changes

- Updated dependencies [[`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062)]:
  - @atom63/cli@0.1.0-beta.51

## 0.1.0-beta.42

### Patch Changes

- Updated dependencies [[`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537)]:
  - @atom63/cli@0.1.0-beta.50

## 0.1.0-beta.41

### Patch Changes

- Updated dependencies [[`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454), [`36d3824`](https://github.com/atom63/atom63-design-system/commit/36d38249b26e4220aa791edab9ae3042bc064b3f), [`091233b`](https://github.com/atom63/atom63-design-system/commit/091233bc57720bf4ef57f977cacd78b366ff62c3)]:
  - @atom63/cli@0.1.0-beta.49

## 0.1.0-beta.40

### Patch Changes

- [#1116](https://github.com/atom63/atom63-design-system/pull/1116) [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a) Thanks [@atom63](https://github.com/atom63)! - - `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
  - `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
  - `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
  - `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.
- Updated dependencies [[`535dcc7`](https://github.com/atom63/atom63-design-system/commit/535dcc7819eafaa2248afc8595e238eebb3a01d9), [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a)]:
  - @atom63/cli@0.1.0-beta.48

## 0.1.0-beta.39

### Patch Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).
- Updated dependencies [[`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9), [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237)]:
  - @atom63/cli@0.1.0-beta.47

## 0.1.0-beta.38

### Patch Changes

- [#1102](https://github.com/atom63/atom63-design-system/pull/1102) [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f) Thanks [@atom63](https://github.com/atom63)! - The browser's own scrollbar no longer shows a grey track.
  
  - `@atom63/styles`: a box that scrolls without `ScrollArea` draws the same bar as `ScrollArea`: its thumb, no track, and the theme's own bar in Retro and Aqua. Before, every such bar had a grey track. Where scrollbars take room (Windows, a Mac with a mouse), Chrome, Edge and Safari draw no arrows either.
  - `@atom63/ui-react`: `UIProvider`, `Atom63Theme` and the provider from `createThemeProvider` stamp `data-a63-scrollbars` (`classic` or `overlay`) on `<html>`, which the stylesheet reads. An app with none of them gets the thumb without a track, but keeps the arrows on Windows. A wide `Table` scrolls with the same bar.
  - `@atom63/eslint-plugin`: new `native-scroll` rule, an error in `recommended`, also in `atom63-craft-css`. It flags `overflow-auto`, `overflow-scroll` and `overflow: auto` where the bar is not hidden (`scrollbar-none`, `scrollbar-width: none`) or drawn by `scrollbar-reveal`. Use `ScrollArea`.
  - `@atom63/cli`: new agent rule `scroll-area`.
  - `@atom63/create`: the starters pass the new rule.
- Updated dependencies [[`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10), [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45), [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f), [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed)]:
  - @atom63/cli@0.1.0-beta.46

## 0.1.0-beta.37

### Patch Changes

- Updated dependencies [[`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6)]:
  - @atom63/cli@0.1.0-beta.45

## 0.1.0-beta.36

### Patch Changes

- Updated dependencies [[`7303fa5`](https://github.com/atom63/atom63-design-system/commit/7303fa5d370e650927a90e0b6cdd5fcca9e8985d)]:
  - @atom63/cli@0.1.0-beta.44

## 0.1.0-beta.35

### Patch Changes

- Updated dependencies [[`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736)]:
  - @atom63/cli@0.1.0-beta.43

## 0.1.0-beta.34

### Patch Changes

- [#1059](https://github.com/atom63/atom63-design-system/pull/1059) [`36c5ef5`](https://github.com/atom63/atom63-design-system/commit/36c5ef575b66341d3891e83e846483575f57dcb1) Thanks [@atom63](https://github.com/atom63)! - ChatSteps takes `running`: a slow sheen crosses its label while the steps run. ChatComposer's send and stop button is as tall as its row, so it sits evenly in the pill, and the text starts closer to the attach button; pass `size="icon"` buttons to `attach` and `actions` at `md`. The chat panel and the portfolio starter no longer draw a sparkles icon for the assistant.

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - `cn` is public and knows the design system's own utilities. A plain `twMerge` reads `text-footnote` or `text-wu-14/12` as a colour, so merging it with `text-muted-foreground` dropped the size or the colour without a warning, and it kept both `p-4` and `p-inset`. This happened inside every component that merges a `className`. The type roles, the spacing steps, `rounded-pill`, the `z-*`, `shadow-elevation-*`, `duration-*` and `ease-*` utilities and the widget units now merge as what they are.
  
  In an app, replace a local `twMerge(clsx(inputs))` with `export { cn } from '@atom63/ui-react'`. New projects from `@atom63/create` do.
  
  The prebuilt `utilities.css` no longer carries classes only the package's own tests name (`px-4`, `text-secondary`, `bg-transparent` and three more).

- [#1057](https://github.com/atom63/atom63-design-system/pull/1057) [`e7a6d77`](https://github.com/atom63/atom63-design-system/commit/e7a6d776581493b810d8040776b17fc4ebe7a92f) Thanks [@atom63](https://github.com/atom63)! - The inform and widget packages are now entries of `@atom63/ui-react`, next to a new `./desktop` (an app's window and commands). `@atom63/inform` and `@atom63/widgets` get no more releases. All three entries are beta and stay out of the root, so an app that does not import them does not ship them.
  
  To move, rename the imports; every entry keeps its name and exports, but for `cn`:
  
  - `@atom63/inform` is `@atom63/ui-react/inform`, with `/react`, `/surfaces`, `/updates` and `/vite` after it. `@atom63/inform/styles.css` is `@atom63/ui-react/inform.css`.
  - `@atom63/widgets` is `@atom63/ui-react/widgets`, with `/primitives`, `/state` and `/runtime` after it. `@atom63/widgets/styles.css` is `@atom63/ui-react/widgets.css`, and `@atom63/widgets/tailwind.css` is `@atom63/ui-react/widgets/tailwind.css`.
  - `cn` and `ClassValue` are gone from the widgets entry: use `cn` from `@atom63/ui-react`.
  
  Remove `@atom63/inform` and `@atom63/widgets` from `package.json`. Their components now say `'use client'`, so a server component can render them.
- Updated dependencies [[`b9d5578`](https://github.com/atom63/atom63-design-system/commit/b9d55787da7ccfe81048677d9d4cffdd7f3e4193), [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d), [`e7a6d77`](https://github.com/atom63/atom63-design-system/commit/e7a6d776581493b810d8040776b17fc4ebe7a92f), [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9)]:
  - @atom63/cli@0.1.0-beta.42

## 0.1.0-beta.33

### Patch Changes

- [#1021](https://github.com/atom63/atom63-design-system/pull/1021) [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368) Thanks [@atom63](https://github.com/atom63)! - The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
  Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
  `--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
  `GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
  "Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
  `role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
  it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
  `aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.

- [#1022](https://github.com/atom63/atom63-design-system/pull/1022) [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/styles/vite`, an optional Vite plugin that ships only the CSS an app uses: the components its JavaScript names, in the themes it lists (`atom63Styles({ themes: ['modern'] })`, or every theme when it lists none). It needs Vite 8. The starters set it up with every theme. Nothing changes for an app that does not add it.
- Updated dependencies [[`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`b3c7b8f`](https://github.com/atom63/atom63-design-system/commit/b3c7b8f10d35e57a9205703152a4828619fb4047), [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288)]:
  - @atom63/cli@0.1.0-beta.41

## 0.1.0-beta.32

### Patch Changes

- Updated dependencies [[`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6)]:
  - @atom63/cli@0.1.0-beta.40

## 0.1.0-beta.31

### Patch Changes

- [#1000](https://github.com/atom63/atom63-design-system/pull/1000) [`92b686f`](https://github.com/atom63/atom63-design-system/commit/92b686f90b06d70d2455b3cbb7532596f6c1b719) Thanks [@atom63](https://github.com/atom63)! - Retro and Terminal are square by default, and a radius the user picks still wins.
  
  - The radius axis takes a new value, `theme`, which is the default and keeps the theme's own corners. A theme sets
    where it starts with `--a63-radius-default` (0 in Retro and Terminal; Modern and Aqua look as before). `none`,
    `subtle`, `default` and `round` are the user's choice and win over the theme. `AppearancePanel` offers "Theme"
    first and names `default` "Normal".
  - **Set `radius: 'theme'` in your `defaultState`.** The personalization controller then reads a `default` radius
    stored before that as `theme`; until then it works as before. An app with a store of its own does that once in its own migration.
  - `--a63-radius-default` is public: set it in a theme of your own instead of `--radius-multiplier`, which every
    `data-a63-theme` scope now sets.
  - Avatars and the flush menu rows follow a square theme too, not only `data-a63-radius="none"`.
  - Retro: rating stars are yellow with a black outline, and an outline Item, the chat attachment and the chat approval
    are etched like a Windows group box (`--a63-outline-shadow`, `--a63-rating-on-color`, `--a63-rating-on-background`).
- Updated dependencies [[`5dcea8c`](https://github.com/atom63/atom63-design-system/commit/5dcea8c6296efb4259dcb059ef6205e1350223fe), [`8233933`](https://github.com/atom63/atom63-design-system/commit/8233933f3f0a97f9f710c69b601532dcf19bf081), [`992ffb2`](https://github.com/atom63/atom63-design-system/commit/992ffb2194ab5ee48153a48c6b2da45497e8ae81), [`4e9b848`](https://github.com/atom63/atom63-design-system/commit/4e9b848aad7b06af986f89665d301d9ba5f788f8), [`e61cdca`](https://github.com/atom63/atom63-design-system/commit/e61cdca42c1c9e37134fdf3484fc470e90bbd76a), [`58f7870`](https://github.com/atom63/atom63-design-system/commit/58f7870ce54128a5433c28de1ba774e6ca497dda), [`129ac8a`](https://github.com/atom63/atom63-design-system/commit/129ac8a7737efa35ca04c43023f0038f780396b4), [`92b686f`](https://github.com/atom63/atom63-design-system/commit/92b686f90b06d70d2455b3cbb7532596f6c1b719)]:
  - @atom63/cli@0.1.0-beta.39

## 0.1.0-beta.30

### Patch Changes

- Updated dependencies [[`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07)]:
  - @atom63/cli@0.1.0-beta.38

## 0.1.0-beta.29

### Patch Changes

- [#977](https://github.com/atom63/atom63-design-system/pull/977) [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4) Thanks [@atom63](https://github.com/atom63)! - The theme gives the default and the user's choice wins: every personalization axis now works in every theme.
  
  - The font axis takes a new value, `theme`, which is the default and keeps the theme's own faces. `sans`, `serif`,
    `mono` and `pixel` are the user's choice and reach every control in every theme, so Terminal can be set in a serif.
    **Set `font: 'theme'` in your `defaultState`**: a stored or default `sans` now also changes Terminal's controls to sans.
  - Surface tint and translucent panels reach the page and panel fills of Aqua and Terminal. At 0% and solid, both themes
    look as before, apart from Aqua's dark page, one point less blue.
  - `AppearancePanel` offers "Theme" as the first font.
- Updated dependencies [[`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970), [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c), [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4), [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a), [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c), [`f1be22c`](https://github.com/atom63/atom63-design-system/commit/f1be22c0707263c867af4e48d4370a1d0bb1eb46), [`a44be09`](https://github.com/atom63/atom63-design-system/commit/a44be092a45e41e15f86e6ea347fa416b1728485), [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4)]:
  - @atom63/cli@0.1.0-beta.37

## 0.1.0-beta.28

### Patch Changes

- Updated dependencies [[`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087), [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3)]:
  - @atom63/cli@0.1.0-beta.36

## 0.1.0-beta.27

### Patch Changes

- [#964](https://github.com/atom63/atom63-design-system/pull/964) [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de) Thanks [@atom63](https://github.com/atom63)! - Text in Terminal and in the pixel font reads in the right order and at a readable strength.
  
  - **Terminal:** primary text now has more contrast than secondary text, in light and dark mode and on every brand. It had less.
  - **Font axis:** controls and labels follow `data-a63-font`, where they stayed in the sans font. Terminal keeps its mono controls through the new `--a63-control-font-face`.
  - **Pixel font:** `data-a63-font="pixel"` raises normal weight to 800 and the heavier weights to 900, and the text roles follow. `UIProvider` applies the app font and its normal weight. An app that sets `font-family: var(--a63-font-app)` on its own root should add `font-weight: var(--font-weight-normal)` beside it.
- Updated dependencies [[`1fd68a3`](https://github.com/atom63/atom63-design-system/commit/1fd68a38e6d9d49f3939a558397fd56238c8f108), [`1970d08`](https://github.com/atom63/atom63-design-system/commit/1970d08e862a1f4cc3edc447f8489c89818c84e0)]:
  - @atom63/cli@0.1.0-beta.35

## 0.1.0-beta.26

### Patch Changes

- Updated dependencies [[`db6ef46`](https://github.com/atom63/atom63-design-system/commit/db6ef46a7458e10fdf99cf1e0039868d7714db8b), [`cadd137`](https://github.com/atom63/atom63-design-system/commit/cadd1372dcf326d8871d931c9a0afb719643ff98)]:
  - @atom63/cli@0.1.0-beta.34

## 0.1.0-beta.25

### Patch Changes

- Updated dependencies [[`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64)]:
  - @atom63/cli@0.1.0-beta.33

## 0.1.0-beta.24

### Patch Changes

- Updated dependencies [[`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb), [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155), [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62), [`0374597`](https://github.com/atom63/atom63-design-system/commit/037459787c5068749a1eff386095475a3ed31a8c)]:
  - @atom63/cli@0.1.0-beta.32

## 0.1.0-beta.23

### Patch Changes

- Updated dependencies [[`6a24872`](https://github.com/atom63/atom63-design-system/commit/6a24872669fce42b9def42612b773c229f1de004)]:
  - @atom63/cli@0.1.0-beta.31

## 0.1.0-beta.22

### Patch Changes

- [#832](https://github.com/atom63/atom63-design-system/pull/832) [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346) Thanks [@atom63](https://github.com/atom63)! - Themes come from a registry of folders: each theme is `packages/design/tokens/themes/<id>/` (`theme.json` with its name, summary, default and mode split; `theme.resolver.json`; `theme.native.css`), and every list of themes is generated from those folders. `@atom63/ui-foundation` exports `themeRegistry`, `themeIds` and `defaultThemeId`, which set the `theme` personalization axis; `THEME_OPTIONS` in `@atom63/ui-react/theme` and the starter's theme picker read their labels from it. `@atom63/styles` generates `./themes` and the `./themes/<id>` exports from the folders; `./themes` now imports retro before terminal (the registry order). No theme's values change.

## 0.1.0-beta.21

### Patch Changes

- Updated dependencies [[`df02413`](https://github.com/atom63/atom63-design-system/commit/df024139fe0b23ca6eab66d8af4106bb5503edb0)]:
  - @atom63/cli@0.1.0-beta.30

## 0.1.0-beta.20

### Patch Changes

- Updated dependencies [[`f22e611`](https://github.com/atom63/atom63-design-system/commit/f22e6118d454a0957b018d952e4b41aeb41fdfdc)]:
  - @atom63/cli@0.1.0-beta.29

## 0.1.0-beta.19

### Patch Changes

- Updated dependencies [[`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11), [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775), [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed)]:
  - @atom63/cli@0.1.0-beta.28

## 0.1.0-beta.18

### Patch Changes

- Updated dependencies [[`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd)]:
  - @atom63/cli@0.1.0-beta.27

## 0.1.0-beta.17

### Patch Changes

- Updated dependencies [[`aadc555`](https://github.com/atom63/atom63-design-system/commit/aadc555b2444cc5d14d7bf1ac12d87f122ccc60c)]:
  - @atom63/cli@0.1.0-beta.26

## 0.1.0-beta.16

### Patch Changes

- Updated dependencies [[`51b8c71`](https://github.com/atom63/atom63-design-system/commit/51b8c712e776ccc3bdf8c8baad3a2d3cdb797d5a)]:
  - @atom63/cli@0.1.0-beta.25

## 0.1.0-beta.15

### Patch Changes

- Updated dependencies [[`806cf9e`](https://github.com/atom63/atom63-design-system/commit/806cf9ef426f6533e442dfd5c6b14ff321d5ae2f), [`4a2e2db`](https://github.com/atom63/atom63-design-system/commit/4a2e2db2b8ad166cd0eb9e1e174f777df446e197), [`cf925fd`](https://github.com/atom63/atom63-design-system/commit/cf925fdc41fcd56fa2c4a67fbe4bb41ab53e45d1), [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda)]:
  - @atom63/cli@0.1.0-beta.24

## 0.1.0-beta.14

### Minor Changes

- [#655](https://github.com/atom63/atom63-design-system/pull/655) [`147451f`](https://github.com/atom63/atom63-design-system/commit/147451f03a6aabc4be3798cab87eaf1d809f98cf) Thanks [@atom63](https://github.com/atom63)! - Add `atom63 check [paths…]` (`--changed`, `--staged`, `--json`): the project's ESLint with the Atom63 rules, the craft rules on stylesheets (undefined `--a63-*` tokens included) and every `atom63` command in the project's Markdown, in one report with one exit code. It is also an MCP tool and in `atom63 manifest`. `atom63 hook <claude|codex|cursor>` runs it as a coding agent's after-edit hook. Projects from `@atom63/create` add `@atom63/cli`, a `pnpm check` script, Claude Code, Codex and Cursor hooks that run it on each edited file, and a git pre-commit hook (`.githooks`, turned on by `prepare` only when the project is its own git repository with no hooks path set) that runs it on staged files, then the type check.

### Patch Changes

- Updated dependencies [[`147451f`](https://github.com/atom63/atom63-design-system/commit/147451f03a6aabc4be3798cab87eaf1d809f98cf)]:
  - @atom63/cli@0.1.0-beta.23

## 0.1.0-beta.13

### Patch Changes

- Updated dependencies [[`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0)]:
  - @atom63/cli@0.1.0-beta.22

## 0.1.0-beta.12

### Patch Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.
- Updated dependencies [[`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886), [`babe568`](https://github.com/atom63/atom63-design-system/commit/babe568abfed9534595b77f6f45c501cd9546d11)]:
  - @atom63/cli@0.1.0-beta.21

## 0.1.0-beta.11

### Patch Changes

- [#607](https://github.com/atom63/atom63-design-system/pull/607) [`0714d0d`](https://github.com/atom63/atom63-design-system/commit/0714d0d28237a6f0a5bbea8585567d8f4b4c15aa) Thanks [@atom63](https://github.com/atom63)! - The portfolio starter's dock takes its layer and shadow from public tokens (`z-(--a63-layer-sticky)`, `shadow-(--a63-elevation-3)`), so it passes the new `raw-z-index` and `raw-shadow` rules.

- [#616](https://github.com/atom63/atom63-design-system/pull/616) [`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7) Thanks [@atom63](https://github.com/atom63)! - The Figma pipeline is removed. `@atom63/styles` no longer exports `./figma-sync.json`, token manifest entries no longer carry a `figma` mapping (`Atom63TokenFigmaMapping`, `Atom63FigmaTokenManifest` and `Atom63FigmaTokenManifestEntry` are removed, and so is `summary.figmaMappedDeclarations`), and the `tokens:apply` patch importer is gone. `atom63 token` no longer prints a Figma path. The site starter no longer mentions SwiftUI and Figma.
- Updated dependencies [[`cf96660`](https://github.com/atom63/atom63-design-system/commit/cf96660b0aba3f9cb7d6e108ccda7b573c73ea77), [`29a9173`](https://github.com/atom63/atom63-design-system/commit/29a91739344a26cd9387fe99dc0a24584b141f3a), [`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7), [`ca24668`](https://github.com/atom63/atom63-design-system/commit/ca246680f9542dc79aaf543e88bdc76f20da8eb7)]:
  - @atom63/cli@0.1.0-beta.20

## 0.1.0-beta.10

### Minor Changes

- [#602](https://github.com/atom63/atom63-design-system/pull/602) [`1866825`](https://github.com/atom63/atom63-design-system/commit/1866825c2ddae204aa9e8607a1a8ad1664b30fa7) Thanks [@atom63](https://github.com/atom63)! - Adds the `collections-page` page template: the phone-first index of a media library, with a large `PageTitle`, a card per collection with a four-picture mosaic cover, and each collection as an `ItemGroup variant="inset"` list of its projects (thumbnail, status line, chevron). It covers loading, empty and load-error states and lays its cards out by container width (2, 3, then 4 columns). The `reading-page` contents rail now scrolls to the heading and focuses it instead of following the `#id` fragment, so an app that routes on the hash keeps its route.

### Patch Changes

- Updated dependencies [[`1866825`](https://github.com/atom63/atom63-design-system/commit/1866825c2ddae204aa9e8607a1a8ad1664b30fa7)]:
  - @atom63/cli@0.1.0-beta.19

## 0.1.0-beta.9

### Minor Changes

- [#589](https://github.com/atom63/atom63-design-system/pull/589) [`5b9af93`](https://github.com/atom63/atom63-design-system/commit/5b9af93ec2d275e48acf1d6e9f8b213841b6fe3a) Thanks [@atom63](https://github.com/atom63)! - Adds the `media-decision` block and the `media-review-page` page template: one decision at a time from a queue of generated pictures, with two to four labelled candidates to pick from (single-select Media Tiles), a main action that names the choice, reject all and request changes with a note, and keys for each (1–4, Enter, X, R, ← →). The page holds the queue, shows an inspector beside the decision on wide screens and a done state at the end. Candidates can be loading or failed. `atom63 build` and `atom63 template` find both.

- [#591](https://github.com/atom63/atom63-design-system/pull/591) [`3e16288`](https://github.com/atom63/atom63-design-system/commit/3e162880e7df4e6ab2e7851524983b00443d004e) Thanks [@atom63](https://github.com/atom63)! - Adds the `media-wall-page` page template and the `filter-chips` block. The wall shows every picture in a collection, newest first and grouped by day, under a large `PageTitle`, with search, single-choice filter chips, a picture grid that opens `MediaLightbox` and returns to the tile, and `LoadMoreTrigger` at the foot. It covers loading, empty, no-results and load-error states and lays its grid out by container width (3, 4, then 6 columns). The filter chips are a `ToggleGroup variant="pills"` in a `ScrollableList`, one always on, scrolling sideways on a phone.

### Patch Changes

- Updated dependencies [[`07da067`](https://github.com/atom63/atom63-design-system/commit/07da0671705e100cc84e579f4907bb380503abdd), [`fed7468`](https://github.com/atom63/atom63-design-system/commit/fed7468eead1b39653d52c40689f4aaf157aeb69), [`f70755e`](https://github.com/atom63/atom63-design-system/commit/f70755e2a327246dc53dc625ea4ef6996a3afacb), [`5b9af93`](https://github.com/atom63/atom63-design-system/commit/5b9af93ec2d275e48acf1d6e9f8b213841b6fe3a), [`3e16288`](https://github.com/atom63/atom63-design-system/commit/3e162880e7df4e6ab2e7851524983b00443d004e), [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d), [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886), [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568), [`1149f7e`](https://github.com/atom63/atom63-design-system/commit/1149f7e33b2c6b4fc9d7c8ad6f71d27faed25fe6), [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba), [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16), [`a0b50b6`](https://github.com/atom63/atom63-design-system/commit/a0b50b659d2a97d875bb46a1f7db4cc3eb55ea5f), [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f)]:
  - @atom63/cli@0.1.0-beta.18

## 0.1.0-beta.8

### Patch Changes

- Updated dependencies [[`eeae703`](https://github.com/atom63/atom63-design-system/commit/eeae703e16576db68280b7ca0365a4c6eef35396), [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34), [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039)]:
  - @atom63/cli@0.1.0-beta.17

## 0.1.0-beta.7

### Patch Changes

- Updated dependencies [[`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b)]:
  - @atom63/cli@0.1.0-beta.16

## 0.1.0-beta.6

### Patch Changes

- [#528](https://github.com/atom63/atom63-design-system/pull/528) [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e) Thanks [@atom63](https://github.com/atom63)! - Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.
  
  - `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
  - `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
  - `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them. The prebuilt utilities in `styles.css` now sit in a `utilities.prebuilt` sub-layer, so an app that also runs Tailwind keeps its own utilities: before, a loaded `styles.css` beat the app's responsive variants (its `.grid-cols-1` overrode the app's `@xl:grid-cols-2`).
  - `@atom63/cli`: new agent rule `fluid-layout`.
  - `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.
- Updated dependencies [[`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e)]:
  - @atom63/cli@0.1.0-beta.15

## 0.1.0-beta.5

### Patch Changes

- [#502](https://github.com/atom63/atom63-design-system/pull/502) [`86903e6`](https://github.com/atom63/atom63-design-system/commit/86903e6f20427753616c90cb3e3c71bfc7ff95d3) Thanks [@atom63](https://github.com/atom63)! - The app starter's appearance settings no longer set `text-sm` on each option's `Label`. The label now follows the control font size like the radio beside it: the same size on desktop, and one step up on phones and in the iOS design language, where controls grow.

- [#489](https://github.com/atom63/atom63-design-system/pull/489) [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178) Thanks [@atom63](https://github.com/atom63)! - `CardLabel` takes `tone="muted"`, which rests the label in the secondary text color for a kicker or meta line; the default `neutral` is unchanged. The card contract lists the tones (`cardLabelTones`). The site and portfolio starters use it instead of repainting the label with `text-muted-foreground`.

- [#507](https://github.com/atom63/atom63-design-system/pull/507) [`27991d4`](https://github.com/atom63/atom63-design-system/commit/27991d4c26d18aa7b0836b2a4671bff2ddf75baf) Thanks [@atom63](https://github.com/atom63)! - The data-table-section block puts custom phone rows (`renderPhoneRow`) in an inset `ItemGroup`. The design system squares and divides those rows, so the list-page template's `Item` no longer needs `className="rounded-none"`. On a phone the invoice list now reads as one inset card with hairlines between rows, and the selected row carries `aria-current` as well as `data-selected`. Phone rows built from the columns keep their list.

- [#491](https://github.com/atom63/atom63-design-system/pull/491) [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970) Thanks [@atom63](https://github.com/atom63)! - `DestinationLink` takes `tone="muted"`: it rests in the secondary text color and comes to full contrast on hover, like a muted ghost Button, for footer and meta links beside muted text. The default `neutral` is unchanged. The contract lists the tones (`destinationLinkTones`). The portfolio starter's footer and resume links use it instead of raw anchors; the resume links now open in a new tab, as external destinations do.

- [#493](https://github.com/atom63/atom63-design-system/pull/493) [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b) Thanks [@atom63](https://github.com/atom63)! - Add `SidebarMenuRow`: a static row in a sidebar menu, laid out like `SidebarMenuButton` (with its `size`) but not interactive, for a signed-in user or a status line with no action. In the icon rail it collapses as the button does: only its icon or avatar shows and its text stays readable to assistive technology. The app-shell template's user row without a menu uses it instead of `in-data-[collapsible=icon]:` overrides, and now has the same height as the menu version.

- [#505](https://github.com/atom63/atom63-design-system/pull/505) [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` takes `variant="plain"`: no fill and no divider, so the column reads as part of the page it sits on, as a docs site's navigation does. In the icon rail it collapses to the same width as the default variant. The docs starter uses it in place of `className="bg-transparent"`.

- [#492](https://github.com/atom63/atom63-design-system/pull/492) [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.

- [#482](https://github.com/atom63/atom63-design-system/pull/482) [`fbbe58f`](https://github.com/atom63/atom63-design-system/commit/fbbe58f951ccb9d7c9749f1db70d5983ec001207) Thanks [@atom63](https://github.com/atom63)! - New projects get `pnpm lint`: an `eslint.config.js` with the `@atom63/eslint-plugin` rules, which start as warnings (`migrate`) so a fresh app lints clean and every finding names what to use instead. The auth card template renders its `h1` through a render function, so a project that copies it no longer needs a `jsx-a11y` disable comment, which broke ESLint in projects without that plugin.

- [#509](https://github.com/atom63/atom63-design-system/pull/509) [`2cfeda0`](https://github.com/atom63/atom63-design-system/commit/2cfeda01af0cbe336cf20ffaf068da0bb7e329e4) Thanks [@atom63](https://github.com/atom63)! - New projects lint with `atom63.configs.recommended`: the Atom63 rules are errors. Every starter now lints with no findings, so a fresh project starts clean and a new finding fails `pnpm lint`. The config comment points to `configs.migrate` and the baseline for bringing in code that has findings.

- [#485](https://github.com/atom63/atom63-design-system/pull/485) [`c865dd2`](https://github.com/atom63/atom63-design-system/commit/c865dd2252f81ba8412da435b0539e3abb817049) Thanks [@atom63](https://github.com/atom63)! - The sign-in, auth card and settings templates use the system's components where they had rebuilt them: `DestinationLink` (inline) for the sign-up and reset-password links, `Label` for setting labels, and the auth card's footer text styled inside the footer instead of repainting `CardFooter`. `flex-[1_1_16rem]` became `grow basis-64`, and the portfolio dock reads the spacing scale instead of `2rem`.

- [#488](https://github.com/atom63/atom63-design-system/pull/488) [`da377db`](https://github.com/atom63/atom63-design-system/commit/da377db86e785cf960842e6585401c9eaabedb53) Thanks [@atom63](https://github.com/atom63)! - Add `WidgetText` to `@atom63/widgets/primitives`: text on the widget type ramp (`variant="display"`, `"label"`, …) that sizes itself in widget units from the enclosing card, takes `tone="muted"` for the secondary text color, and renders another element through `render` (a router link). Use it instead of spreading `widgetTypeStyle()` into a `style` prop. The portfolio starter's widget board now uses it, with no inline styles left.
- Updated dependencies [[`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178), [`64dee3e`](https://github.com/atom63/atom63-design-system/commit/64dee3e67dc2e80430ffcbc4ae69935d7a506dcd), [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970), [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b), [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53), [`fbbe58f`](https://github.com/atom63/atom63-design-system/commit/fbbe58f951ccb9d7c9749f1db70d5983ec001207), [`c865dd2`](https://github.com/atom63/atom63-design-system/commit/c865dd2252f81ba8412da435b0539e3abb817049), [`da377db`](https://github.com/atom63/atom63-design-system/commit/da377db86e785cf960842e6585401c9eaabedb53)]:
  - @atom63/cli@0.1.0-beta.14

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
