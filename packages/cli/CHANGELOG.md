# @atom63/cli

## 0.1.0-beta.54

### Patch Changes

- [#1168](https://github.com/atom63/atom63-design-system/pull/1168) [`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89) Thanks [@atom63](https://github.com/atom63)! - `Badge variant="overlay"`: a badge over a photo or video, such as a duration on a cover. It is dark with white text in light and dark mode, where the default badge turns light on a dark page. `glass` follows the mode, and its description no longer offers it for pictures.

- [#1172](https://github.com/atom63/atom63-design-system/pull/1172) [`3412d51`](https://github.com/atom63/atom63-design-system/commit/3412d511399a74cc5b63bc44c990081e0d3e64c0) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox`: after paging to another picture, closing puts the keyboard focus on the thumbnail the photo closed into, not on the one it opened from. The agent index has the new Lightbox docs page.

- [#1170](https://github.com/atom63/atom63-design-system/pull/1170) [`5a6357d`](https://github.com/atom63/atom63-design-system/commit/5a6357d7fdde2b67cc6213cff2e40b66fe78aff2) Thanks [@atom63](https://github.com/atom63)! - The `window` rule of `atom63 optical` no longer takes the track of a classic scrollbar for a pane.

## 0.1.0-beta.53

### Patch Changes

- [#1166](https://github.com/atom63/atom63-design-system/pull/1166) [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28) Thanks [@atom63](https://github.com/atom63)! - `Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
  shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
  it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
  variant keeps its visible close button.
  
  `atom63 optical`: the `label` rule also measures the words before an icon.

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.

- [#1165](https://github.com/atom63/atom63-design-system/pull/1165) [`d7826e2`](https://github.com/atom63/atom63-design-system/commit/d7826e2c69179b4107ac50fde98b6bd8396ce269) Thanks [@atom63](https://github.com/atom63)! - `atom63 optical` has a `window` rule: it finds a pane of an app window on a ground of its own, and a seam with no line, two lines or a line in another color. The agent rule `window-grounds` says how to build one.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.

## 0.1.0-beta.52

### Patch Changes

- [#1150](https://github.com/atom63/atom63-design-system/pull/1150) [`66eebc6`](https://github.com/atom63/atom63-design-system/commit/66eebc6738908b7d51136db19e88453f07fcba49) Thanks [@atom63](https://github.com/atom63)! - The CLI's index and the lint rules know `MediaFrame`, `AccordionActions`, `Empty variant="plain"` and the hover plate tokens.

## 0.1.0-beta.51

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).

## 0.1.0-beta.50

### Patch Changes

- [#1134](https://github.com/atom63/atom63-design-system/pull/1134) [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-surface-document`: the ground of what a window shows, such as a list of files or an open document. It is the page in every theme but Windows, where a window is a grey ground and the files sit on white (`[#191919](https://github.com/ATOM63/atom63-design-system/issues/191919)` in dark mode).
  
  The Windows theme's default blue is the one Windows 11 draws: `#0067c0` in light mode and `#4cc2ff` in dark mode, measured on 25H2. Another brand still replaces it.

## 0.1.0-beta.49

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

- [#1126](https://github.com/atom63/atom63-design-system/pull/1126) [`36d3824`](https://github.com/atom63/atom63-design-system/commit/36d38249b26e4220aa791edab9ae3042bc064b3f) Thanks [@atom63](https://github.com/atom63)! - Fix what the optical pass found: an `AlertDialog` title of several lines has room between them, the label and the note of
  an `Item` group start where the words of its rows do, and the icon of `InformDialog` stands on the middle of its title.
  `atom63 optical` has two more rules: `leading`, lines of text too close to each other, and `placed`, a dialog off the
  middle of the app window it belongs to.

- [#1129](https://github.com/atom63/atom63-design-system/pull/1129) [`091233b`](https://github.com/atom63/atom63-design-system/commit/091233bc57720bf4ef57f977cacd78b366ff62c3) Thanks [@atom63](https://github.com/atom63)! - `atom63 optical` leaves out a button that a list has scrolled away. It was measured against the buttons that are in sight. The name under a tile, centred by its column, no longer counts as off the page's edge.

## 0.1.0-beta.48

### Minor Changes

- [#1124](https://github.com/atom63/atom63-design-system/pull/1124) [`535dcc7`](https://github.com/atom63/atom63-design-system/commit/535dcc7819eafaa2248afc8595e238eebb3a01d9) Thanks [@atom63](https://github.com/atom63)! - `atom63 optical <url>` measures the small misses a person sees at once: content off the shared edge, icons and labels
  off centre, buttons too close for the space inside them, cut text, a part rounder than its box and menus from outside
  the system. `--shots` saves enlarged crops in light and dark. Tests can run the same rules through
  `measureOptical` from `@atom63/cli/optical`. A new rule, `optical-pass`, makes it a step before any screen is shown.

### Patch Changes

- [#1116](https://github.com/atom63/atom63-design-system/pull/1116) [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a) Thanks [@atom63](https://github.com/atom63)! - - `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
  - `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
  - `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
  - `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.

## 0.1.0-beta.47

### Patch Changes

- [#1106](https://github.com/atom63/atom63-design-system/pull/1106) [`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9) Thanks [@atom63](https://github.com/atom63)! - The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
  
  New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

## 0.1.0-beta.46

### Patch Changes

- [#1104](https://github.com/atom63/atom63-design-system/pull/1104) [`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10) Thanks [@atom63](https://github.com/atom63)! - Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.

- [#1099](https://github.com/atom63/atom63-design-system/pull/1099) [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45) Thanks [@atom63](https://github.com/atom63)! - `Card variant="glass"` takes the command palette's corner, so a panel that opens where Spotlight does matches it. On macOS the line over the palette's results is drawn inside the results, so a parent that clips them while they open no longer cuts it off.

- [#1102](https://github.com/atom63/atom63-design-system/pull/1102) [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f) Thanks [@atom63](https://github.com/atom63)! - The browser's own scrollbar no longer shows a grey track.
  
  - `@atom63/styles`: a box that scrolls without `ScrollArea` draws the same bar as `ScrollArea`: its thumb, no track, and the theme's own bar in Retro and Aqua. Before, every such bar had a grey track. Where scrollbars take room (Windows, a Mac with a mouse), Chrome, Edge and Safari draw no arrows either.
  - `@atom63/ui-react`: `UIProvider`, `Atom63Theme` and the provider from `createThemeProvider` stamp `data-a63-scrollbars` (`classic` or `overlay`) on `<html>`, which the stylesheet reads. An app with none of them gets the thumb without a track, but keeps the arrows on Windows. A wide `Table` scrolls with the same bar.
  - `@atom63/eslint-plugin`: new `native-scroll` rule, an error in `recommended`, also in `atom63-craft-css`. It flags `overflow-auto`, `overflow-scroll` and `overflow: auto` where the bar is not hidden (`scrollbar-none`, `scrollbar-width: none`) or drawn by `scrollbar-reveal`. Use `ScrollArea`.
  - `@atom63/cli`: new agent rule `scroll-area`.
  - `@atom63/create`: the starters pass the new rule.

- [#1101](https://github.com/atom63/atom63-design-system/pull/1101) [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` gains `shape="line"`, a placeholder as tall as the line of type it stands in, so the words that replace it move nothing; `tone="ink"`, drawn from the text colour of a coloured face; and `animated={false}`, a still placeholder for a board of many. Its guidance now says what to merge, what to leave out and how wide to draw text of unknown length. An `ItemTitle` that holds a `line` takes the whole row, so the line's width can be a share of it.

## 0.1.0-beta.45

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.

## 0.1.0-beta.44

### Patch Changes

- [#1086](https://github.com/atom63/atom63-design-system/pull/1086) [`7303fa5`](https://github.com/atom63/atom63-design-system/commit/7303fa5d370e650927a90e0b6cdd5fcca9e8985d) Thanks [@atom63](https://github.com/atom63)! - The `useAppUpdate` toast has a close button, whatever the Toaster's setting, so it can be put off from the keyboard. Closing it no longer ends the watch: `watchForUpdates` calls `onUpdate` once for each new deploy instead of once in all, so the next deploy is offered and the one the reader closed is not. `useAppUpdate` takes a `position` for this toast alone, for a page whose Toaster sits over its header.

## 0.1.0-beta.43

### Patch Changes

- [#1067](https://github.com/atom63/atom63-design-system/pull/1067) [`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736) Thanks [@atom63](https://github.com/atom63)! - Removes `ArtPlate`, `LayeredScene` and `Spot`, with their contracts, types and `recipes/*.css` files. No template or app used them, and a hero or an illustration is something each product designs for itself.
  
  Migration: for a picture with text on it, use `Image` (with `sources` for a phone crop) and your own text in one grid cell, or `Card` with `CardMediaOverlay`. For layers over it, add them to the same cell, with `aria-hidden` and `pointer-events-none` on a decorative foreground. For an empty or first-run screen, put your own picture in `EmptyMedia`; the `--a63-category-*` palette stays.

## 0.1.0-beta.42

### Patch Changes

- [#1040](https://github.com/atom63/atom63-design-system/pull/1040) [`b9d5578`](https://github.com/atom63/atom63-design-system/commit/b9d55787da7ccfe81048677d9d4cffdd7f3e4193) Thanks [@atom63](https://github.com/atom63)! - Merges PreviewCard into HoverCard. Both drew the same Base UI primitive with the same surface, so `PreviewCard`, `PreviewCardTrigger`, `PreviewCardPopup`, `previewCardContract` and `recipes/preview-card.css` are gone.
  
  Migration: use `HoverCard`, `HoverCardTrigger` and `HoverCardContent`; the props are the same. `PreviewCardPopup` set its parts 8px apart in a column, so give `HoverCardContent` `className="grid gap-item"` where you relied on that.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:
  
  - `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
  - `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
  - `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.
  
  CSS classes and `data-slot` values have not changed.

- [#1057](https://github.com/atom63/atom63-design-system/pull/1057) [`e7a6d77`](https://github.com/atom63/atom63-design-system/commit/e7a6d776581493b810d8040776b17fc4ebe7a92f) Thanks [@atom63](https://github.com/atom63)! - The inform and widget packages are now entries of `@atom63/ui-react`, next to a new `./desktop` (an app's window and commands). `@atom63/inform` and `@atom63/widgets` get no more releases. All three entries are beta and stay out of the root, so an app that does not import them does not ship them.
  
  To move, rename the imports; every entry keeps its name and exports, but for `cn`:
  
  - `@atom63/inform` is `@atom63/ui-react/inform`, with `/react`, `/surfaces`, `/updates` and `/vite` after it. `@atom63/inform/styles.css` is `@atom63/ui-react/inform.css`.
  - `@atom63/widgets` is `@atom63/ui-react/widgets`, with `/primitives`, `/state` and `/runtime` after it. `@atom63/widgets/styles.css` is `@atom63/ui-react/widgets.css`, and `@atom63/widgets/tailwind.css` is `@atom63/ui-react/widgets/tailwind.css`.
  - `cn` and `ClassValue` are gone from the widgets entry: use `cn` from `@atom63/ui-react`.
  
  Remove `@atom63/inform` and `@atom63/widgets` from `package.json`. Their components now say `'use client'`, so a server component can render them.

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove every deprecated name before 1.0. Each has had a replacement for several betas. `atom63/no-deprecated-value` fixes the old sizes and values, but reads its list from the contracts, so it no longer knows them in this version: run `eslint --fix` with the version you have before you upgrade. The old names:
  
  - Sizes: `size="default"` is `size="md"` on AlertDialog, Autocomplete, Avatar, ButtonGroup, Dialog, Item, Sidebar's menu button and row, Table and Tabs. AlertDialog's `size` itself is no longer deprecated.
  - Values: AlertDialog `variant="destructive"` is `"error"`; a menu's `tone="primary"` is `"accent"`; LoadMoreTrigger `state="idle"` is `"rest"`; Avatar `ring={true}` is `ring="unseen"`; GridChrome `tone="default"` is `"neutral"`; SectionHeader `align="left"` and `"right"` are `"start"` and `"end"`.
  - Props: `asChild` on BreadcrumbLink, DrawerTrigger, DrawerClose and the Sidebar parts is `render`; Dialog `bottomStickOnMobile` is `mobilePlacement` (`"bottom"`, the default, or `"center"`); ResizableHandle `withHandle` is `variant="grip"`; AnimatedCheck `animate={false}` is `variant="static"`; TextTicker `animationType="marquee"` is `variant="marquee"`.
  - Exports: `CardMediaOverlayTopRight` is `CardMediaOverlayTopEnd`; `gridChromeStyle` is gone (GridChrome draws its own `tone` and `lineStyle`); the type `DrawerAsChildProps` is `DrawerRenderProps`; the `*Alias` types and alias maps of `@atom63/ui-foundation` are gone.

## 0.1.0-beta.41

### Patch Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
  both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
  region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `AppearanceMenu` has its own entry, `@atom63/ui-react/theme/appearance-menu`, so an app can `lazy()`-load the panel and
  still apply stored choices at startup. The theme entry is now built one file per module: with the menu lazy, a Vite app
  that imports `createThemeProvider` and `applyPersonalization` pays about 2 kB gzip at startup instead of 45.
  `@atom63/ui-react/theme` still exports the menu.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - A photo, clip or cover that is set aside but still usable has a public dim: `--a63-media-muted-opacity`, and the
  `media-muted` utility, which also takes its colour out. A muted `MediaTile` reads the same token and looks the same. It is
  for the picture alone, never for text, which would drop below 4.5:1.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `MediaTile` takes `caption="hidden"` for a dense grid of pictures: the picture fills the tile edge to edge, and the
  label still names the button. The hover shade and the pressed edge lie over the picture there.

- [#1020](https://github.com/atom63/atom63-design-system/pull/1020) [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0) Thanks [@atom63](https://github.com/atom63)! - Every surface draws one edge. A muted `Frame` tray takes no `border` ring, because its fill is already its edge
  (`card` and `background` trays still do); in Aqua it takes the pane's fill under its drop shadow, through
  `--a63-frame-muted-tray-background`. An inset `ItemGroup` draws its edge over the rows, so a selected row no longer
  hides it, and the hairlines beside a selected row step aside. MDX keyboard keys and outputs lose the border on top of
  their fill. The data table block's phone rows are an inset `ItemGroup`.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - The `content-colors` rule says where another company's mark keeps its exact colours: in an `.svg` file of its own, never
  in a class, a style or a stylesheet. No check changes; `raw-color` still flags those values in classes and stylesheets.

- [#1021](https://github.com/atom63/atom63-design-system/pull/1021) [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368) Thanks [@atom63](https://github.com/atom63)! - The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
  Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
  `--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
  `GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `PageTitle` publishes `--a63-page-title-bar-size` on the element around it: how far down the scrolling area its bar
  reaches, safe area included. A filter row, a step rail or a section header sticks right under the title with
  `top: var(--a63-page-title-bar-size)`. In an `AppView` with a top bar that scrolls the document, the title's bar now sticks
  under that top bar instead of behind it, and the safe area is counted once. The compact title no longer stays hidden
  after a fast scroll.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
  "Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
  `role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
  it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
  `aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Neutral status marks have public tokens: `--a63-status-neutral` (`bg-status-neutral`) for a quiet or settled dot, step
  or timeline marker, and `--a63-status-neutral-strong` (`bg-status-neutral-strong`) for a done one or the one that leads.
  Both are fills at 3:1 on every surface, in every theme and mode, and at least 2:1 apart from each other.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `ToolbarLink` is a real link inside a `Toolbar`: it takes part in the toolbar's arrow-key focus and looks like a
  `ToolbarButton`, with the same `size`, `variant`, `tone`, `shape`, `edge` and `indicator`. Pass `href`, or a router's
  link as `render`.

- [#1028](https://github.com/atom63/atom63-design-system/pull/1028) [`b3c7b8f`](https://github.com/atom63/atom63-design-system/commit/b3c7b8f10d35e57a9205703152a4828619fb4047) Thanks [@atom63](https://github.com/atom63)! - Every component spec now says when to use the component and, apart from it, where something else fits
  better: `usage.when` is the situation, `usage.whenNot` lists each case with the component or the words to
  use instead, and `usage.guidance` is how to use it well. `atom63 component <slug>` shows them, and its
  JSON carries `whenNot`.

- [#1022](https://github.com/atom63/atom63-design-system/pull/1022) [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/styles/vite`, an optional Vite plugin that ships only the CSS an app uses: the components its JavaScript names, in the themes it lists (`atom63Styles({ themes: ['modern'] })`, or every theme when it lists none). It needs Vite 8. The starters set it up with every theme. Nothing changes for an app that does not add it.

## 0.1.0-beta.40

### Patch Changes

- [#1010](https://github.com/atom63/atom63-design-system/pull/1010) [`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6) Thanks [@atom63](https://github.com/atom63)! - The craft rubric's examples point to component pages and `atom63 example`, now that the public Storybook site is closed.

## 0.1.0-beta.39

### Patch Changes

- [#1003](https://github.com/atom63/atom63-design-system/pull/1003) [`5dcea8c`](https://github.com/atom63/atom63-design-system/commit/5dcea8c6296efb4259dcb059ef6205e1350223fe) Thanks [@atom63](https://github.com/atom63)! - Fixes from drawing every component of every package in every theme and mode.
  
  - Tints are mixed in oklab, so a near-neutral tint no longer turns pink: Sheet and Drawer footers, selected setting buttons and diagram nodes in Aqua.
  - Round controls over a Carousel and a ScrollableList are square in Retro and Terminal, like a round Button.
  - InformBanner keeps its edge in Aqua and Retro, and InformDialog's title sits on the caption bar in Retro and Terminal, icon included.
  - A Drawer's handle shows in every theme, and Terminal's hover and selection fill is tinted instead of grey.
  - Hovering an outer ScrollArea no longer reveals the scrollbars of the ones inside it.
  - Code blocks take the colours of the nearest mode, so a light block on a dark page is readable.
  - MediaPlaceholder draws its dashed edge, a colour swatch's checkerboard stays inside its edge, and MdxResourceList lays out by its own width.
  - MdxSourceEditor loads in bundlers that hand it the CommonJS editor module.
  - A selected setting button's icon is legible in dark mode.

- [#1005](https://github.com/atom63/atom63-design-system/pull/1005) [`8233933`](https://github.com/atom63/atom63-design-system/commit/8233933f3f0a97f9f710c69b601532dcf19bf081) Thanks [@atom63](https://github.com/atom63)! - Faults found by drawing every exported part in every theme.
  
  - AlertDialog: in Retro and Terminal the title bar sits above the media instead of over it.
  - AppearancePanel: in a narrow panel the Theme and Radius options wrap to more rows, so their labels are not cut.
  - ArtPlate and MediaTile lay out by their own width, and a tile's picture stays at the top.
  - Field: a label beside its control wraps between words, never inside one.
  - Frame: a panel with `surface="none"` no longer paints the theme's texture over its tray.
  - Sidebar: a group action sits level with the group label, and the separator is inset at both ends.
  - CodeBlock and KeyIdea: the content starts close under the header and on its left edge.
  - Prose lists are indented 24px in every theme (they were 16px), so Terminal's wider numbers stay in the column.
  - `@atom63/mdx/styles/a63.css` goes after `@atom63/ui-react/recipes.css`; the README now shows the order. The other
    way round, KeyIdea and other blocks lose their own type and fill.

- [#993](https://github.com/atom63/atom63-design-system/pull/993) [`992ffb2`](https://github.com/atom63/atom63-design-system/commit/992ffb2194ab5ee48153a48c6b2da45497e8ae81) Thanks [@atom63](https://github.com/atom63)! - Retro: filled Buttons draw their bevel at the edge. A 2px border in the fill colour used to push the inset bevel inwards, which left a second ring that round buttons showed as crescents. The hard drop under controls is lighter too, so the bevel and its shadow no longer read as one thick band. The theme-private `--retro-bevel-drop-soft` is gone; `--retro-bevel-drop` takes its value.
  
  ButtonGroup: quiet members (secondary, outline, ghost, link) keep the control border width in every theme. In Aqua a run of secondary Buttons had lost its outline and seams.

- [#1001](https://github.com/atom63/atom63-design-system/pull/1001) [`4e9b848`](https://github.com/atom63/atom63-design-system/commit/4e9b848aad7b06af986f89665d301d9ba5f788f8) Thanks [@atom63](https://github.com/atom63)! - Retro, dark: a lighter charcoal face and a darker line, so both halves of every groove and bevel show. Coloured text, status fills and field edges move up with it. A theme can now colour the Calendar's today dot with `--a63-calendar-today-mark`; only Retro does.

- [#995](https://github.com/atom63/atom63-design-system/pull/995) [`e61cdca`](https://github.com/atom63/atom63-design-system/commit/e61cdca42c1c9e37134fdf3484fc470e90bbd76a) Thanks [@atom63](https://github.com/atom63)! - Retro: outline and disabled Buttons, and the ConnectedPanel trigger, show one edge. They kept a bevel inside their own border, which read as a double frame; now they draw the border and the hard drop.

- [#996](https://github.com/atom63/atom63-design-system/pull/996) [`58f7870`](https://github.com/atom63/atom63-design-system/commit/58f7870ce54128a5433c28de1ba774e6ca497dda) Thanks [@atom63](https://github.com/atom63)! - Retro: the settings panel's controls show one edge. SegmentedControl, the appearance panel's trays of cards and swatches, PanelSettingButton and the Retro preview Button kept a bevel inside their own border, which read as a double frame. Other themes look the same.

- [#999](https://github.com/atom63/atom63-design-system/pull/999) [`129ac8a`](https://github.com/atom63/atom63-design-system/commit/129ac8a7737efa35ca04c43023f0038f780396b4) Thanks [@atom63](https://github.com/atom63)! - Retro and Terminal are redrawn from real references. Retro follows Windows 95 and 98: one grey face, pixel bevels, white sunken fields, caption bars on dialogs, embossed disabled labels, block progress and Tahoma where it is installed. Terminal follows a one-colour CRT: one mono face, the brand in a few intensities, reverse video for selections and highlights, and a glow only on lit blocks in dark. Controls in both follow the radius axis, so Switch, chat suggestions and the send button are square with them.
  
  Recipes read new optional theme hooks for border widths, round radii, the dialog caption bar and shadows. Modern and Aqua do not set them and look the same. A theme may now set `--a63-action-primary` itself: the per-brand step moved to `--a63-brand-fill` and `--a63-brand-fill-hover`, and nested themes start from it again.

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

## 0.1.0-beta.38

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

## 0.1.0-beta.37

### Patch Changes

- [#978](https://github.com/atom63/atom63-design-system/pull/978) [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.

- [#981](https://github.com/atom63/atom63-design-system/pull/981) [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c) Thanks [@atom63](https://github.com/atom63)! - Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.

- [#982](https://github.com/atom63/atom63-design-system/pull/982) [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its form controls in the same early Mac OS X gel as its Buttons and Tabs: Checkbox and Radio beads with a dark mark, a Select with a blue end behind its arrow, a blue Slider bead in a groove, a gel Progress bar that rolls barber-pole stripes while its value is unknown, and blue ScrollArea thumbs. Text fields are nearly square. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-choice-*`, `--a63-select-*`, `--a63-slider-*`, `--a63-progress-*` and `--a63-scrollbar-*`.

- [#984](https://github.com/atom63/atom63-design-system/pull/984) [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its overlays as early Mac OS X did: square, pinstriped menus with a solid brand row that runs edge to edge, groups parted by a gap instead of a line, pinstriped Dialogs and Popovers without the glass sheen, and pale yellow Tooltips. The main Button in a Dialog or AlertDialog footer pulses three times when it opens, and stays still under `prefers-reduced-motion`. Carousel and ScrollableList arrows are round gel, and an inset Sheet takes `--a63-overlay-radius`. Other themes look as before. A theme can set these alone through optional hooks: `--a63-menu-item-margin-inline`, `--a63-menu-item-edge-inset`, `--a63-menu-separator-height`, `--a63-menu-highlight-accessory-color`, `--a63-tooltip-*`, `--a63-dialog-action-*` and, for floating round controls such as Carousel arrows, `--a63-overlay-control-*`.

- [#985](https://github.com/atom63/atom63-design-system/pull/985) [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c) Thanks [@atom63](https://github.com/atom63)! - Aqua sets text in Lucida Grande, as early Mac OS X did, with Go as the open substitute on other systems. Import `@atom63/styles/fonts/go` to serve Go; its files load only while Aqua is on. A theme can now name the app's face with `--a63-font-face`, and a font the user picks still wins.

- [#974](https://github.com/atom63/atom63-design-system/pull/974) [`f1be22c`](https://github.com/atom63/atom63-design-system/commit/f1be22c0707263c867af4e48d4370a1d0bb1eb46) Thanks [@atom63](https://github.com/atom63)! - The craft rubric's grouping criterion no longer asks for a color key in a row of its own: whatever explains a row is
  small text inside it, stacked under its name. The settings-section block follows it, with a `legend` on
  `SettingsSwitchRow` that also describes the switch to assistive technology.

- [#975](https://github.com/atom63/atom63-design-system/pull/975) [`a44be09`](https://github.com/atom63/atom63-design-system/commit/a44be092a45e41e15f86e6ea347fa416b1728485) Thanks [@atom63](https://github.com/atom63)! - The Modern theme takes shadcn/ui's default look (`base-nova`, neutral) as its visual baseline: a white page, panels and
  controls, a neutral grey scale, light hairline borders, no shadow on controls, and shadcn's type sizes, padding and
  radii. The brand accent stays, and Aqua, Retro and Terminal keep their own materials.
  
  - Fields, unchecked boxes and off switches draw a light border or track in Modern. Under `prefers-contrast: more` they
    go back to a 3:1 edge.
  - Where shadcn and WCAG's contrast floors disagree, Modern follows shadcn: one muted grey for `--a63-text-secondary` and
    `--a63-text-tertiary`, a brighter danger red, a half-strength focus halo, a soft pressed Toggle, and no ring on the
    highlighted menu row. The focus and menu rings are solid again under `prefers-contrast: more`.
  - An invalid field, select or checkbox draws a soft red ring in Modern (`--a63-field-invalid-shadow`), and a disabled
    field a grey fill (`--a63-field-disabled-background`).
  - A disabled solid Button fades in its own colours in Modern (`--a63-action-disabled-swap`,
    `--a63-action-disabled-solid-opacity`); the other themes keep the neutral swap.
  - `CardFooter` is a muted band with a top edge. Pass `variant="bare"` for a footer that is only a line of text.
  - New `--a63-action-destructive`, `-hover`, `-foreground` and `-border` tokens color the destructive Button and Badge;
    Modern draws them as a tint, the other themes as the solid danger fill.
  - A theme nested in itself through another theme (Modern in Aqua in Modern) resolves its own values again.

- [#977](https://github.com/atom63/atom63-design-system/pull/977) [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4) Thanks [@atom63](https://github.com/atom63)! - The theme gives the default and the user's choice wins: every personalization axis now works in every theme.
  
  - The font axis takes a new value, `theme`, which is the default and keeps the theme's own faces. `sans`, `serif`,
    `mono` and `pixel` are the user's choice and reach every control in every theme, so Terminal can be set in a serif.
    **Set `font: 'theme'` in your `defaultState`**: a stored or default `sans` now also changes Terminal's controls to sans.
  - Surface tint and translucent panels reach the page and panel fills of Aqua and Terminal. At 0% and solid, both themes
    look as before, apart from Aqua's dark page, one point less blue.
  - `AppearancePanel` offers "Theme" as the first font.

## 0.1.0-beta.36

### Patch Changes

- [#965](https://github.com/atom63/atom63-design-system/pull/965) [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-paper` and `--a63-paper-foreground` (`bg-paper`, `text-paper-foreground`) for objects drawn as physical paper: a printed page, a resume preview, a sticky note. They are white and black in every theme and mode. For coloured paper, mix a category hue into each.

- [#967](https://github.com/atom63/atom63-design-system/pull/967) [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3) Thanks [@atom63](https://github.com/atom63)! - A weather widget with no condition (an error or no data yet) keeps the plain widget face. It took the weather face's white text without the gradient behind it, which could not be read in light mode.

## 0.1.0-beta.35

### Minor Changes

- [#962](https://github.com/atom63/atom63-design-system/pull/962) [`1fd68a3`](https://github.com/atom63/atom63-design-system/commit/1fd68a38e6d9d49f3939a558397fd56238c8f108) Thanks [@atom63](https://github.com/atom63)! - A Card inside a Dialog, Sheet, Drawer, Popover or FramePanel draws a tighter corner, so it is never rounder than the surface around it. In a rounded panel you draw yourself, pass the new `nested` prop. The compact `settings-section` does. Corners that nest are now an agent rule and part of the craft rubric's Alignment criterion.

- [#958](https://github.com/atom63/atom63-design-system/pull/958) [`1970d08`](https://github.com/atom63/atom63-design-system/commit/1970d08e862a1f4cc3edc447f8489c89818c84e0) Thanks [@atom63](https://github.com/atom63)! - The craft rubric has a Grouping criterion, and the `settings-section` template lays out by its own width, with a `compact` form for a settings panel.

## 0.1.0-beta.34

### Patch Changes

- [#938](https://github.com/atom63/atom63-design-system/pull/938) [`db6ef46`](https://github.com/atom63/atom63-design-system/commit/db6ef46a7458e10fdf99cf1e0039868d7714db8b) Thanks [@atom63](https://github.com/atom63)! - The generated `atom63:agents` AGENTS.md section is shorter. A rule that `check:craft` enforces now names its checks
  instead of its reason, since the check reports what is wrong when it fires. Judgement rules keep their reasons, and
  `atom63 rules` still prints every rule with its reason and how it is checked.

- [#942](https://github.com/atom63/atom63-design-system/pull/942) [`cadd137`](https://github.com/atom63/atom63-design-system/commit/cadd1372dcf326d8871d931c9a0afb719643ff98) Thanks [@atom63](https://github.com/atom63)! - Agent rules can mark a check as `partial`, when it catches only part of the rule. The generated AGENTS.md section
  keeps the reason for those rules (the category palette and the fluid layout rule) and for every rule in the docs
  variant, which has no `atom63 rules` to look it up in. Checked rules now name "the craft rules" (in
  `@atom63/eslint-plugin` for the docs variant) instead of `check:craft`, which only this repo runs.

## 0.1.0-beta.33

### Patch Changes

- [#886](https://github.com/atom63/atom63-design-system/pull/886) [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64) Thanks [@atom63](https://github.com/atom63)! - Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.

## 0.1.0-beta.32

### Patch Changes

- [#857](https://github.com/atom63/atom63-design-system/pull/857) [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb) Thanks [@atom63](https://github.com/atom63)! - `atom63 search` finds Combobox for "combobox" (Autocomplete next), "multiselect" and "typeahead".

- [#859](https://github.com/atom63/atom63-design-system/pull/859) [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155) Thanks [@atom63](https://github.com/atom63)! - `atom63 search` finds DatePicker first for "date picker" and "datepicker", with Calendar close behind.

- [#872](https://github.com/atom63/atom63-design-system/pull/872) [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62) Thanks [@atom63](https://github.com/atom63)! - Draw secondary text over media and on a weather face with `mix-blend-mode: plus-lighter` instead of a faded white. New tokens `--a63-on-media-muted-foreground` and `--a63-on-media-muted-blend`, and `--a63-weather-muted-blend` beside `--a63-weather-muted-foreground`; the utilities `text-on-media-muted` and `text-weather-muted` set each ink with its blend. Plus-lighter adds 60% white to the ground instead of mixing 70% white into it, so the line keeps the picture's or the sky's hue instead of turning a milky grey, and on every weather tone it reads no lower than before. Aqua, retro and terminal keep the normal blend (a dark text-shadow or an opaque ink), and forced colors turn both blends to `normal`.
  
  Consumers: `--a63-weather-muted-foreground` is now white at 60% in the default and modern themes. Draw it with `text-weather-muted` (or add `mix-blend-mode: var(--a63-weather-muted-blend)`) and put `isolate` on the weather face; without the blend the line is fainter than before.

- [#875](https://github.com/atom63/atom63-design-system/pull/875) [`0374597`](https://github.com/atom63/atom63-design-system/commit/037459787c5068749a1eff386095475a3ed31a8c) Thanks [@atom63](https://github.com/atom63)! - Weather condition faces now hold WCAG AA for their white text. The day tones (clear day, partly cloudy day, overcast, fog, rain, snow) move one to three steps deeper on their ramps, and light mode no longer washes the condition gradient 18% toward white, so the primary ink and the muted line reach 4.5:1 at both ends of every tone in both modes (before: as low as 1.37:1 on snow in light mode). Night tones are unchanged. Snow takes a cold cyan end to stay apart from overcast and fog.

## 0.1.0-beta.31

### Patch Changes

- [#841](https://github.com/atom63/atom63-design-system/pull/841) [`6a24872`](https://github.com/atom63/atom63-design-system/commit/6a24872669fce42b9def42612b773c229f1de004) Thanks [@atom63](https://github.com/atom63)! - Ship the regenerated agent index: it now answers with the purpose-named mix scale, the theme registry and the 44px touch press from the latest release.

## 0.1.0-beta.30

### Patch Changes

- [#816](https://github.com/atom63/atom63-design-system/pull/816) [`df02413`](https://github.com/atom63/atom63-design-system/commit/df024139fe0b23ca6eab66d8af4106bb5503edb0) Thanks [@atom63](https://github.com/atom63)! - Touch input adds hit area; it no longer changes what is drawn (decision 2026-12-14). On a coarse
  pointer or under `data-a63-input="touch"`, `--a63-control-min-size` and `--a63-row-min-size` now keep
  their design-language values (24px on the web, 32px and 44px in the iOS language and on the phone form
  factor); only `--a63-control-min-target*` and the new `--a63-row-min-target` grow to 44px. Web menus,
  sidebars, tabs, segmented controls, sliders, breadcrumbs, checkboxes and radios on a phone now match
  their fine-pointer size, and reach 44px through invisible hit areas instead: a centred `::before` on
  compact controls, a hit layer across the slider track, and menu rows that share the gap between them.
  A SegmentedControl track scrolls only while its segments overflow it (`data-scrollable`), so its
  segments' hit areas can reach past it. The iOS design language now owns its 32px controls and 44px rows
  on every pointer.
  A ConnectedPanel now clips only sideways, so its trigger keeps its web row height on touch and reaches
  44px through the same overhanging hit area (upward only while the panel is open).

## 0.1.0-beta.29

### Patch Changes

- [#798](https://github.com/atom63/atom63-design-system/pull/798) [`f22e611`](https://github.com/atom63/atom63-design-system/commit/f22e6118d454a0957b018d952e4b41aeb41fdfdc) Thanks [@atom63](https://github.com/atom63)! - `atom63 check` reports the composition policies: each policy's budget, with the lint findings that break it, or a note that only a render or a review holds it, so a pass never claims a budget it did not test. `@atom63/eslint-plugin` exports the policies as `@atom63/eslint-plugin/core/policies`.

## 0.1.0-beta.28

### Patch Changes

- [#793](https://github.com/atom63/atom63-design-system/pull/793) [`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-category-foreground` (`text-on-category-foreground`): the white glyph or label on a solid category fill, such as an app-icon plate. Every category hue mixed 80% with 20% `--a63-media-stage` gives it 3:1; a browser test holds that. Closes [#783](https://github.com/ATOM63/atom63-design-system/issues/783).

- [#788](https://github.com/atom63/atom63-design-system/pull/788) [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-media-shadow` and `--a63-on-media-shadow-strong`, with the `text-shadow-on-media(-strong)` and `drop-shadow-on-media(-strong)` utilities, for a bare mark or label drawn straight on a photo or wallpaper. Each is one shadow with no spread, so it works as `text-shadow` and inside `filter: drop-shadow()`. Closes [#784](https://github.com/ATOM63/atom63-design-system/issues/784).

- [#787](https://github.com/atom63/atom63-design-system/pull/787) [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed) Thanks [@atom63](https://github.com/atom63)! - Make the theme-following control details public so products stop reading internal tokens for control-like surfaces of their own: `--a63-control-radius` (overridable, in Corner radius), and read-only `--a63-field-shadow`, `--a63-surface-inner-shadow`, `--a63-surface-backdrop` (Elevation) and `--a63-control-feedback-duration` / `--a63-control-feedback-ease` (Motion). Closes [#785](https://github.com/ATOM63/atom63-design-system/issues/785).

## 0.1.0-beta.27

### Patch Changes

- [#776](https://github.com/atom63/atom63-design-system/pull/776) [`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd) Thanks [@atom63](https://github.com/atom63)! - Make the tokens products already read for floating material, borders and widget tiles public and read-only: `--a63-scrim`, `--a63-overlay-gloss`, `-texture-image`, `-texture-blend`, `-inner-shadow`, `-border-style`, `--a63-surface-border-width` and `-style`, `--a63-control-border-width`, and a new "Widget surface" group with the `--a63-widget-*` contract and the weather face's foreground, muted foreground, divider and text shadow. `internal-token` no longer flags reading them, and now fixes `--a63-action-control-border-width` to `--a63-control-border-width`.

## 0.1.0-beta.26

### Patch Changes

- [#747](https://github.com/atom63/atom63-design-system/pull/747) [`aadc555`](https://github.com/atom63/atom63-design-system/commit/aadc555b2444cc5d14d7bf1ac12d87f122ccc60c) Thanks [@atom63](https://github.com/atom63)! - The remaining image layers are DTCG tokens now, no longer hand-written CSS: the surface, overlay, menu, segment and choice gloss, the widget rim (`--a63-widget-rim-image`) and the surface and overlay textures are `gradient` tokens in every theme, and aqua's `--a63-overlay-highlight` is a `color` token. Aqua's stacked segment gloss and the weather and terminal texture images, which were typed as a dimension or a colour to carry their gradient, are `gradient` tokens too. The CSS they print is the same. The design source now evaluates shadows as well, so the golden cells hold every gloss, rim and shadow in every look.

## 0.1.0-beta.25

### Patch Changes

- [#737](https://github.com/atom63/atom63-design-system/pull/737) [`51b8c71`](https://github.com/atom63/atom63-design-system/commit/51b8c712e776ccc3bdf8c8baad3a2d3cdb797d5a) Thanks [@atom63](https://github.com/atom63)! - The control's gloss, highlight and press transform (`--a63-control-gloss`, `--a63-control-highlight`, `--a63-control-press-transform` and their `--a63-action-control-*` readers) are DTCG tokens now, no longer hand-written CSS: gloss and highlight as DTCG `gradient` tokens (an empty list is `none`), the press transform as Atom63's `transform` type, with iOS's `scale(0.97)` in the environment resolver. The CSS they print is the same; the golden cells now hold their values in every look.

## 0.1.0-beta.24

### Patch Changes

- [#662](https://github.com/atom63/atom63-design-system/pull/662) [`806cf9e`](https://github.com/atom63/atom63-design-system/commit/806cf9ef426f6533e442dfd5c6b14ff321d5ae2f) Thanks [@atom63](https://github.com/atom63)! - The agent index includes ADR 0010 (one code source of truth carrying the design point of view) and the docs pages it amends. The `@atom63/styles` README describes the system as platform-agnostic instead of React-first.

- [#667](https://github.com/atom63/atom63-design-system/pull/667) [`4a2e2db`](https://github.com/atom63/atom63-design-system/commit/4a2e2db2b8ad166cd0eb9e1e174f777df446e197) Thanks [@atom63](https://github.com/atom63)! - New command `atom63 gap <what is missing>` (also an MCP tool). When the system has no token, component, variant or pattern for what a screen needs, it drafts an issue labelled `source-gap` in atom63-design-system (title, body, a prefilled link and a `gh` command) instead of a local value. The `tokens-only` rule and the AGENTS.md block now point agents to it.

- [#663](https://github.com/atom63/atom63-design-system/pull/663) [`cf925fd`](https://github.com/atom63/atom63-design-system/commit/cf925fdc41fcd56fa2c4a67fbe4bb41ab53e45d1) Thanks [@atom63](https://github.com/atom63)! - The agent rules (`atom63 rules`, `atom63 agents`) are now generated from `packages/design/rules/agent-rules.json`, the design source that ADR 0010 sets up. Their text is unchanged. The `atom63:agents` start marker now names that file as the place to edit.

- [#659](https://github.com/atom63/atom63-design-system/pull/659) [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the Tailwind theme (`@atom63/styles/tailwind`) exposes semantic colour roles only, and the default entry no longer loads the Tailwind palette.
  
  Removed:
  
  - Tailwind's default colours: `bg-red-500`, `text-white`, `bg-black/50` and every other `<hue>-<stop>`, `white` and `black` utility.
  - The Atom63 primitive ramps as utilities: `bg-brand-<hue>-<stop>`, `bg-surface-<family>-light|dark-<step>`, `bg-success|warning|info|danger-<stop>` and the `white-<n>` / `black-<n>` alpha steps.
  - `tokens/foundation/palette.css` (`--color-<hue>-<stop>`) from `@atom63/styles` and `@atom63/styles/tokens/foundation`. The `--a63-category-*` and weather tokens that read it now carry its values, so they render the same. Overriding a palette variable (`--color-blue-500`) no longer restyles the category and weather tokens; override the `--a63-category-*` token instead.
  
  Migrate to the semantic role: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-success` / `bg-success-subtle`, `text-success-text`, `bg-category-<hue>` (with `-subtle` and `-subtle-foreground`), `text-on-media-foreground` and `bg-media-stage` over pictures.
  
  Escape hatch: a prototype that needs the primitives imports `@atom63/styles/tailwind/open` instead of `@atom63/styles/tailwind`. It loads the full palette and restores all of the colour utilities above, including Tailwind 4.3's `mauve`, `olive`, `mist` and `taupe`, which the palette now carries too. It replaces the locked entry: never import both, since an `@atom63/styles/tailwind` imported after it resets the colours and drops the primitives again.
  
  `@atom63/ui-react`'s prebuilt `utilities.css`, the lint rule data and the CLI index are regenerated against the locked theme.

## 0.1.0-beta.23

### Minor Changes

- [#655](https://github.com/atom63/atom63-design-system/pull/655) [`147451f`](https://github.com/atom63/atom63-design-system/commit/147451f03a6aabc4be3798cab87eaf1d809f98cf) Thanks [@atom63](https://github.com/atom63)! - Add `atom63 check [paths…]` (`--changed`, `--staged`, `--json`): the project's ESLint with the Atom63 rules, the craft rules on stylesheets (undefined `--a63-*` tokens included) and every `atom63` command in the project's Markdown, in one report with one exit code. It is also an MCP tool and in `atom63 manifest`. `atom63 hook <claude|codex|cursor>` runs it as a coding agent's after-edit hook. Projects from `@atom63/create` add `@atom63/cli`, a `pnpm check` script, Claude Code, Codex and Cursor hooks that run it on each edited file, and a git pre-commit hook (`.githooks`, turned on by `prepare` only when the project is its own git repository with no hooks path set) that runs it on staged files, then the type check.

## 0.1.0-beta.22

### Patch Changes

- [#650](https://github.com/atom63/atom63-design-system/pull/650) [`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0) Thanks [@atom63](https://github.com/atom63)! - The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.
  
  `withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.

## 0.1.0-beta.21

### Patch Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.

- [#646](https://github.com/atom63/atom63-design-system/pull/646) [`babe568`](https://github.com/atom63/atom63-design-system/commit/babe568abfed9534595b77f6f45c501cd9546d11) Thanks [@atom63](https://github.com/atom63)! - Refresh the agent index for ADR 0008's status: a tokens-only Figma sync is back.

## 0.1.0-beta.20

### Minor Changes

- [#614](https://github.com/atom63/atom63-design-system/pull/614) [`ca24668`](https://github.com/atom63/atom63-design-system/commit/ca246680f9542dc79aaf543e88bdc76f20da8eb7) Thanks [@atom63](https://github.com/atom63)! - The SwiftUI package is gone, so the agent index no longer holds it: `atom63 api` answers JavaScript exports and entry points only, `atom63 docs ios` is removed, tokens carry no Swift name, and the search notes drop their iOS hints.

### Patch Changes

- [#613](https://github.com/atom63/atom63-design-system/pull/613) [`cf96660`](https://github.com/atom63/atom63-design-system/commit/cf96660b0aba3f9cb7d6e108ccda7b573c73ea77) Thanks [@atom63](https://github.com/atom63)! - The agent index no longer links the removed support and governance policy from ADR 0009.

- [#615](https://github.com/atom63/atom63-design-system/pull/615) [`29a9173`](https://github.com/atom63/atom63-design-system/commit/29a91739344a26cd9387fe99dc0a24584b141f3a) Thanks [@atom63](https://github.com/atom63)! - Component contracts describe the web renderer only. The iOS platform, the Swift fields of the cross-renderer contract (`catalogItem`, `swiftUIRenderer`, `swiftUIRendererByVariant`, `parity`, `platformAdaptations.swiftUI`), the `ContractParity` type and the `A11yIos*` types are removed. `atom63 component` describes the behavior contract instead of a web and iOS one.

- [#616](https://github.com/atom63/atom63-design-system/pull/616) [`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7) Thanks [@atom63](https://github.com/atom63)! - The Figma pipeline is removed. `@atom63/styles` no longer exports `./figma-sync.json`, token manifest entries no longer carry a `figma` mapping (`Atom63TokenFigmaMapping`, `Atom63FigmaTokenManifest` and `Atom63FigmaTokenManifestEntry` are removed, and so is `summary.figmaMappedDeclarations`), and the `tokens:apply` patch importer is gone. `atom63 token` no longer prints a Figma path. The site starter no longer mentions SwiftUI and Figma.

## 0.1.0-beta.19

### Patch Changes

- [#602](https://github.com/atom63/atom63-design-system/pull/602) [`1866825`](https://github.com/atom63/atom63-design-system/commit/1866825c2ddae204aa9e8607a1a8ad1664b30fa7) Thanks [@atom63](https://github.com/atom63)! - Adds the `collections-page` page template: the phone-first index of a media library, with a large `PageTitle`, a card per collection with a four-picture mosaic cover, and each collection as an `ItemGroup variant="inset"` list of its projects (thumbnail, status line, chevron). It covers loading, empty and load-error states and lays its cards out by container width (2, 3, then 4 columns). The `reading-page` contents rail now scrolls to the heading and focuses it instead of following the `#id` fragment, so an app that routes on the hash keeps its route.

## 0.1.0-beta.18

### Minor Changes

- [#562](https://github.com/atom63/atom63-design-system/pull/562) [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f) Thanks [@atom63](https://github.com/atom63)! - Add the spacing hierarchy as a foundation. `--a63-spacing-tight` (4), `-item` (8), `-group` (16), `-section` (24) and `-inset` (16) join the public tier as a read-only `spacing` group, follow density, and are Tailwind spacing keys (`gap-item`, `p-inset`, `space-y-section`). The new Spacing docs page and rule 18 of `atom63 rules` set spacing in two passes: whole steps first, then an optical pass measured ink to ink, with corrections in whole 4px steps so the result still lands on the ladder. The new `atom63 spacing <screenshot.png>` command measures the ink gaps of a screenshot and flags any more than 2px from its step.

### Patch Changes

- [#578](https://github.com/atom63/atom63-design-system/pull/578) [`07da067`](https://github.com/atom63/atom63-design-system/commit/07da0671705e100cc84e579f4907bb380503abdd) Thanks [@atom63](https://github.com/atom63)! - The agent index includes the new Platform coverage docs page, which lists per component its SwiftUI renderer and parity level, how much of its recipe reaches Figma as variables, and the accessibility outcomes both renderers must deliver.

- [#592](https://github.com/atom63/atom63-design-system/pull/592) [`fed7468`](https://github.com/atom63/atom63-design-system/commit/fed7468eead1b39653d52c40689f4aaf157aeb69) Thanks [@atom63](https://github.com/atom63)! - Amount becomes a cross-renderer contract: `Amount` in React and `AtomAmountText` in SwiftUI, strict parity, with conformance evidence on both sides. The badge cross-renderer required states use `primary` instead of `accent`, matching the iOS rename, and the badge intent lists `accent` as an alias of `primary` on iOS.

- [#571](https://github.com/atom63/atom63-design-system/pull/571) [`f70755e`](https://github.com/atom63/atom63-design-system/commit/f70755e2a327246dc53dc625ea4ef6996a3afacb) Thanks [@atom63](https://github.com/atom63)! - Add `internal-primitive`, which holds the token tier to every prefix the manifest lists, not only `--a63-*`. It reports a read or write of an internal primitive (`var(--color-red-500)`, `z-(--z-layer-modal)`, `var(--duration-167)`, `--spacing-4: …`) and a numbered status-ramp utility (`bg-danger-500`, `text-success-700`), where the role (`bg-danger`, `text-success-text`) is the public surface. It is a warning in `recommended` and an error in `strict`; it joins `internal-token` as an error in the next major.
  
  Migrating: colours go to an `--a63-*` role or the `--a63-category-*` palette, durations and curves to `--a63-motion-*` (or `MOTION_DURATION_MS` from `@atom63/styles/motion`), stacking to the `--a63-layer-*` tokens, space, radius and type to their utilities and `--spacing()` / `--theme()`. Each message names the closest public token where one exists. A codebase with a baseline can record the new findings with `atom63-lint-baseline` and pay them down.

- [#589](https://github.com/atom63/atom63-design-system/pull/589) [`5b9af93`](https://github.com/atom63/atom63-design-system/commit/5b9af93ec2d275e48acf1d6e9f8b213841b6fe3a) Thanks [@atom63](https://github.com/atom63)! - Adds the `media-decision` block and the `media-review-page` page template: one decision at a time from a queue of generated pictures, with two to four labelled candidates to pick from (single-select Media Tiles), a main action that names the choice, reject all and request changes with a note, and keys for each (1–4, Enter, X, R, ← →). The page holds the queue, shows an inspector beside the decision on wide screens and a done state at the end. Candidates can be loading or failed. `atom63 build` and `atom63 template` find both.

- [#591](https://github.com/atom63/atom63-design-system/pull/591) [`3e16288`](https://github.com/atom63/atom63-design-system/commit/3e162880e7df4e6ab2e7851524983b00443d004e) Thanks [@atom63](https://github.com/atom63)! - Adds the `media-wall-page` page template and the `filter-chips` block. The wall shows every picture in a collection, newest first and grouped by day, under a large `PageTitle`, with search, single-choice filter chips, a picture grid that opens `MediaLightbox` and returns to the tile, and `LoadMoreTrigger` at the foot. It covers loading, empty, no-results and load-error states and lays its grid out by container width (3, 4, then 6 columns). The filter chips are a `ToggleGroup variant="pills"` in a `ScrollableList`, one always on, scrolling sideways on a phone.

- [#575](https://github.com/atom63/atom63-design-system/pull/575) [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the OS63 window layers move out of the foundation into the OS entry. `--z-layer-window`, `-window-overlay`, `-window-ceiling`, `-snap-preview`, `-launcher`, `-dock`, `-overview-backdrop`, `-overview-window`, `-overview-label`, `-switcher`, `-lock` and `-boot` are now declared by `@atom63/styles/os` (or `@atom63/styles/os/layers` alone), and their JS numbers come from `OS_Z_LAYERS` in the new `@atom63/styles/os/z-layers` entry instead of `Z_LAYERS`. The values do not change, and the foundation keeps the layers any product needs; product UI should keep using the public `--a63-layer-*` tokens.
  
  Migration: an OS63 shell that reads these layers imports `@atom63/styles/os/layers` (or `@atom63/styles/os`) in its global CSS, and reads `OS_Z_LAYERS.window`, `.windowCeiling`, `.snapPreview` and `.overview*` from `@atom63/styles/os/z-layers`.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Overlays can leave room for persistent bottom chrome. A new public token, `--a63-overlay-inset-bottom` (0 by default), is the room a dock or player bar takes from the bottom of the viewport while overlays are open. Set it once on `:root`: Dialog and AlertDialog end above it, and Sheet and Drawer pad their content past it where they reach the bottom edge. `--a63-drawer-gutter` (6rem) is now a public token too, so a host can read the drawer's gutter instead of the recipe's internal `--a63-drawer-viewport-gutter`, which keeps working.

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#590](https://github.com/atom63/atom63-design-system/pull/590) [`1149f7e`](https://github.com/atom63/atom63-design-system/commit/1149f7e33b2c6b4fc9d7c8ad6f71d27faed25fe6) Thanks [@atom63](https://github.com/atom63)! - `page-title` gets a cross-renderer contract: `PageTitle` in React and `.atomPageTitle(_:display:)` in SwiftUI (a new modifier in Atom63UI over `.navigationTitle` and the large or inline title display), with `.atomPageGutter()` as the SwiftUI side of `Container`'s `--a63-page-gutter`. The page layout docs map page, container and section across the two renderers.

- [#566](https://github.com/atom63/atom63-design-system/pull/566) [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba) Thanks [@atom63](https://github.com/atom63)! - Add four public, read-only elevation levels, `--a63-elevation-1` to `--a63-elevation-4` (resting, raised, floating, lifted), which alias the shadows the components use at each depth and follow the theme, also inside a nested `[data-a63-theme]`. The overlay material (`--a63-overlay-backdrop`, `--a63-overlay-highlight`, `--a63-overlay-border-width`) and `--a63-shadow-color` join them in a new public "elevation" group. Import `@atom63/styles/tokens/elevation` on its own if needed.

- [#568](https://github.com/atom63/atom63-design-system/pull/568) [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16) Thanks [@atom63](https://github.com/atom63)! - The corner ladder is public and read-only: `--radius`, `--radius-2xs` to `--radius-4xl`, `--radius-full` and `--radius-pill`, the values the `rounded-*` utilities read. A corner of your own (`rounded-[calc(var(--radius-md)-2px)]`) no longer reports `internal-token`. "Extend Atom63" documents the tier model for the rest of the Tailwind theme: space, type and faces are public through their utilities and theme functions, while the numbered `--spacing-*` and `--font-family-*` primitives, the `--color-*` palette and `--z-layer-*` stay internal.

- [#593](https://github.com/atom63/atom63-design-system/pull/593) [`a0b50b6`](https://github.com/atom63/atom63-design-system/commit/a0b50b659d2a97d875bb46a1f7db4cc3eb55ea5f) Thanks [@atom63](https://github.com/atom63)! - `sheetContract` and `drawerContract` now bind to the `dialog-modal` accessibility pattern, so the Storybook `a11y` tests play the modal dialog keyboard map and structure checks against Sheet and Drawer from their contracts.

## 0.1.0-beta.17

### Patch Changes

- [#551](https://github.com/atom63/atom63-design-system/pull/551) [`eeae703`](https://github.com/atom63/atom63-design-system/commit/eeae703e16576db68280b7ca0365a4c6eef35396) Thanks [@atom63](https://github.com/atom63)! - `atom63 rules` now describes the category palette as 17 hues and 5 neutrals (22 in all), matching the tokens; it said 18 hues.

- [#553](https://github.com/atom63/atom63-design-system/pull/553) [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34) Thanks [@atom63](https://github.com/atom63)! - Add public stacking layers: `--a63-layer-raised`, `-sticky`, `-overlay` (the scrim behind a modal), `-modal`, `-popover`, `-tooltip`, `-toast` and `-max`, in a read-only `layers` group of the public tier and a new `@atom63/styles/tokens/layer` entry. Set `z-index` from them (`z-(--a63-layer-modal)`) instead of the internal `--z-layer-*` primitives.

- [#552](https://github.com/atom63/atom63-design-system/pull/552) [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039) Thanks [@atom63](https://github.com/atom63)! - Make motion public. Five durations (`--a63-motion-duration-instant`, `-fast`, `-normal`, `-slow`, `-overlay`) and three curves (`--a63-motion-ease-standard`, `-emphasized`, `-overlay`) join the public tier as read-only tokens, with Tailwind utilities of the same names (`duration-normal`, `ease-standard`, …). `normal` and `slow` are new and, like `overlay`, drop to 0ms under reduced motion. Products can now build their own transitions without reading internal tokens or literal curves.

## 0.1.0-beta.16

### Patch Changes

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - The agent index knows NumberField, PropertyRow, MediaTile and AppView's `resizable`.

## 0.1.0-beta.15

### Patch Changes

- [#528](https://github.com/atom63/atom63-design-system/pull/528) [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e) Thanks [@atom63](https://github.com/atom63)! - Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.
  
  - `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
  - `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
  - `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them. The prebuilt utilities in `styles.css` now sit in a `utilities.prebuilt` sub-layer, so an app that also runs Tailwind keeps its own utilities: before, a loaded `styles.css` beat the app's responsive variants (its `.grid-cols-1` overrode the app's `@xl:grid-cols-2`).
  - `@atom63/cli`: new agent rule `fluid-layout`.
  - `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.

## 0.1.0-beta.14

### Patch Changes

- [#489](https://github.com/atom63/atom63-design-system/pull/489) [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178) Thanks [@atom63](https://github.com/atom63)! - `CardLabel` takes `tone="muted"`, which rests the label in the secondary text color for a kicker or meta line; the default `neutral` is unchanged. The card contract lists the tones (`cardLabelTones`). The site and portfolio starters use it instead of repainting the label with `text-muted-foreground`.

- [#487](https://github.com/atom63/atom63-design-system/pull/487) [`64dee3e`](https://github.com/atom63/atom63-design-system/commit/64dee3e67dc2e80430ffcbc4ae69935d7a506dcd) Thanks [@atom63](https://github.com/atom63)! - Contracts can declare `composition.requiredParts`: a part that must appear inside another, with the reason. Dialog, AlertDialog, Sheet, Drawer (title in the popup), Select (trigger and popup), Tabs (list and tabs), Accordion (trigger and content in an item) and DropdownMenu (content) declare theirs. `atom63 component` and the docs contract section list them, and the new `complete-composition` lint rule reports a composition that leaves one out.

- [#491](https://github.com/atom63/atom63-design-system/pull/491) [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970) Thanks [@atom63](https://github.com/atom63)! - `DestinationLink` takes `tone="muted"`: it rests in the secondary text color and comes to full contrast on hover, like a muted ghost Button, for footer and meta links beside muted text. The default `neutral` is unchanged. The contract lists the tones (`destinationLinkTones`). The portfolio starter's footer and resume links use it instead of raw anchors; the resume links now open in a new tab, as external destinations do.

- [#493](https://github.com/atom63/atom63-design-system/pull/493) [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b) Thanks [@atom63](https://github.com/atom63)! - Add `SidebarMenuRow`: a static row in a sidebar menu, laid out like `SidebarMenuButton` (with its `size`) but not interactive, for a signed-in user or a status line with no action. In the icon rail it collapses as the button does: only its icon or avatar shows and its text stays readable to assistive technology. The app-shell template's user row without a menu uses it instead of `in-data-[collapsible=icon]:` overrides, and now has the same height as the menu version.

- [#492](https://github.com/atom63/atom63-design-system/pull/492) [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.

- [#482](https://github.com/atom63/atom63-design-system/pull/482) [`fbbe58f`](https://github.com/atom63/atom63-design-system/commit/fbbe58f951ccb9d7c9749f1db70d5983ec001207) Thanks [@atom63](https://github.com/atom63)! - New projects get `pnpm lint`: an `eslint.config.js` with the `@atom63/eslint-plugin` rules, which start as warnings (`migrate`) so a fresh app lints clean and every finding names what to use instead. The auth card template renders its `h1` through a render function, so a project that copies it no longer needs a `jsx-a11y` disable comment, which broke ESLint in projects without that plugin.

- [#485](https://github.com/atom63/atom63-design-system/pull/485) [`c865dd2`](https://github.com/atom63/atom63-design-system/commit/c865dd2252f81ba8412da435b0539e3abb817049) Thanks [@atom63](https://github.com/atom63)! - The sign-in, auth card and settings templates use the system's components where they had rebuilt them: `DestinationLink` (inline) for the sign-up and reset-password links, `Label` for setting labels, and the auth card's footer text styled inside the footer instead of repainting `CardFooter`. `flex-[1_1_16rem]` became `grow basis-64`, and the portfolio dock reads the spacing scale instead of `2rem`.

- [#488](https://github.com/atom63/atom63-design-system/pull/488) [`da377db`](https://github.com/atom63/atom63-design-system/commit/da377db86e785cf960842e6585401c9eaabedb53) Thanks [@atom63](https://github.com/atom63)! - Add `WidgetText` to `@atom63/widgets/primitives`: text on the widget type ramp (`variant="display"`, `"label"`, …) that sizes itself in widget units from the enclosing card, takes `tone="muted"` for the secondary text color, and renders another element through `render` (a router link). Use it instead of spreading `widgetTypeStyle()` into a `style` prop. The portfolio starter's widget board now uses it, with no inline styles left.

## 0.1.0-beta.13

### Patch Changes

- [#469](https://github.com/atom63/atom63-design-system/pull/469) [`7571d28`](https://github.com/atom63/atom63-design-system/commit/7571d28b7ea42ef582ce20f82ed1b40054803305) Thanks [@atom63](https://github.com/atom63)! - The category palette (`--a63-category-{hue}`, `-subtle` and `-subtle-foreground`) joins the public tier as a read-only group. Rule 9 tells products to draw content that carries its own colours with it, but the manifest marked it internal, so `check:craft` flagged every use as `internal-token`. `atom63 token` now reports these tokens as public and stable. The cap of 64 now counts only the tokens a product may override; read-only groups (environment, category) do not count.

## 0.1.0-beta.12

### Patch Changes

- [#461](https://github.com/atom63/atom63-design-system/pull/461) [`eeb1352`](https://github.com/atom63/atom63-design-system/commit/eeb1352ba5977704259d43a80e8a96b3ecc268a3) Thanks [@atom63](https://github.com/atom63)! - The agent index includes the new docs pages: framework install guides for Vite, Next.js and SwiftUI, the CLI and MCP reference, Dark mode, Accessibility and the Foundations overview, so `atom63 search` and `atom63 docs` find them.

- [#450](https://github.com/atom63/atom63-design-system/pull/450) [`70f7e8b`](https://github.com/atom63/atom63-design-system/commit/70f7e8bf7959dd779160f7ab492895dfa5ddcc46) Thanks [@atom63](https://github.com/atom63)! - The theming pages moved under Docs (`/docs/theming`, `/docs/personalization`), so the agent index links there. Their brief `/themes/…` addresses redirect permanently.

- [#467](https://github.com/atom63/atom63-design-system/pull/467) [`c955ffc`](https://github.com/atom63/atom63-design-system/commit/c955ffcd9fd312407dcaaa3ae7db26e9248c56cf) Thanks [@atom63](https://github.com/atom63)! - Template descriptions in the agent index mark component, prop and package names as `inline code`, so `atom63 template` and the docs gallery show them as code.

## 0.1.0-beta.11

### Patch Changes

- [#447](https://github.com/atom63/atom63-design-system/pull/447) [`318a984`](https://github.com/atom63/atom63-design-system/commit/318a984a31d6463178d6a37f5d9d6f89ef1801e8) Thanks [@atom63](https://github.com/atom63)! - The docs site moved to shorter addresses (`/components/button`, `/docs/installation`), so the agent index and the AGENTS.md block now link there. The old addresses redirect permanently.

- [#456](https://github.com/atom63/atom63-design-system/pull/456) [`256ddfa`](https://github.com/atom63/atom63-design-system/commit/256ddfa4bfa41dcc8bd6028dbd6d9c719f00046a) Thanks [@atom63](https://github.com/atom63)! - Add the `two-way-transitions` rule to `atom63 rules`: when one view hands over to another, every element that leaves gets an exit and every element that arrives gets an entry, in both directions, with the exit and entry overlapping and an instant swap under reduced motion.

## 0.1.0-beta.10

### Patch Changes

- [#410](https://github.com/atom63/atom63-design-system/pull/410) [`f9d873a`](https://github.com/atom63/atom63-design-system/commit/f9d873a30aca96246d75d1bd7fd8eec9a578fe55) Thanks [@atom63](https://github.com/atom63)! - `atom63 token` says whether a token is public (with its shadcn role and whether it is read-only) or internal, and token search results mark public tokens. Rule 4 of `atom63 rules` now says to read and set only public tokens outside the design-system components, checked by the new `internal-token` craft rule.

- [#413](https://github.com/atom63/atom63-design-system/pull/413) [`df1bcf2`](https://github.com/atom63/atom63-design-system/commit/df1bcf2eedde4d3cd96f2040c44d70c5123baacf) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox` treats a `render` item as a page to read. Its chrome stays up instead of idling away, since pointer moves over an iframe never reach the lightbox and nothing could bring the chrome back ([#399](https://github.com/ATOM63/atom63-design-system/issues/399)). It shows no zoom pair and takes no pinch, double-tap, wheel or key zoom; the new `MediaLightboxItem.zoomable` turns zoom back on ([#396](https://github.com/ATOM63/atom63-design-system/issues/396)). Its slide is padded clear of the chrome, so content sized `100cqw` by `100cqh` fills the clear area, and the dialog publishes the chrome's extent as `--a63-media-lightbox-inset-top` and `--a63-media-lightbox-inset-bottom`, safe areas included. The custom box is no longer held to the photo's 92vw cap, which clipped slide-sized content. Overlay Buttons in the `actions` row take the same dark glass as the toolbar, so they hold contrast above `sm` and over light content, and the counter is no longer dimmed below AA on the themed page ([#398](https://github.com/ATOM63/atom63-design-system/issues/398)).

- [#415](https://github.com/atom63/atom63-design-system/pull/415) [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16) Thanks [@atom63](https://github.com/atom63)! - The status text tokens `--a63-text-warning`, `--a63-text-success` and `--a63-text-info` join the public tier, next to `--a63-text-danger`. They are the only status colours that keep AA 4.5:1 for text, so products need them; `atom63 token` now reports them as public and stable, and `check:craft` no longer flags them as internal. The public tier now has 62 tokens, with a ceiling of 64.

- [#405](https://github.com/atom63/atom63-design-system/pull/405) [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5) Thanks [@atom63](https://github.com/atom63)! - Add text-safe status roles: `--a63-text-info`, `--a63-text-success` and `--a63-text-warning` (with the existing `--a63-text-danger`), exposed to Tailwind as `text-info-text`, `text-success-text`, `text-warning-text` and `text-destructive-text` and to the shadcn compat sheet as `--info-text` and so on. They keep WCAG AA 4.5:1 on the page, the panel and the muted fill in every theme and mode. The status accents (`--a63-status-*`, `text-warning`) stay for dots, bars, borders and icons: the warning accent is about 3.5:1 on the light page, too low for body text. Fixes [#400](https://github.com/ATOM63/atom63-design-system/issues/400).

## 0.1.0-beta.9

### Patch Changes

- [#378](https://github.com/atom63/atom63-design-system/pull/378) [`a43c257`](https://github.com/atom63/atom63-design-system/commit/a43c257d9e4141d70c9b4de4adad1d472c3a52d6) Thanks [@atom63](https://github.com/atom63)! - Darken the light-mode `--a63-category-pink-subtle-foreground` and
  `--a63-category-rose-subtle-foreground` from the 700 to the 800 step, so tinted pink and rose chips
  and icon tiles (`bg-category-pink-subtle text-category-pink-subtle-foreground`) hold 4.5:1 on their
  own wash in every theme; they measured 4.42:1 and 4.41:1 in Aqua. A new contrast test checks every
  status and category `-subtle-foreground` on its wash over the page and the panel.

- [#388](https://github.com/atom63/atom63-design-system/pull/388) [`14f2481`](https://github.com/atom63/atom63-design-system/commit/14f248101418ff39e72731be3f4f82cfebbdd761) Thanks [@atom63](https://github.com/atom63)! - `ScrollableList` no longer fades the bottom of small Buttons and Toggles. The list scrolls sideways only, so it now fades only its inline edges, and it pads the row by the amount a 32px control's 44px hit area sticks out (taking it back with a negative margin, so the row keeps its height), which keeps those hit areas tappable instead of clipped. `ScrollArea`'s `scrollFade` also accepts `"horizontal"`, `"vertical"` or `"both"` to fade only the edges of the axis that scrolls; `true` still fades all four edges. Fixes [#386](https://github.com/ATOM63/atom63-design-system/issues/386).

- [#380](https://github.com/atom63/atom63-design-system/pull/380) [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988) Thanks [@atom63](https://github.com/atom63)! - Add two public token slots for things consumers used to reach into internals for ([#366](https://github.com/ATOM63/atom63-design-system/issues/366), [#367](https://github.com/ATOM63/atom63-design-system/issues/367)).
  
  - `DrawerContent` takes a `gutter` prop: how far a top or bottom drawer stops short of the opposite screen edge, as a CSS length. It sets the new public `--a63-drawer-gutter` variable on that drawer's viewport; a theme or `:root` can set the same variable for every drawer. The default stays 6rem, and the resolved value stays readable as `--a63-drawer-viewport-gutter`, so existing overrides keep working.
  - `--a63-control-radius` is now documented as the public slot for the corner radius of controls in a scope. A container can set it to round the controls inside it (Button, Input, Textarea, Select, Badge, Tabs, menu triggers). Toggle, ToggleGroup and SegmentedControl keep their own slots. The radius foundation page has a new section on it.

## 0.1.0-beta.8

### Patch Changes

- [#365](https://github.com/atom63/atom63-design-system/pull/365) [`cb0cb00`](https://github.com/atom63/atom63-design-system/commit/cb0cb0030aaf3e677fee935b49d448d59ec0f637) Thanks [@atom63](https://github.com/atom63)! - The agent index now includes the decision records, the roadmap and the token optimization plan published on the docs site, the new home page positioning, and the DestinationLink usage note.

## 0.1.0-beta.7

### Patch Changes

- [#356](https://github.com/atom63/atom63-design-system/pull/356) [`06093d4`](https://github.com/atom63/atom63-design-system/commit/06093d44b3e1525c699e8806e8761fcd70daa408) Thanks [@atom63](https://github.com/atom63)! - `SectionHeader` wraps an unbroken title or description (a URL, a long compound) instead of overflowing a phone. `Container`'s grid rails set logical inline border widths. `Page` documents that inline padding belongs on a `Container`, not on Page's `className`, which would replace the safe-area inset. The data table section marks the selected row `aria-current` and wraps long values in the phone rows; the filter bar's select grows with a long option up to 20rem; the list page shows the invoice amount from 768px and in the phone row; the sign-in page keeps Page's inline safe-area inset.

- [#348](https://github.com/atom63/atom63-design-system/pull/348) [`d9114fe`](https://github.com/atom63/atom63-design-system/commit/d9114fed7fdbdc72762b74d1db8c8981f00fc46f) Thanks [@atom63](https://github.com/atom63)! - `Page` adds the bottom safe-area inset to its bottom padding and takes the wider side inset inline, unless `noPadding` is set. `Container` takes a `gap` prop on the spacing scale (default `8`). `Section` passes other attributes and the ref to its `<section>`, so it can be named with `aria-labelledby`, and spaces children with a flex gap. `SectionHeader` accepts inline content for `title` and `description`, takes a `titleId`, aligns with logical `start`/`center`/`end` (`left` and `right` stay as deprecated aliases), and keeps normal tracking for Chinese, Japanese and Korean in the `label` variant. `atom63 api` prints the props of the layout primitives, `atom63 component page` points at it, and `atom63 build` lists the command for each foundation primitive.

- [#353](https://github.com/atom63/atom63-design-system/pull/353) [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a) Thanks [@atom63](https://github.com/atom63)! - Data and feedback components get their missing states. Pagination draws a disabled Previous or Next faded, mirrors its chevrons under `dir="rtl"`, takes `children` to replace the Previous, Next and More pages text, and its contract `linkSizes` narrows to `xs`, `sm`, `md`, `icon-xs`, `icon-sm` and `icon`. Table rows take `selected`, cells and heads take `wrap`, head and cell padding follow the density scale, and an overflowing table scroller becomes a named, focusable region. Chart gains `layout` (`grouped` or `stacked`, in the contract; `stacked` is deprecated), an empty message (`labels.empty`), tap-to-read on touch, real values below zero in the tooltip and table with a console warning, index keys, a short plot name (`labels.plot`), and whole-number ticks when every value is zero. ItemGroup is a list and its Items are list items (a link or button row is wrapped in one); interactive rows floor at `--a63-row-min-size`, have a disabled look, clamp their title and description, keep long strings inside the row, and mark selection in forced colors. Interactive Cards draw a focus-visible ring and lift, gate the hover lift and media zoom to fine pointers, read type-scale font sizes, and the cursor label uses on-media tokens. FeedbackState forwards native attributes and `ref`, takes `labels.noResults`, mounts a fresh alert for an error, wraps long titles, and its contract states are its kinds (the `idle` alias is gone). EmptyErrorDetail takes `labels` and mirrors in RTL. Skeleton keeps an edge in forced colors and sweeps toward the inline end. ChatComposer adds `submitOnEnter` (off on touchscreens) and `enterKeyHint`. The user ChatMessage bubble keeps an edge in forced colors. The shadcn bridge defines `--a63-row-min-size` and `--a63-action-disabled-opacity`.

- [#351](https://github.com/atom63/atom63-design-system/pull/351) [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023) Thanks [@atom63](https://github.com/atom63)! - Form controls:
  
  - `Field` takes `invalid` and `disabled` props, and a rendered `FieldError` now sets `data-invalid` on the field, so the label tints without `data-invalid="true"`. Input and Textarea draw their danger edge when their field is `aria-invalid`.
  - `FormControl` no longer overwrites the wrapped control's `data-slot` (it adds `data-form-control`) and sets `aria-invalid` only on error; `form-control` leaves the Form contract's slots. `FormMessage` is `role="alert"` only while it shows an error, without `aria-live`.
  - `Textarea` takes `maxRows` (default 12); past it, the field scrolls instead of growing.
  - On a coarse pointer, Input and the Select trigger take a 44px tap through a hit strip, and Select options grow to the 44px row height.
  - Select options wrap instead of truncating, and the popup grows up to 20rem.
  - `SelectTrigger` opens the list on Home and End, at the first or last option; in `SelectPopup`, Tab and Alt + Up Arrow select the focused option. The four gaps leave the Select contract's `knownGaps`.
  - The CLI answers for Field, Form, Select and Textarea are written guides.

- [#352](https://github.com/atom63/atom63-design-system/pull/352) [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f) Thanks [@atom63](https://github.com/atom63)! - Menu rows (DropdownMenu, ContextMenu, Menubar, Select and Autocomplete) are at least 44px tall on touch, cap the popup at the available width and wrap long labels, and the submenu chevron mirrors in right-to-left. `DropdownMenuContent` and `DropdownMenuSubContent` honour `portalProps.container`. `PopoverAnchor` now positions the popup, `PopoverContent` takes `anchor`, `alignOffset` and `collisionPadding`, `PopoverPortal` falls back to `PortalContainerProvider`, and the popup scrolls and wraps long strings. The Dialog close button has a 44px touch target and a pressed state, and the Sheet header leaves room for its close button. Toaster stamps the `toast`, `toast-icon` and `toast-message` slots, takes its direction from the portal region, adds the safe-area insets to its offsets, draws an outline focus ring, gives its close and action buttons the touch floor, and mounts after hydration. The dropdown-menu and toaster contracts document `inset` and the tone functions.

- [#358](https://github.com/atom63/atom63-design-system/pull/358) [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2) Thanks [@atom63](https://github.com/atom63)! - Table, Pagination, Card and Chart reach readiness. The Table and Pagination scrollers pad their edges and take the padding back with a negative margin, so the 44px touch targets and focus rings of controls at the edge are no longer clipped. TableHead and TableCell take `align="end"`, which ends the column in tabular figures (the contract adds `aligns`); a selected row keeps the system selection colours in forced colors; an overflowing table without a caption or label stays focusable but no longer gets the English region name "Table". Previous and Next given `children` are named by them instead of an English `aria-label`, and their labels are visually hidden, not removed, on narrow screens. `CardMediaOverlayIconButton` is now a round overlay `Button` (it was a `span`), so it has a name, keyboard access and a touch target; `CardMediaOverlayTopEnd` is added and `CardMediaOverlayTopRight` is deprecated; interactive and overlay cards have a pressed state (`:active` or `data-pressed`). Chart removes the deprecated `stacked` boolean (use `layout="stacked"`), cuts long category labels with an ellipsis, and its contract lists the `chart-empty` slot and the `empty` state.

## 0.1.0-beta.6

### Patch Changes

- [#345](https://github.com/atom63/atom63-design-system/pull/345) [`a4ff444`](https://github.com/atom63/atom63-design-system/commit/a4ff444ae401d612979f81e145e274d11882097e) Thanks [@atom63](https://github.com/atom63)! - The app-shell block takes an optional `user` (name, an email or role line, an avatar image and account menu items) and shows it at the foot of the sidebar in an "Account" landmark; in the icon rail only the avatar shows, and the name stays the accessible name. The page templates and the app starter pass a sample user. The Sidebar's icon rail keeps an Avatar in a menu button visible instead of hiding it with the label text.

- [#340](https://github.com/atom63/atom63-design-system/pull/340) [`84c3d08`](https://github.com/atom63/atom63-design-system/commit/84c3d085c8d2449e14d88628d4beaab21e087dc2) Thanks [@atom63](https://github.com/atom63)! - `CommandDialogPopup` sets `aria-modal="true"`, as `DialogPopup` does; `CommandDialog modal={false}` leaves it off. `CommandInput` gets a default accessible name, "Search commands", which the new `label` prop replaces; passing `aria-label` or `aria-labelledby` skips it.

## 0.1.0-beta.5

### Patch Changes

- [#336](https://github.com/atom63/atom63-design-system/pull/336) [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de) Thanks [@atom63](https://github.com/atom63)! - `--a63-chart-2` to `--a63-chart-5` now turn the hue of `--a63-chart-1` (the brand) by fixed steps at a set lightness and chroma, instead of fixed teal, amber, violet and rose, so no series lands on the brand on any brand, the violet brand and wallpaper brands included. Every series reaches 3:1 against the page and the panel in every theme and mode, and in dark mode `--a63-chart-1` is the brand's 400 step. `@atom63/styles/compat/a63-from-shadcn` maps the chart tokens from shadcn's `--chart-1..5`. The content-colour rule now points chart series at the chart tokens and the Chart component.

- [#333](https://github.com/atom63/atom63-design-system/pull/333) [`c34905e`](https://github.com/atom63/atom63-design-system/commit/c34905ecea5f1a3c288a887db369cd8c150cc229) Thanks [@atom63](https://github.com/atom63)! - `atom63 build` answers a reading idea (an article, a blog post, a docs page) with the new `reading-page` template and a "Reading page" section that shows Page, Container, Section and ReaderLayout, and no longer offers app-shell pages or blocks for it. The templates it hands out keep one `variant="primary"` Button per file and give every `variant="ghost"` Button `tone="muted"`.

- [#331](https://github.com/atom63/atom63-design-system/pull/331) [`986777c`](https://github.com/atom63/atom63-design-system/commit/986777cf20470248992e09e56ad89a3aa40fc149) Thanks [@atom63](https://github.com/atom63)! - `SheetPopup` and a modal `DrawerContent` set `aria-modal="true"`, as `DialogPopup` does; `Sheet modal={false}` and `Drawer modal={false}` leave it off. `CommandDialogPopup` gets a default accessible name from a visually hidden title, "Command palette", which the new `title` prop replaces; passing `aria-label` or `aria-labelledby` skips it. `CommandDialogPopupProps` is exported.

## 0.1.0-beta.4

### Patch Changes

- [#314](https://github.com/atom63/atom63-design-system/pull/314) [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd) Thanks [@atom63](https://github.com/atom63)! - SegmentedControl is a radio group instead of a tab list: the root has `role="radiogroup"` and takes `aria-label` or `aria-labelledby`, each segment is a `radio`, Tab enters at the selected segment and the arrow keys move and select. The selected segment carries `data-checked` (it was `data-active`), and the indicator is placed by `--segment-indicator-*` (it was Base UI's `--active-tab-*`). `SegmentedControlProps` now extends Base UI's RadioGroup props instead of the Tabs root props. The look is unchanged. Use Tabs when the choices switch content panels.
  
  Rating draws on stars filled in `--a63-status-warning` and off stars as outlines in `--a63-border-input`, so the two differ by shape as well as colour and both reach 3:1 against the page and the panel in every theme and mode.

- [#310](https://github.com/atom63/atom63-design-system/pull/310) [`4b4c105`](https://github.com/atom63/atom63-design-system/commit/4b4c105e0b96f8040da19b067e6222142845be7d) Thanks [@atom63](https://github.com/atom63)! - Button's contract slots are now the `data-slot` values the React Button renders: `button`, `button-label`, `button-spinner` and `button-indicator` (they were `root`, `label`, `icon`, `spinner` and `indicator`; no `icon` slot is rendered). Search Field's input slot is `input` (it was `search-field-input`). `buttonSlots`, `searchFieldSlots` and their `ButtonSlot` and `SearchFieldSlot` types change with them, and `atom63 component button` lists the new names. Rendered `data-slot` values are unchanged.

## 0.1.0-beta.3

### Patch Changes

- [#307](https://github.com/atom63/atom63-design-system/pull/307) [`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32) Thanks [@atom63](https://github.com/atom63)! - Contracts now use one name per concept. The middle size is `md` on Alert Dialog, Autocomplete, Avatar, Button Group, Dialog, Item, Table and Tabs (it was `default`), so `size="md"` type-checks on every sized component. Alert Dialog's danger variant is `error` (it was `destructive`), as on Alert and the toast. State lists use `rest`, `focus-visible`, `hover` and `current` (Badge `resting`, Breadcrumb, Item, Toggle and Toggle Group `focus`, Feedback State, Resizable, Scroll Area and Scrollable List `idle`, Form and Frame `default`, Input OTP, Navigation Menu and Sidebar Nav Tree `active`, Scroll Area `hovering`, and Accordion and Button `focusVisible`).
  
  Props keep working: each component still accepts the old size or variant and draws it as the new one (`size="default"` renders `data-size="md"`, `variant="destructive"` renders `data-variant="error"`). The state lists are not props, but their union types (such as `ButtonState`) drop the old names. A recipe override that targets `[data-size='default']` or the Alert Dialog popup's `[data-variant='destructive']` must move to the new value. `@atom63/ui-foundation` exports each old name in a `<component><List>Aliases` map and a `@deprecated` `<Type>Alias` type (for example `tabsSizeAliases` and `TabsSizeAlias`); the React props accept `TabsSize | TabsSizeAlias`. The aliases go in the next breaking release. Button's and Badge's `intent.stateAliases` entries moved to these maps.
  
  Every cross-renderer component with web axes now has an `intent` block that maps each axis to its SwiftUI enum, or says that iOS has no such axis. The CLI and the docs list the deprecated aliases with the contract.
  
  `reactRendererConformance` is now read from the cross-renderer contracts instead of a copied table, which takes about 2.7 kB gzip off `@atom63/ui-react`. Its type is `readonly ReactRendererConformanceEvidence[]`, and `ReactVerifiedContractId` is `CrossRendererContractId`. The values are unchanged.

- [#311](https://github.com/atom63/atom63-design-system/pull/311) [`9e15e4b`](https://github.com/atom63/atom63-design-system/commit/9e15e4b58b523051fd0d29bf1cffaece93135015) Thanks [@atom63](https://github.com/atom63)! - Every rule in `atom63 rules` and the AGENTS.md block now says how it is enforced or why it is not. A rule carries `check` (the `check:craft` rules), `checkedBy` (another check, as a sentence) or `unchecked` (why no check can enforce it), and the block prints that sentence after the rule's reason. The tokens rule now also asks for text tokens on text and fill tokens on backgrounds, which `check:craft` enforces as `token-role`. `ruleEnforcementErrors()` from `@atom63/cli/agents-md` lists rules that say neither, and `check:agents-md` fails on any.

- [#312](https://github.com/atom63/atom63-design-system/pull/312) [`336a05c`](https://github.com/atom63/atom63-design-system/commit/336a05c908f7ba943cc9cff76a62c9c9c48a1e2c) Thanks [@atom63](https://github.com/atom63)! - Vertical Tabs in the default variant: the track now grows with its stacked tabs and the raised indicator slides vertically to the selected tab.
  
  TextTicker with `autoPlay` now pauses while its text is hovered or the ticker holds focus, and renders a pause toggle (WCAG 2.2.2). The new `paused` prop hands pausing to the caller and removes the toggle; `pauseLabel` names it. Under reduced motion the ticker stays still and shows no toggle. A caller's `ref` on a marquee TextTicker now reaches the root without breaking overflow measurement; the text sits in a new `.a63-TextTicker-viewport` element that carries the clip and edge fade.

## 0.1.0-beta.2

### Minor Changes

- [#290](https://github.com/atom63/atom63-design-system/pull/290) [`400584a`](https://github.com/atom63/atom63-design-system/commit/400584aa0ef19e1c0673813f95dbe23914d1bed1) Thanks [@atom63](https://github.com/atom63)! - Index the public API. `atom63 api <name>` (and the `api` MCP tool) answers a SwiftUI type of `Atom63UI` with its declaration, doc comment and members, a JavaScript export with its import line and docs page, or a whole entry point such as `@atom63/ui-react/media` or `@atom63/mdx/blocks` with everything it exports. `search` finds these names too (`--kind api`), and `atom63 docs ios` reads the `Atom63UI` README. Docs pages in the index keep the code inside fenced blocks, including import, export and JSX lines, and new pages cover `@atom63/ui-react/media`, `@atom63/ui-react/media/lightbox`, `@atom63/ui-react/preview` and `@atom63/mdx`.

### Patch Changes

- [#295](https://github.com/atom63/atom63-design-system/pull/295) [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754) Thanks [@atom63](https://github.com/atom63)! - Search gives a component that a query's synonyms name a larger boost, so a story example whose name matches the query (autocomplete/Loading) no longer outranks the skeleton component for "loading".

- [#298](https://github.com/atom63/atom63-design-system/pull/298) [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582) Thanks [@atom63](https://github.com/atom63)! - Add the Progressive Blur contract (`progressiveBlurContract`, `progressiveBlurPositions`, `ProgressiveBlurPosition`), marked preview; `ProgressiveBlur` takes its defaults and position type from it. Map the iOS axes of Alert, Avatar, Button shape, Card, Carousel dots, Input, Item group surface, Message, Progress, Toaster and Toggle Group onto the contract intent; the contract check fails when a mapped Swift enum drifts. The catalog and the agent index now fail on a component without a contract maturity instead of calling it stable.

- [#288](https://github.com/atom63/atom63-design-system/pull/288) [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071) Thanks [@atom63](https://github.com/atom63)! - Add the danger status role: `--a63-status-danger` (step 600 in light mode, 500 in dark mode) with `-foreground`, `-subtle` and `-subtle-foreground`, for error icons, borders and tints. `--a63-action-danger` stays the danger button fill. The contrast test now checks `--a63-status-danger` (3:1) and `--a63-text-danger` (4.5:1) in every theme and mode, and `compat/a63-from-shadcn.css` maps both from `--destructive`.
  
  Alert's error tone draws its icon, border and fill from `--a63-status-danger` and its action label in `--a63-text-danger`, and its action sits at the inline end, so it no longer covers the title in right-to-left layouts. In `@atom63/mdx`, KeyIdea's eyebrow and the active PageTableOfContents link use `--a63-text-accent`; Compare's negative item, StatCard's down trend, the MermaidDiagram and live-preview error text use `--a63-text-danger`; the error Callout and Compare's negative marker use `--a63-status-danger`. The CLI agent index lists the new tokens.

- [#306](https://github.com/atom63/atom63-design-system/pull/306) [`bdcee47`](https://github.com/atom63/atom63-design-system/commit/bdcee4751d28defbc59ef3f5aefad0aad4bfc89a) Thanks [@atom63](https://github.com/atom63)! - Document every `@atom63/mdx` block. A new docs page, "MDX blocks" (`atom63 docs pattern-mdx-blocks`), gives each of the 30 blocks what it is for, a working example and its props, read from the block's TypeScript types with defaults and doc comments. `atom63 api <Block>` now prints that section, so `atom63 api KeyIdea` answers with the purpose, an example and the props, not only the import line. The `@atom63/mdx` README points to the page.

- [#305](https://github.com/atom63/atom63-design-system/pull/305) [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba) Thanks [@atom63](https://github.com/atom63)! - `atom63 copy` and `atom63 template` now include the modules a template imports from outside its own folder, so `atom63 copy dashboard-page` also writes `pages/list-page/list-page-data.ts` and the copied page compiles.

- [#296](https://github.com/atom63/atom63-design-system/pull/296) [`fb39cb0`](https://github.com/atom63/atom63-design-system/commit/fb39cb0889932bd232045b4b7cb9df2ed8676974) Thanks [@atom63](https://github.com/atom63)! - The app-shell block and the chat-page template give every safe-area inset an owner, as AppView does: the top bar takes the top inset, and the page wrapper (app shell) or page column (chat page) takes the bottom inset and clears the inline ones. Copied templates no longer run under the notch or the home indicator when the page uses `viewport-fit=cover`.

## 0.1.0-beta.1

### Patch Changes

- [#265](https://github.com/atom63/atom63-design-system/pull/265) [`83517be`](https://github.com/atom63/atom63-design-system/commit/83517be7b43253b10a58390b7f004464781b5c8c) Thanks [@atom63](https://github.com/atom63)! - Allow MCP hosts to expose a filtered set of Atom63 read-only tools.

- [#273](https://github.com/atom63/atom63-design-system/pull/273) [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d) Thanks [@atom63](https://github.com/atom63)! - Messaging, messenger, direct message, story and related words point the build kit and search at Message and the Avatar story ring, and a component a topic names for an idea leads the kit, so the templates' own components cannot crowd it out.

- [#272](https://github.com/atom63/atom63-design-system/pull/272) [`51b5290`](https://github.com/atom63/atom63-design-system/commit/51b52902f0091b63e0018ebaa6a6bca909e56636) Thanks [@atom63](https://github.com/atom63)! - The rules add `content-colors`: draw content that carries its own colours (illustrations, game pieces, map and chart series) with the `--a63-category-{hue}` palette, and mix shades from tokens with `color-mix()`.
