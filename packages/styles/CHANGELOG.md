# @atom63/styles

## 0.1.0-beta.66

### Patch Changes

- [#1168](https://github.com/atom63/atom63-design-system/pull/1168) [`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89) Thanks [@atom63](https://github.com/atom63)! - `Badge variant="overlay"`: a badge over a photo or video, such as a duration on a cover. It is dark with white text in light and dark mode, where the default badge turns light on a dark page. `glass` follows the mode, and its description no longer offers it for pictures.

## 0.1.0-beta.65

### Minor Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **`MediaTile variant="plain"`** is the picture with its caption under it, with no fill and no padding, for a page of pictures. The hover shade and the pressed edge sit on the picture. A tile with its caption hidden keeps the height of its picture beside a taller tile.
  - **`Toaster variant="inverse"`** draws its action and cancel as words in the pill's own text, with no fill at rest, after the message and its status icon. Its description, cancel and close button take the pill's colours in place of Sonner's, so the description is readable and the × stays in view under the pointer.
  - **Hover plate.** On a touchscreen the plate shows while the finger is down and no longer stays on the row that was tapped last. The hover of `Button`, `ConnectedPanel`, `MediaTile` and the rows of `Sidebar` and `SidebarNavTree` needs a pointer that hovers too. `hover-plate` on an app's own row takes the fill of an accordion row (`--a63-surface-control-hover`), which is stronger than before. A `SidebarNavTree` row with a toggle keeps its plate for keyboard focus only, not after a click.

### Patch Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **No hover colour stays after a tap.** On a touchscreen a tap leaves `:hover` on what it touched, so a tapped control kept its hover colour until the next tap. The hover of every component now needs a pointer that can hover, as `Button` and the hover plate already did: `ButtonGroup`, `Calendar`, `Carousel`, `ChatSources`, `ChatSteps`, `ConnectedPanel`, `DestinationLink`, `Input`, `MediaLightbox`, `ScrollArea`, `Sidebar`, `SidebarNavTree`, `Switch`, `TabBar`, `Table`, `Textarea`, `Toast`, `Toggle`, `ToggleGroup`, MDX prose links and tables, and the Windows caption and taskbar buttons. `TextTicker` and `Marquee` still answer a tap, which is how a finger runs or pauses them. `Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle` and `ToggleGroup` show that colour while the finger is down. With a mouse nothing changes.

- [#1166](https://github.com/atom63/atom63-design-system/pull/1166) [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28) Thanks [@atom63](https://github.com/atom63)! - `Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
  shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
  it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
  variant keeps its visible close button.
  
  `atom63 optical`: the `label` rule also measures the words before an icon.

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.

## 0.1.0-beta.64

### Minor Changes

- [#1146](https://github.com/atom63/atom63-design-system/pull/1146) [`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569) Thanks [@atom63](https://github.com/atom63)! - - **Hover plate.** What rests with no fill (a ghost `Button`, a linked or pressable `Item`, a sidebar row, an accordion trigger, the back link of `PageTitle`) draws its hover on one shared plate behind its content, which fades in and grows from just under its size. In a joined `ItemGroup` the plate keeps clear of the card's edge. An accordion trigger takes the plate in place of its underline. Themes drawn after a system keep the hover still, and reduced motion only fades. `hover-plate` gives an app's own row the same plate. The fill is now on `::after`: an app that overrides one with `hover:bg-*` writes `hover:after:bg-*`.
  - **`AccordionActions`** holds the controls of an accordion row, beside its trigger and outside the heading, so a button in the row does not open it.
  - **`MediaFrame`** holds one picture or video at its own ratio, as large as its width and a `maxHeight` allow, and has its size before the file has loaded.
  - **`Empty variant="plain"`** draws no frame, for a page or a panel that holds nothing else.
  - **`Toaster variant="inverse"`** stays between both screen edges on a phone and hugs its message there too.

## 0.1.0-beta.63

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).

## 0.1.0-beta.62

### Patch Changes

- [#1132](https://github.com/atom63/atom63-design-system/pull/1132) [`c2a9113`](https://github.com/atom63/atom63-design-system/commit/c2a9113b01e92f33444356b91f05e056182ffaf9) Thanks [@atom63](https://github.com/atom63)! - A browser matches the theme rules many times faster, also in an app that does not use `atom63Styles()` from `@atom63/styles/vite`. Each rule for the scopes inside a theme now names its class or attribute instead of ending in an `:is()` list, which browsers try on every element of the page. In WebKit, styling a phone page of 364 elements in one theme takes 9 ms instead of 246 ms. Every token keeps its value.

- [#1134](https://github.com/atom63/atom63-design-system/pull/1134) [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-surface-document`: the ground of what a window shows, such as a list of files or an open document. It is the page in every theme but Windows, where a window is a grey ground and the files sit on white (`[#191919](https://github.com/ATOM63/atom63-design-system/issues/191919)` in dark mode).
  
  The Windows theme's default blue is the one Windows 11 draws: `#0067c0` in light mode and `#4cc2ff` in dark mode, measured on 25H2. Another brand still replaces it.

## 0.1.0-beta.61

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

## 0.1.0-beta.60

### Patch Changes

- [#1122](https://github.com/atom63/atom63-design-system/pull/1122) [`622593d`](https://github.com/atom63/atom63-design-system/commit/622593dba99a49188d9f03048efbce75b2959f01) Thanks [@atom63](https://github.com/atom63)! - On a phone, a window's toolbar keeps the page's 16px margin at both ends: a plate starts on it, and where
  the theme draws no plates the icon does, so the tools line up with the text under them. Tools without
  plates sit evenly apart there, and the Windows theme's title takes the size of the other themes' titles.
  
  The plates of the macOS theme stand 12px apart there and 12px above the line under the bar (were 8 and 4), so each
  group of tools reads as one.
  
  The colour sliders of the appearance panel keep their thumb and band inside their column at both ends, and on a touch
  screen the band sits as near its name as any other control.

- [#1116](https://github.com/atom63/atom63-design-system/pull/1116) [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a) Thanks [@atom63](https://github.com/atom63)! - - `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
  - `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
  - `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
  - `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.

## 0.1.0-beta.59

### Minor Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

### Patch Changes

- [#1106](https://github.com/atom63/atom63-design-system/pull/1106) [`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9) Thanks [@atom63](https://github.com/atom63)! - The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
  
  New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.

## 0.1.0-beta.58

### Minor Changes

- [#1102](https://github.com/atom63/atom63-design-system/pull/1102) [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f) Thanks [@atom63](https://github.com/atom63)! - The browser's own scrollbar no longer shows a grey track.
  
  - `@atom63/styles`: a box that scrolls without `ScrollArea` draws the same bar as `ScrollArea`: its thumb, no track, and the theme's own bar in Retro and Aqua. Before, every such bar had a grey track. Where scrollbars take room (Windows, a Mac with a mouse), Chrome, Edge and Safari draw no arrows either.
  - `@atom63/ui-react`: `UIProvider`, `Atom63Theme` and the provider from `createThemeProvider` stamp `data-a63-scrollbars` (`classic` or `overlay`) on `<html>`, which the stylesheet reads. An app with none of them gets the thumb without a track, but keeps the arrows on Windows. A wide `Table` scrolls with the same bar.
  - `@atom63/eslint-plugin`: new `native-scroll` rule, an error in `recommended`, also in `atom63-craft-css`. It flags `overflow-auto`, `overflow-scroll` and `overflow: auto` where the bar is not hidden (`scrollbar-none`, `scrollbar-width: none`) or drawn by `scrollbar-reveal`. Use `ScrollArea`.
  - `@atom63/cli`: new agent rule `scroll-area`.
  - `@atom63/create`: the starters pass the new rule.

### Patch Changes

- [#1104](https://github.com/atom63/atom63-design-system/pull/1104) [`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10) Thanks [@atom63](https://github.com/atom63)! - Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.

- [#1099](https://github.com/atom63/atom63-design-system/pull/1099) [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45) Thanks [@atom63](https://github.com/atom63)! - `Card variant="glass"` takes the command palette's corner, so a panel that opens where Spotlight does matches it. On macOS the line over the palette's results is drawn inside the results, so a parent that clips them while they open no longer cuts it off.

- [#1103](https://github.com/atom63/atom63-design-system/pull/1103) [`71b0a60`](https://github.com/atom63/atom63-design-system/commit/71b0a60fe0ba76cab93ea3743930c1dc1977b577) Thanks [@atom63](https://github.com/atom63)! - Phone sizes are what they say. `1rem` stays 16px when `<html>` carries `data-a63-form-factor="phone"`, so a menu row is 44px instead of 46.75px. Menu rows on a phone have 12px beside their text instead of 6px. In a macOS window's toolbar on a phone, the capsule is 44px tall and a tool that is on sits 4px inside it with a corner that follows the capsule's. The bar's two ends have the same inset on a phone, and a menu's divider starts with the text of its rows.

- [#1101](https://github.com/atom63/atom63-design-system/pull/1101) [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` gains `shape="line"`, a placeholder as tall as the line of type it stands in, so the words that replace it move nothing; `tone="ink"`, drawn from the text colour of a coloured face; and `animated={false}`, a still placeholder for a board of many. Its guidance now says what to merge, what to leave out and how wide to draw text of unknown length. An `ItemTitle` that holds a `line` takes the whole row, so the line's width can be a share of it.

## 0.1.0-beta.57

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.

## 0.1.0-beta.56

### Minor Changes

- [#1094](https://github.com/atom63/atom63-design-system/pull/1094) [`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme, a filled `Input`, `SearchField` or `Textarea` on a sidebar is clear glass with light along its edge, as on a Mac. It was a grey well, darker than the selected row. A `SearchField` in that theme is a capsule. A theme can now draw a filled field its own way with `--a63-field-filled-background`, `--a63-field-filled-shadow` and `--a63-field-filled-border-width`, and round a search field with `--a63-field-search-radius`.

## 0.1.0-beta.55

### Patch Changes

- [#1087](https://github.com/atom63/atom63-design-system/pull/1087) [`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1) Thanks [@atom63](https://github.com/atom63)! - `WindowTitleBar` takes a `sidebarTool`: the button that opens and closes a `WindowSidebar`. Over a sidebar that runs behind the bar, as on macOS, it sits at the sidebar's end; with the sidebar closed, or under the bar as on Windows, it is the first of the tools. It stays one element, so it keeps the keyboard focus.
  
  Under a toolbar the first section of a full-height sidebar starts right below the bar, and the macOS theme's sidebar is as grey as a Mac's. Its success and warning marks go a little deeper, so they keep 3:1 there.

## 0.1.0-beta.54

### Patch Changes

- [#1079](https://github.com/atom63/atom63-design-system/pull/1079) [`3e0570e`](https://github.com/atom63/atom63-design-system/commit/3e0570ef34a206c886edba058609872db56cc28d) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme an icon button is square at every size and density, and a group with one tool in a window's toolbar sits on a circle instead of an upright oval. The tools at the ends of a group follow its round ends whatever their size. `--a63-window-tools-padding-inline` is gone: the inset follows from `--a63-window-tools-height`.

## 0.1.0-beta.53

### Minor Changes

- [#1075](https://github.com/atom63/atom63-design-system/pull/1075) [`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9) Thanks [@atom63](https://github.com/atom63)! - A fifth theme, `macos`, draws today's Mac: glass menus that let the desktop show through, wide soft window shadows, quiet grey controls 24px tall, the reader's own system face and the system blue as the accent. Aqua stays the early Mac OS X look, and the other themes do not change. The personalization axes win over it as they do elsewhere: another brand replaces the blue, and a phone keeps a phone's sizes. White on the system blue reads 3.4:1 in light mode and 3.1:1 in dark mode, as on a Mac; `prefers-contrast: more` takes a deeper blue and a solid focus ring. The Appearance panel's theme cards sit three in a row.

- [#1076](https://github.com/atom63/atom63-design-system/pull/1076) [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3) Thanks [@atom63](https://github.com/atom63)! - An app's tools can share the window's title bar. `WindowTitleBar variant="toolbar"` draws the taller bar with the title at the start, `leading` holds the tools before it, and each `ToolbarGroup` in it sits on a glass capsule in the `macos` theme. The new `WindowSidebar` runs the height of the window behind the title bar on macOS, with the controls over it, and sits under the title bar on Windows. `ToolbarButton` takes `pressed` for a tool that is on.

### Patch Changes

- [#1071](https://github.com/atom63/atom63-design-system/pull/1071) [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5) Thanks [@atom63](https://github.com/atom63)! - Lists with `useListSelection` select with a dragged box: the drag is on wherever the hook is used, so draw the new `SelectionBox` with the hook's `selectionBox`, last in the list, and give the list `relative`. Page Up and Page Down go to an item on Windows; on macOS they, Home and End scroll and leave the selection. An arrow past the edge scrolls just enough to show the item.

## 0.1.0-beta.52

### Patch Changes

- [#1066](https://github.com/atom63/atom63-design-system/pull/1066) [`56d04f6`](https://github.com/atom63/atom63-design-system/commit/56d04f601f5209376e36a60985913a2237ec1d7d) Thanks [@atom63](https://github.com/atom63)! - `atom63Styles()` from `@atom63/styles/vite` also writes the theme rules so a browser matches them faster. A style change on a window of 1,800 elements takes 14 ms instead of 100 ms in OS63, and its stylesheet is a fifth smaller. The styles themselves are the same.

## 0.1.0-beta.51

### Patch Changes

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - `@atom63/mdx` no longer lists `@base-ui/react` as a dependency; it never imported it. Token descriptions no longer point at a document that left the repository.

- [#1050](https://github.com/atom63/atom63-design-system/pull/1050) [`f375883`](https://github.com/atom63/atom63-design-system/commit/f37588304dede4e40b14bb0855649432eff7c5ea) Thanks [@atom63](https://github.com/atom63)! - `platformConventions` says how each system treats a window: which end its controls sit at, their order, shape and names, where the title sits, and whether the title bar has a menu. `@atom63/ui-react/desktop` draws a `Window` from it.
  
  The macOS window controls sit 24px apart, as the system's own do, instead of 32px. Retro and Terminal set the height of a window's title bar (`--a63-dialog-caption-height`).

## 0.1.0-beta.50

### Minor Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Neutral status marks have public tokens: `--a63-status-neutral` (`bg-status-neutral`) for a quiet or settled dot, step
  or timeline marker, and `--a63-status-neutral-strong` (`bg-status-neutral-strong`) for a done one or the one that leads.
  Both are fills at 3:1 on every surface, in every theme and mode, and at least 2:1 apart from each other.

### Patch Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
  both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
  region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.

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

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Name the OS63 layer a window's title bar and window-scoped dialogs sit on: `--z-layer-window-chrome` (50) in `@atom63/styles/os/layers`, and `OS_Z_LAYERS.windowChrome` in JS. OS shells no longer read the foundation's `--z-layer-header` for it.

- [#1021](https://github.com/atom63/atom63-design-system/pull/1021) [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368) Thanks [@atom63](https://github.com/atom63)! - The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
  Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
  `--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
  `GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.

- [#1022](https://github.com/atom63/atom63-design-system/pull/1022) [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/styles/vite`, an optional Vite plugin that ships only the CSS an app uses: the components its JavaScript names, in the themes it lists (`atom63Styles({ themes: ['modern'] })`, or every theme when it lists none). It needs Vite 8. The starters set it up with every theme. Nothing changes for an app that does not add it.

## 0.1.0-beta.49

### Patch Changes

- [#1009](https://github.com/atom63/atom63-design-system/pull/1009) [`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7) Thanks [@atom63](https://github.com/atom63)! - Components that kept a gap or a text size written as a literal now follow the density and type-scale
  axes: Badge, Card, Command, Item, Alert, Empty, ButtonGroup text, ScrollableList, Carousel, the toast
  button, inset menu items, and the MDX table of contents, frame eyebrow and media placeholder. Sizes at
  the default settings are the same. Mermaid diagrams are set in the page's monospace face, as
  intended, instead of the system font.

- [#1010](https://github.com/atom63/atom63-design-system/pull/1010) [`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6) Thanks [@atom63](https://github.com/atom63)! - Remove a Terminal text glow that never applied, because light and dark each set their own. Nothing looks different.

## 0.1.0-beta.48

### Minor Changes

- [#998](https://github.com/atom63/atom63-design-system/pull/998) [`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b) Thanks [@atom63](https://github.com/atom63)! - Aqua: greys, hairlines and shadows that hold in both modes.
  
  - The muted surface, the subtle border and dark menus and dialogs carry the page's blue instead of a warm grey, and the light page is a shade lighter, so trays, filled cards and separators show against it.
  - In dark mode the hairline of a card, alert, menu or gel button is light, and the bright arc along the top of an outline button or key cap is gone.
  - An elevated Card casts a longer shadow than a resting one.
  - A Frame panel draws a hairline inside its tray (`--a63-frame-panel-shadow`, which only Aqua sets).
  - The elevation tokens follow a mode scope nested inside a theme whose shadows differ by mode.
  
  Steps and the Mermaid diagram mix their greys without a pink cast on a blue surface.
  
  Badge, Toggle and SegmentedControl labels no longer cut the tails of letters such as g and p, in every theme.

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

## 0.1.0-beta.47

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

## 0.1.0-beta.46

### Minor Changes

- [#978](https://github.com/atom63/atom63-design-system/pull/978) [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.

- [#981](https://github.com/atom63/atom63-design-system/pull/981) [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c) Thanks [@atom63](https://github.com/atom63)! - Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.

- [#982](https://github.com/atom63/atom63-design-system/pull/982) [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its form controls in the same early Mac OS X gel as its Buttons and Tabs: Checkbox and Radio beads with a dark mark, a Select with a blue end behind its arrow, a blue Slider bead in a groove, a gel Progress bar that rolls barber-pole stripes while its value is unknown, and blue ScrollArea thumbs. Text fields are nearly square. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-choice-*`, `--a63-select-*`, `--a63-slider-*`, `--a63-progress-*` and `--a63-scrollbar-*`.

- [#984](https://github.com/atom63/atom63-design-system/pull/984) [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its overlays as early Mac OS X did: square, pinstriped menus with a solid brand row that runs edge to edge, groups parted by a gap instead of a line, pinstriped Dialogs and Popovers without the glass sheen, and pale yellow Tooltips. The main Button in a Dialog or AlertDialog footer pulses three times when it opens, and stays still under `prefers-reduced-motion`. Carousel and ScrollableList arrows are round gel, and an inset Sheet takes `--a63-overlay-radius`. Other themes look as before. A theme can set these alone through optional hooks: `--a63-menu-item-margin-inline`, `--a63-menu-item-edge-inset`, `--a63-menu-separator-height`, `--a63-menu-highlight-accessory-color`, `--a63-tooltip-*`, `--a63-dialog-action-*` and, for floating round controls such as Carousel arrows, `--a63-overlay-control-*`.

- [#985](https://github.com/atom63/atom63-design-system/pull/985) [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c) Thanks [@atom63](https://github.com/atom63)! - Aqua sets text in Lucida Grande, as early Mac OS X did, with Go as the open substitute on other systems. Import `@atom63/styles/fonts/go` to serve Go; its files load only while Aqua is on. A theme can now name the app's face with `--a63-font-face`, and a font the user picks still wins.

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

### Patch Changes

- [#980](https://github.com/atom63/atom63-design-system/pull/980) [`7d963d6`](https://github.com/atom63/atom63-design-system/commit/7d963d673d91415310c23a158831755f1c0257de) Thanks [@atom63](https://github.com/atom63)! - Aqua draws a Badge flat, with a pale fill and dark text and no sheen or shadow, so it no longer reads as a button. The Badge recipe reads optional `--a63-badge-*` fill, label and shadow tokens; the other themes don't set them and look the same.

## 0.1.0-beta.45

### Minor Changes

- [#966](https://github.com/atom63/atom63-design-system/pull/966) [`9bdf164`](https://github.com/atom63/atom63-design-system/commit/9bdf1641b2d20c62b346484008c73359b784af92) Thanks [@atom63](https://github.com/atom63)! - Controls stay visible on the system's own muted containers. Frame, a filled Card, a muted inset ItemGroup, the Dialog, AlertDialog, Sheet and Drawer footers, Sidebar and the side columns of a flush AppView now set `data-a63-ground` themselves, so a secondary Button, a Tabs or segment track, a Slider or a Badge inside them draws its fill one step deeper; a FramePanel or Card nested in one goes back to the normal fill. A filled Input and Textarea, Kbd and the Avatar fallback follow the ground too. New ground value `sidebar`, for `--a63-surface-sidebar`.

- [#965](https://github.com/atom63/atom63-design-system/pull/965) [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-paper` and `--a63-paper-foreground` (`bg-paper`, `text-paper-foreground`) for objects drawn as physical paper: a printed page, a resume preview, a sticky note. They are white and black in every theme and mode. For coloured paper, mix a category hue into each.

### Patch Changes

- [#967](https://github.com/atom63/atom63-design-system/pull/967) [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3) Thanks [@atom63](https://github.com/atom63)! - A weather widget with no condition (an error or no data yet) keeps the plain widget face. It took the weather face's white text without the gradient behind it, which could not be read in light mode.

## 0.1.0-beta.44

### Minor Changes

- [#954](https://github.com/atom63/atom63-design-system/pull/954) [`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea) Thanks [@atom63](https://github.com/atom63)! - Controls no longer vanish on a muted container. Put `data-a63-ground="muted"` on a container painted with `--a63-surface-muted` and the tracks and quiet fills inside it (SegmentedControl, Slider, Progress, the Tabs track, ToggleGroup, ButtonGroup, a secondary Button, a muted Badge, the appearance panel's choice tracks) sit one step below it in light and dark; `data-a63-ground="base"` on a page or panel surface nested in it switches back. These recipes now read the new `--a63-control-well-background`, which is the muted surface by default, so nothing changes without the attribute. The modern and aqua themes no longer set `--a63-segment-background` and `--a63-segment-track-background`: they repeated the recipes' own default.

- [#951](https://github.com/atom63/atom63-design-system/pull/951) [`6d17f83`](https://github.com/atom63/atom63-design-system/commit/6d17f831d67173eddf245e6f2fb6520495767a54) Thanks [@atom63](https://github.com/atom63)! - `utils/debug` now sorts every element into four groups (interactive, text, media, layout) by its element, role and content instead of by class name, plus a warning for an image without `alt` and a field without a label. It sets only `outline`, so headers and footers keep their background and a focused control keeps its focus ring. The colours are `--debug-*` custom properties on `:root`, for a legend. The `.carousel-cursor-indicator` and `.peek-trigger-debug` overlays, which nothing used, are gone.

- [#964](https://github.com/atom63/atom63-design-system/pull/964) [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de) Thanks [@atom63](https://github.com/atom63)! - Text in Terminal and in the pixel font reads in the right order and at a readable strength.
  
  - **Terminal:** primary text now has more contrast than secondary text, in light and dark mode and on every brand. It had less.
  - **Font axis:** controls and labels follow `data-a63-font`, where they stayed in the sans font. Terminal keeps its mono controls through the new `--a63-control-font-face`.
  - **Pixel font:** `data-a63-font="pixel"` raises normal weight to 800 and the heavier weights to 900, and the text roles follow. `UIProvider` applies the app font and its normal weight. An app that sets `font-family: var(--a63-font-app)` on its own root should add `font-weight: var(--font-weight-normal)` beside it.

## 0.1.0-beta.43

### Minor Changes

- [#943](https://github.com/atom63/atom63-design-system/pull/943) [`68513fb`](https://github.com/atom63/atom63-design-system/commit/68513fbd4651536f3e9e04394608c34768b73257) Thanks [@atom63](https://github.com/atom63)! - GridChrome, GridRule, GridGuides, GridCrosshair and a grid Container draw their hairlines from a new `grid-chrome` recipe. The tone colours moved out of TypeScript into the design source: six mix weights (`--a63-mix-grid-line`, `-guide`, `-mark` and their `-quiet` versions for the subtle tone), mixed in oklab. The tone `default` is now `neutral` (`default` stays as an alias), and `gridChromeStyle()` is deprecated: it returns the `style` it is given, since the recipe draws the tone and line style from the chrome's `data-tone` and `data-line-style`. The `--a63-grid-*` variables still override a colour, the line style or the hairline width. Guides and crosshairs are placed by logical sides, so the frame mirrors in right-to-left text. A rule, guides or grid Container outside any GridChrome take the neutral tone, so a grid Container on its own draws its rails at the neutral line weight instead of the full subtle border. The rails sit one layer above the header layer (`--z-layer-header` + `--z-layer-raised`).

### Patch Changes

- [#936](https://github.com/atom63/atom63-design-system/pull/936) [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2) Thanks [@atom63](https://github.com/atom63)! - Page, Container, Section and ReaderLayout draw their padding, gaps and max-width frames from the new `page-layout` recipe. `containerMaxWidthStyles` now maps to `a63-MaxWidth-*` class hooks. Fixes: `maxWidth="widest"` caps at the new `--container-8xl` (1408px) (it generated no rule before, so it never capped), and a flush Section (the default) no longer gains top padding between the sm and md viewports.

- [#941](https://github.com/atom63/atom63-design-system/pull/941) [`d56a290`](https://github.com/atom63/atom63-design-system/commit/d56a290c4a64bf0459567225bbad56128a4d3b3d) Thanks [@atom63](https://github.com/atom63)! - PageSkeleton is drawn from a recipe (`packages/design/components/page-skeleton`) and composes the design system's `Skeleton`, so its blocks take the skeleton fill and shimmer instead of a pulsing `bg-muted`. Its gaps come from the spacing hierarchy (`--a63-spacing-item`, `-group`, `-section`), no fixed-width block is wider than its column (the lede and the search field overflowed a phone), and the grid variant lays out by the width it is given with container queries instead of the viewport. It is now a polite, busy status named "Loading content". The shadcn bridge declares `--a63-spacing-group` and `--a63-spacing-section`.

- [#940](https://github.com/atom63/atom63-design-system/pull/940) [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49) Thanks [@atom63](https://github.com/atom63)! - SectionHeader draws its six variants, its alignment and the index-page hero hooks from the new `section-header` recipe. `pageIndexHeroTitleClassName` and `pageIndexHeroDescriptionClassName` are now class hooks (`a63-PageIndexHero-title`, `a63-PageIndexHero-description`) that win over the variant they sit in; pass them as `titleClassName` and `descriptionClassName`. Titles set in `--a63-font-display` (the headline font role, the app font unless a page sets it): an app that drew the hero in its own serif through `font-secondary` sets `--a63-font-display` to that serif instead. The title and description carry `data-slot="section-header-title"` and `"section-header-description"`.

- [#944](https://github.com/atom63/atom63-design-system/pull/944) [`ecfb7c6`](https://github.com/atom63/atom63-design-system/commit/ecfb7c6d9b5c15d5a47a1fdc8f0af494b37ebf9e) Thanks [@atom63](https://github.com/atom63)! - Draw VideoDialog, VideoModal and Video from recipes, and Image's placeholder from its recipe.
  
  - VideoDialog's scrim takes the scrim backdrop blur (`--a63-scrim-backdrop`, 4px) like Dialog, Sheet and Command, where it blurred 8px; the player enters from 98% scale in the control-feedback motion, as a Dialog does.
  - VideoModal's trigger shows on `:hover` and `:focus-visible` from CSS instead of a hover state in React; the preview, plate and ring ease in the normal-length motion.
  - VideoThumbnail fades its first frame in with Image's reveal motion (`IMAGE_MOTION.reveal`), so a video tile and a photo tile arrive alike.
  - New contracts: `video-dialog`, `video-modal`, `video`. Image gains the `placeholder`, `placeholder-text`, `skeleton` and `fill` parts.

## 0.1.0-beta.42

### Minor Changes

- [#908](https://github.com/atom63/atom63-design-system/pull/908) [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15) Thanks [@atom63](https://github.com/atom63)! - Draw Image's edge, UIProvider's scoped text, MediaLightbox's on-media chrome and the appearance panel's colour sliders from recipes (`packages/design/components/{image,ui-provider,media-lightbox,color-slider}`), and export their contracts from `@atom63/ui-foundation`. Image, UIProvider and MediaLightbox compute the same styles as before.
  
  The slider rail and knob take their corners from two new track tokens, `--a63-track-rail-radius` and `--a63-track-knob-radius`: a pill by default, the control radius in the retro and terminal themes. Slider and the colour sliders now share one shape per theme, where the colour sliders used to draw their own square corners in retro and terminal. The colour sliders' inline colours are now `--color-slider-track`, `--color-slider-track-rtl` and `--color-slider-thumb` (were `--a63-color-slider-*`). MediaLightbox's view transition reads `--a63-motion-ease-emphasized` without a literal fallback.

### Patch Changes

- [#914](https://github.com/atom63/atom63-design-system/pull/914) [`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a container step (`when.container`, the steps in `packages/design/policies/containers.json`, which match Tailwind's container queries) and print the rule inside that `@container` query; golden cells come again at each step (`…@cq-md`) and are checked inside a query container of that width. Steps, Timeline and the sequence they share now draw from the `mdx-steps`, `mdx-timeline` and `mdx-sequence` recipes instead of Tailwind utilities; nothing renders differently.

## 0.1.0-beta.41

### Patch Changes

- [#893](https://github.com/atom63/atom63-design-system/pull/893) [`adf0cab`](https://github.com/atom63/atom63-design-system/commit/adf0cabd2a244365f012fed70b27a2847bfafed9) Thanks [@atom63](https://github.com/atom63)! - The tarballs no longer carry files only the source tree uses. `@atom63/ui-react` stops packing the 83 `*.native.css` files (342 kB) whose rules are already generated into each component's stylesheet, and `@atom63/styles` stops packing its 107 browser tests and their helpers (395 kB). Nothing a consumer imports changes.

## 0.1.0-beta.40

### Patch Changes

- [#886](https://github.com/atom63/atom63-design-system/pull/886) [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64) Thanks [@atom63](https://github.com/atom63)! - Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.

## 0.1.0-beta.39

### Minor Changes

- [#872](https://github.com/atom63/atom63-design-system/pull/872) [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62) Thanks [@atom63](https://github.com/atom63)! - Draw secondary text over media and on a weather face with `mix-blend-mode: plus-lighter` instead of a faded white. New tokens `--a63-on-media-muted-foreground` and `--a63-on-media-muted-blend`, and `--a63-weather-muted-blend` beside `--a63-weather-muted-foreground`; the utilities `text-on-media-muted` and `text-weather-muted` set each ink with its blend. Plus-lighter adds 60% white to the ground instead of mixing 70% white into it, so the line keeps the picture's or the sky's hue instead of turning a milky grey, and on every weather tone it reads no lower than before. Aqua, retro and terminal keep the normal blend (a dark text-shadow or an opaque ink), and forced colors turn both blends to `normal`.
  
  Consumers: `--a63-weather-muted-foreground` is now white at 60% in the default and modern themes. Draw it with `text-weather-muted` (or add `mix-blend-mode: var(--a63-weather-muted-blend)`) and put `isolate` on the weather face; without the blend the line is fainter than before.

### Patch Changes

- [#868](https://github.com/atom63/atom63-design-system/pull/868) [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73) Thanks [@atom63](https://github.com/atom63)! - The shadcn bridge (`@atom63/styles/compat/a63-from-shadcn`) declares `--a63-drawer-gutter` with the
  foundation's value, since Drawer now reads it without a fallback.

- [#858](https://github.com/atom63/atom63-design-system/pull/858) [`5bd6096`](https://github.com/atom63/atom63-design-system/commit/5bd6096a8eb229d523404b1f0dc19801f3af00ea) Thanks [@atom63](https://github.com/atom63)! - The OS chrome tokens (`--a63-os-*`: title bar and caption-button geometry, launcher sizes, the Windows caption and taskbar paint) are now design data: `@atom63/design`'s `tokens/os.resolver.json`, an `os` axis with `macos` (the default, also on `:root`) and `windows` contexts, built to `@atom63/styles`'s `tokens/os.css`. The keywords and the 100% sizes DTCG has no type for are in `os.native.css`. `@atom63/styles/os/macos` and `/os/windows` import it and keep only the legacy `--os-*` aliases and the Windows slot rules. The Windows caption and taskbar paints now mix in oklab, so on a tinted surface (mauve, sage, sand) they keep its hue instead of drifting toward red; gray is unchanged. macOS no longer declares `--a63-os-flyout-width-start-menu: unset`, which never resolved and did nothing. The tokens now sit in the `a63.tokens` cascade layer like every other token, and appear in the token manifest (tier internal), so `@atom63/eslint-plugin` now knows them as internal tokens.
  
  The Windows caption and taskbar paints also recompute in a nested color scope: a `[data-a63-surface]`, `[data-a63-brand]`, `[data-a63-mode]` or `[data-a63-theme]` region inside `[data-a63-os='windows']` used to keep the colors the Windows element resolved (a mauve region showed gray captions, a dark region light ones). A new resolver extension, `gate`, re-declares those tokens on every color scope behind an internal `--a63-if-os-windows` switch, so they resolve only where the nearest OS scope is Windows and stay unset under macOS.
  
  The Windows caption and taskbar hover fills step down from 9% to 6% of the text color, the weight of Windows 11's subtle hover fill. At 9% the caption glyph fell to 4.45:1 on its hover fill in the Terminal theme's dark mode; at 6% it holds 4.5:1 everywhere.

- [#861](https://github.com/atom63/atom63-design-system/pull/861) [`0dd24eb`](https://github.com/atom63/atom63-design-system/commit/0dd24eb2c0e958be498437e6f324728452940df3) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/compat/a63-from-shadcn` is now generated from `@atom63/design`'s `compat/a63-from-shadcn.json`. The bridge's own values (its mapping onto the host's shadcn variables and its flat archetype) are written there; the 145 values it shares with the foundation (the mix scale, motion, the category palette, type sizes, media colors) are marked `{ "from": "foundation" }` and read from the token manifest, so they can no longer drift from the foundation as the motion tokens did in [#740](https://github.com/ATOM63/atom63-design-system/issues/740). Every token resolves as before: 3,720 computed values compared in Chromium (light and dark, at rest, under reduced motion and on a coarse pointer, wide and narrow) are identical. A few foundation colors print in a different but equal notation (`rgba(0, 0, 0, 1)` for `rgb(0 0 0)`).

- [#840](https://github.com/atom63/atom63-design-system/pull/840) [`2b26126`](https://github.com/atom63/atom63-design-system/commit/2b261260b08c516cbbcffb986fa53f129990cbf9) Thanks [@atom63](https://github.com/atom63)! - The package no longer ships the 39 token source files that none of its exports name (the DTCG
  tokens and resolvers it builds its CSS from). They are read from `packages/design/tokens`, where
  they are written. Every export, stylesheet and generated value is unchanged.

- [#875](https://github.com/atom63/atom63-design-system/pull/875) [`0374597`](https://github.com/atom63/atom63-design-system/commit/037459787c5068749a1eff386095475a3ed31a8c) Thanks [@atom63](https://github.com/atom63)! - Weather condition faces now hold WCAG AA for their white text. The day tones (clear day, partly cloudy day, overcast, fog, rain, snow) move one to three steps deeper on their ramps, and light mode no longer washes the condition gradient 18% toward white, so the primary ink and the muted line reach 4.5:1 at both ends of every tone in both modes (before: as low as 1.37:1 on snow in light mode). Night tones are unchanged. Snow takes a cold cyan end to stay apart from overcast and fog.

## 0.1.0-beta.38

### Minor Changes

- [#823](https://github.com/atom63/atom63-design-system/pull/823) [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c) Thanks [@atom63](https://github.com/atom63)! - Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.

### Patch Changes

- [#829](https://github.com/atom63/atom63-design-system/pull/829) [`eb92974`](https://github.com/atom63/atom63-design-system/commit/eb929746f46f7fb3c149582abb452a40f61e30cb) Thanks [@atom63](https://github.com/atom63)! - The shadcn bridge (`@atom63/styles/compat/a63-from-shadcn`) now stops motion under `prefers-reduced-motion` exactly as the full stylesheet does: `--a63-motion-duration-normal` and `--a63-control-feedback-duration` drop to 0ms, and `--a63-motion-duration-fast` keeps its 150ms for colour and opacity feedback. Before, a shadcn host still animated Tabs panels, Collapsible content and every other normal-duration transition for people who asked for less motion.

- [#832](https://github.com/atom63/atom63-design-system/pull/832) [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346) Thanks [@atom63](https://github.com/atom63)! - Themes come from a registry of folders: each theme is `packages/design/tokens/themes/<id>/` (`theme.json` with its name, summary, default and mode split; `theme.resolver.json`; `theme.native.css`), and every list of themes is generated from those folders. `@atom63/ui-foundation` exports `themeRegistry`, `themeIds` and `defaultThemeId`, which set the `theme` personalization axis; `THEME_OPTIONS` in `@atom63/ui-react/theme` and the starter's theme picker read their labels from it. `@atom63/styles` generates `./themes` and the `./themes/<id>` exports from the folders; `./themes` now imports retro before terminal (the registry order). No theme's values change.

- [#828](https://github.com/atom63/atom63-design-system/pull/828) [`a599a84`](https://github.com/atom63/atom63-design-system/commit/a599a84033188d062bd8a2d612f4c12c9d64f9ba) Thanks [@atom63](https://github.com/atom63)! - The DTCG token sources are now written in `packages/design/tokens`; the files under `src/` are copies the build reads. Generated stylesheets and the token manifest name the design source in their provenance (`source`), so manifest `source` paths now start with `packages/design/tokens/`. No token value changes.

## 0.1.0-beta.37

### Minor Changes

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/styles/themes/<theme>.json`: every public token resolved per theme, light and dark, with sRGB hex and oklch for colours, so native renderers can copy values without computing them in a browser ([#763](https://github.com/ATOM63/atom63-design-system/issues/763)).
  
  Each colour also carries its Display P3 value, and `srgbClipped` marks the colours whose hex lost chroma ([#813](https://github.com/ATOM63/atom63-design-system/issues/813)).

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Add the panel personalization axis: `data-a63-panel="solid"` (the default) or `"translucent"`. Translucent makes the panel and overlay fills 80% opaque and blurs what shows through them (`--a63-surface-opacity`, `--a63-panel-backdrop`); a theme with its own surface material (aqua, terminal) keeps it on either value. `applyPersonalization` stamps the attribute, `parsePersonalization` reads it, `PANEL_OPTIONS` lists the values and the appearance panel shows a Panels choice when the controller has `setPanel`. `PersonalizationState.panel` and `setPanel` are optional, so existing controllers keep type-checking. The token manifest now types backdrop tokens as `blur`, not `color`.

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Headings balance their lines and running text avoids one-word last lines by default (`text-wrap: balance` on `h1`–`h6`, `pretty` on paragraphs, list items, definitions, quotes and captions, at zero specificity), and `Table` sets tabular figures ([#811](https://github.com/ATOM63/atom63-design-system/issues/811)).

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

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Type ramp: a new `md` step (14/20 on the web, 16/21 on a phone, `text-md`) and two role changes. `callout` now reads it, so it is 14px interface text between `subhead` (13) and `body` (15) on the web and 16pt on a phone, as Apple's callout is ([#806](https://github.com/ATOM63/atom63-design-system/issues/806)). A new `prose` role (`text-prose`) is long-form reading text: the `lg` step on the web (16px, 17px from 640px) and body size (17px) on a phone ([#803](https://github.com/ATOM63/atom63-design-system/issues/803)).

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Text roles carry tracking and a medium weight. Every role has `--a63-type-<role>-letter-spacing` (0 for labels and running text, −0.01em at `headline` to −0.03em at `large-title`, after the Geist type system) and `--a63-type-<role>-font-weight-medium` (500); the `text-<role>` utilities now set tracking with the size, and `text-<role>-medium` sets the medium weight ([#809](https://github.com/ATOM63/atom63-design-system/issues/809), [#810](https://github.com/ATOM63/atom63-design-system/issues/810)). Components that drew labels at a literal 500 read `--font-weight-medium` instead; nothing renders differently.

### Patch Changes

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Document that `--a63-surface-panel` sits within a hair of `--a63-surface-page` in light mode by design, so a panel on the page draws its edge in `--a63-border-subtle` there ([#762](https://github.com/ATOM63/atom63-design-system/issues/762)).

## 0.1.0-beta.36

### Minor Changes

- [#792](https://github.com/atom63/atom63-design-system/pull/792) [`7d3c65e`](https://github.com/atom63/atom63-design-system/commit/7d3c65e18b433092a718c9eff92e8a6808b02030) Thanks [@atom63](https://github.com/atom63)! - Each theme draws a surface's edge once. Aqua surfaces drop their border and keep the gel drop shadow; Retro surfaces keep the 2px outset bevel and drop the outer bevel shadow (the inset light and shade stay); Terminal surfaces keep their border and drop the inner accent ring. Cards, frames, panels, alerts, tabs and empty states follow, since they read `--a63-surface-border-width` and `--a63-surface-shadow`.

### Patch Changes

- [#793](https://github.com/atom63/atom63-design-system/pull/793) [`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-category-foreground` (`text-on-category-foreground`): the white glyph or label on a solid category fill, such as an app-icon plate. Every category hue mixed 80% with 20% `--a63-media-stage` gives it 3:1; a browser test holds that. Closes [#783](https://github.com/ATOM63/atom63-design-system/issues/783).

- [#788](https://github.com/atom63/atom63-design-system/pull/788) [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-media-shadow` and `--a63-on-media-shadow-strong`, with the `text-shadow-on-media(-strong)` and `drop-shadow-on-media(-strong)` utilities, for a bare mark or label drawn straight on a photo or wallpaper. Each is one shadow with no spread, so it works as `text-shadow` and inside `filter: drop-shadow()`. Closes [#784](https://github.com/ATOM63/atom63-design-system/issues/784).

- [#787](https://github.com/atom63/atom63-design-system/pull/787) [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed) Thanks [@atom63](https://github.com/atom63)! - Make the theme-following control details public so products stop reading internal tokens for control-like surfaces of their own: `--a63-control-radius` (overridable, in Corner radius), and read-only `--a63-field-shadow`, `--a63-surface-inner-shadow`, `--a63-surface-backdrop` (Elevation) and `--a63-control-feedback-duration` / `--a63-control-feedback-ease` (Motion). Closes [#785](https://github.com/ATOM63/atom63-design-system/issues/785).

## 0.1.0-beta.35

### Patch Changes

- [#776](https://github.com/atom63/atom63-design-system/pull/776) [`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd) Thanks [@atom63](https://github.com/atom63)! - Make the tokens products already read for floating material, borders and widget tiles public and read-only: `--a63-scrim`, `--a63-overlay-gloss`, `-texture-image`, `-texture-blend`, `-inner-shadow`, `-border-style`, `--a63-surface-border-width` and `-style`, `--a63-control-border-width`, and a new "Widget surface" group with the `--a63-widget-*` contract and the weather face's foreground, muted foreground, divider and text shadow. `internal-token` no longer flags reading them, and now fixes `--a63-action-control-border-width` to `--a63-control-border-width`.

## 0.1.0-beta.34

### Minor Changes

- [#765](https://github.com/atom63/atom63-design-system/pull/765) [`16fa569`](https://github.com/atom63/atom63-design-system/commit/16fa5692dc0d117615b0ae0528fd74e5872f7473) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-status-edge` (35%), how much of a status colour a status surface mixes into its subtle border. A success, error, warning or info toast and its close button now use it, so their border carries the status colour.

## 0.1.0-beta.33

### Minor Changes

- [#759](https://github.com/atom63/atom63-design-system/pull/759) [`ef2e0cd`](https://github.com/atom63/atom63-design-system/commit/ef2e0cd6c326e7b2381e94b6efe849ca3919accc) Thanks [@atom63](https://github.com/atom63)! - Toast: a success, error, warning or info toast now lays its status colour over the overlay fill, and so does its close button; a neutral or loading toast keeps the overlay fill. The amount is the new `--a63-status-tint` token (10%), the same in every mode, for any status surface laid over a fill.

### Patch Changes

- [#747](https://github.com/atom63/atom63-design-system/pull/747) [`aadc555`](https://github.com/atom63/atom63-design-system/commit/aadc555b2444cc5d14d7bf1ac12d87f122ccc60c) Thanks [@atom63](https://github.com/atom63)! - The remaining image layers are DTCG tokens now, no longer hand-written CSS: the surface, overlay, menu, segment and choice gloss, the widget rim (`--a63-widget-rim-image`) and the surface and overlay textures are `gradient` tokens in every theme, and aqua's `--a63-overlay-highlight` is a `color` token. Aqua's stacked segment gloss and the weather and terminal texture images, which were typed as a dimension or a colour to carry their gradient, are `gradient` tokens too. The CSS they print is the same. The design source now evaluates shadows as well, so the golden cells hold every gloss, rim and shadow in every look.

- [#745](https://github.com/atom63/atom63-design-system/pull/745) [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947) Thanks [@atom63](https://github.com/atom63)! - Three component motions that used hand-written durations now read motion tokens: `--a63-motion-disclosure-duration` (200ms, Accordion's panel and indicator), `--a63-motion-spinner-duration` (800ms, LoadMoreTrigger's spinner) and `--a63-motion-progress-sweep-duration` (1000ms, Progress's indeterminate sweep). The values are unchanged, and each drops to 0ms under reduced motion. The shadcn bridge defines them too. Accordion's and LoadMoreTrigger's contracts name the tokens.

## 0.1.0-beta.32

### Patch Changes

- [#737](https://github.com/atom63/atom63-design-system/pull/737) [`51b8c71`](https://github.com/atom63/atom63-design-system/commit/51b8c712e776ccc3bdf8c8baad3a2d3cdb797d5a) Thanks [@atom63](https://github.com/atom63)! - The control's gloss, highlight and press transform (`--a63-control-gloss`, `--a63-control-highlight`, `--a63-control-press-transform` and their `--a63-action-control-*` readers) are DTCG tokens now, no longer hand-written CSS: gloss and highlight as DTCG `gradient` tokens (an empty list is `none`), the press transform as Atom63's `transform` type, with iOS's `scale(0.97)` in the environment resolver. The CSS they print is the same; the golden cells now hold their values in every look.

- [#740](https://github.com/atom63/atom63-design-system/pull/740) [`bfd3639`](https://github.com/atom63/atom63-design-system/commit/bfd3639ab9135dcf76c5d99060c457b260550a76) Thanks [@atom63](https://github.com/atom63)! - Progress's fill and Tabs' panel entrance now read the public motion tokens `--a63-motion-duration-slow` and `--a63-motion-duration-normal` instead of the internal primitives `--duration-slow` and `--duration-normal`. The values are the same (500ms and 250ms), so nothing moves differently; a theme that retunes the public durations now reaches them too. Progress's contract names the public token.
  
  The shadcn bridge (`compat/a63-from-shadcn.css`) now defines `--a63-motion-duration-slow` (500ms, 0ms under reduced motion), which Progress reads.

## 0.1.0-beta.31

### Minor Changes

- [#724](https://github.com/atom63/atom63-design-system/pull/724) [`207a06b`](https://github.com/atom63/atom63-design-system/commit/207a06be3ce7907a2bbb54942fd6912a71c168d5) Thanks [@atom63](https://github.com/atom63)! - `MOTION_SPRING.springy` (0.25s, bounce 0.25): a short spring with a light overshoot, between `snappy` (0.25s, no bounce) and `bouncy` (0.45s, bounce 0.2), for a nav indicator, a button or label that follows the pointer, or a window settling into its layout. Also in `springs.json` ([#701](https://github.com/ATOM63/atom63-design-system/issues/701)).

## 0.1.0-beta.30

### Patch Changes

- [#718](https://github.com/atom63/atom63-design-system/pull/718) [`4dc19b9`](https://github.com/atom63/atom63-design-system/commit/4dc19b9531ac9434622b91256952e8cce26196b4) Thanks [@atom63](https://github.com/atom63)! - The recipe cell checks (`src/recipe-cells/cells.ts`) read box sizes after layout, unitless line heights as numbers, a zero letter or word spacing as `0px`, and parts drawn as pseudo-elements. No token or stylesheet changes.

## 0.1.0-beta.29

### Minor Changes

- [#659](https://github.com/atom63/atom63-design-system/pull/659) [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the Tailwind theme (`@atom63/styles/tailwind`) exposes semantic colour roles only, and the default entry no longer loads the Tailwind palette.
  
  Removed:
  
  - Tailwind's default colours: `bg-red-500`, `text-white`, `bg-black/50` and every other `<hue>-<stop>`, `white` and `black` utility.
  - The Atom63 primitive ramps as utilities: `bg-brand-<hue>-<stop>`, `bg-surface-<family>-light|dark-<step>`, `bg-success|warning|info|danger-<stop>` and the `white-<n>` / `black-<n>` alpha steps.
  - `tokens/foundation/palette.css` (`--color-<hue>-<stop>`) from `@atom63/styles` and `@atom63/styles/tokens/foundation`. The `--a63-category-*` and weather tokens that read it now carry its values, so they render the same. Overriding a palette variable (`--color-blue-500`) no longer restyles the category and weather tokens; override the `--a63-category-*` token instead.
  
  Migrate to the semantic role: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-success` / `bg-success-subtle`, `text-success-text`, `bg-category-<hue>` (with `-subtle` and `-subtle-foreground`), `text-on-media-foreground` and `bg-media-stage` over pictures.
  
  Escape hatch: a prototype that needs the primitives imports `@atom63/styles/tailwind/open` instead of `@atom63/styles/tailwind`. It loads the full palette and restores all of the colour utilities above, including Tailwind 4.3's `mauve`, `olive`, `mist` and `taupe`, which the palette now carries too. It replaces the locked entry: never import both, since an `@atom63/styles/tailwind` imported after it resets the colours and drops the primitives again.
  
  `@atom63/ui-react`'s prebuilt `utilities.css`, the lint rule data and the CLI index are regenerated against the locked theme.

### Patch Changes

- [#662](https://github.com/atom63/atom63-design-system/pull/662) [`806cf9e`](https://github.com/atom63/atom63-design-system/commit/806cf9ef426f6533e442dfd5c6b14ff321d5ae2f) Thanks [@atom63](https://github.com/atom63)! - The agent index includes ADR 0010 (one code source of truth carrying the design point of view) and the docs pages it amends. The `@atom63/styles` README describes the system as platform-agnostic instead of React-first.

- [#668](https://github.com/atom63/atom63-design-system/pull/668) [`96b4f89`](https://github.com/atom63/atom63-design-system/commit/96b4f891443fda21a21b722ce7342f02a975f1a3) Thanks [@atom63](https://github.com/atom63)! - Token derivations in the DTCG sources (`$extensions["io.atom63.derive"]`) are now expression trees instead of CSS strings (ADR 0010, Phase 2), for example `{ "mix": { "space": "oklch", "stops": [...] } }`. The generated CSS and token manifest do not change, except for four widget shadows that now write `inset` first, which renders the same. A tool that read the derive strings from the published sources can print a tree with `print()` from `packages/design/lib/expression.mjs` in atom63-design-system.

- [#670](https://github.com/atom63/atom63-design-system/pull/670) [`cac8642`](https://github.com/atom63/atom63-design-system/commit/cac86424b63efdd49da6a06a2dfc6dcfd3a449e3) Thanks [@atom63](https://github.com/atom63)! - Each rule of the generated token CSS now starts with a `/* source: <file>#<JSON pointer> */` comment naming the part of the DTCG source it comes from. Every entry of `generated/atom63.tokens.json` has a new `source` field with the same value; a hand-written `*.native.css` value names its own file. No token value changes.

## 0.1.0-beta.28

### Minor Changes

- [#657](https://github.com/atom63/atom63-design-system/pull/657) [`5705527`](https://github.com/atom63/atom63-design-system/commit/5705527345b053c10cefc2e6b08530b8cc26ada7) Thanks [@atom63](https://github.com/atom63)! - Nested scopes now resolve tokens as the root does.
  
  **Breaking: a `:root` override no longer reaches into a nested theme scope.** Each `[data-a63-theme]` scope (a `UIProvider` with `theme`, or any element with the attribute) now declares every theme-dependent token again from its default. An unlayered override on `:root` or on the scope element still wins there, but a `:root` override stops at a nested theme or colour scope; brand, surface and mode scopes already worked that way. Nine public tokens are affected inside a nested theme: `--a63-surface-page`, `--a63-surface-panel`, `--a63-surface-control-hover`, `--a63-text-primary`, `--a63-text-secondary`, `--a63-text-tertiary`, `--a63-border-subtle`, `--a63-border-input` and `--a63-selected-foreground`.
  
  Before:
  
  ```css
  :root {
    --a63-surface-page: oklch(0.99 0 0); /* also reached every nested theme scope */
  }
  ```
  
  After, name the scope to keep the override inside it:
  
  ```css
  :root,
  [data-a63-theme] {
    --a63-surface-page: oklch(0.99 0 0);
  }
  ```
  
  **iOS and phone pages: the switch is larger.** `<html data-a63-design-language="ios">` and `data-a63-form-factor="phone"` now give the switch the iOS thumb (1.375rem instead of 1rem, 1.6 wide on a phone), as a nested iOS or phone scope already did.
  
  Other pages that set each axis once on `<html>` render as before; aqua's light menu highlight now sets `--a63-menu-highlight-background` to the value the menu recipe already fell back to. What changes for nested setups:
  
  - **Window size and type scale.** A `[data-window-size]` or `[data-a63-type-scale]` scope inside another, or inside a phone or iOS scope, gets its own type steps, text roles, control font sizes and menu item font size. Before, the outer window size or scale won.
  - **Theme.** A theme nested in another starts from the defaults (the new generated `tokens/theme-scope.css`), so it no longer inherits the outer theme's shadows, gloss, borders, radii or widget material. Each theme's rules for brand, surface, mode and radius scopes below it stop at a nested theme.
  - **Brand, surface and mode.** These scopes inside a theme keep that theme's values: every theme now has a generated rescope rule, and modern and retro gain one. `:root` tokens that read a brand, surface or mode value (widget and weather fills, elevation, control shadows, status and badge foregrounds) follow a nested brand, surface or mode scope.
  - **Radius.** The control radius family follows a nested radius inside a theme. A phone's inset-group radius follows a nested radius. A radius scope other than `none` restores the menu gap, popup padding and item radius under a `none` scope.
  - **Design language.** A nested iOS scope gives the press transform and the choice and trigger feedback easing their iOS values. A `web` scope inside an iOS one takes the web sizes, type, weight, icons, row padding, feedback easing, press transform and switch thumb again (before, it kept every iOS value). Where phone and iOS both apply, phone's control sizes win at any depth, as on `<html>`.
  - **Density.** A density scope under a `none` radius keeps the menu flush (no gap or popup padding).
  - **Aqua.** A light scope inside dark aqua drops the dark menu highlight, and aqua nested in a dark page gets it.
  
  New tokens: `--typography-*-font-size-unscaled` and `--typography-*-line-height-unscaled`, the unscaled type steps the scaled ones are computed from. They are internal.

## 0.1.0-beta.27

### Minor Changes

- [#650](https://github.com/atom63/atom63-design-system/pull/650) [`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0) Thanks [@atom63](https://github.com/atom63)! - The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.
  
  `withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.

## 0.1.0-beta.26

### Minor Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.

## 0.1.0-beta.25

### Patch Changes

- [#640](https://github.com/atom63/atom63-design-system/pull/640) [`e05bc72`](https://github.com/atom63/atom63-design-system/commit/e05bc72212a4f4a398a3e0c9096331be1c1f061d) Thanks [@atom63](https://github.com/atom63)! - Update development dependencies (eslint, vitest, playwright). No runtime change.

## 0.1.0-beta.24

### Patch Changes

- [#629](https://github.com/atom63/atom63-design-system/pull/629) [`ce9395e`](https://github.com/atom63/atom63-design-system/commit/ce9395e6e1a0723db0babc423e63587f4811651f) Thanks [@atom63](https://github.com/atom63)! - Hold contrast as the surfaces tint. At the default settings (no tint) two colours move: the dark
  `--a63-border-input` is six parts step 9 to four parts step 10 (#6e6e6e to [#737373](https://github.com/ATOM63/atom63-design-system/issues/737373), 2.81:1 to 3.03:1 on
  the dark overlay), and the light `--a63-border-danger` is step 600 at 64% instead of 62% (3.02:1 to
  3.11:1 on the muted fill). With the tint, the light input border tints toward brand 600 (was 500) and
  the dark one toward brand 400 (was 500); the light danger border turns opaque; `--a63-status-warning`
  (light) moves toward step 700 and the light `--a63-status-success` switches to step 700 above 60% tint, with no blended band in between; the disabled
  label darkens (light) or lightens (dark) with the tint; the light `--a63-text-secondary` darkens toward
  brand 900 (was 800); in the terminal theme the dark `--a63-text-secondary` lightens with the tint and the
  dark `--a63-border-input` grows more opaque with it. A plate scope from
  `scripts/design-system/plate-palette.mjs` now sets `--a63-text-tertiary` too, picked with secondary on
  the least favourable of the plate's page tone and the theme fills: tertiary at 4.6:1, secondary targeted
  at 1.35 times that (the floor is 1.3); both follow the tint, checked after the tint mix from 0 to 100%,
  and follow less of it where the full share would break them.

- [#632](https://github.com/atom63/atom63-design-system/pull/632) [`ec76cd7`](https://github.com/atom63/atom63-design-system/commit/ec76cd707644a3919d9deee968b2082d1b78340d) Thanks [@atom63](https://github.com/atom63)! - The hover and selection plate (`--a63-surface-control-hover`) keeps its tint toward the brand, but its lightness is now clamped: at least 0.94 in light mode and at most 0.32 in dark mode. On tinted surfaces and strong brands the plate is lighter (light) or darker (dark) than before, so text, accents and the focus ring drawn on menu, command, toggle and ghost-button highlights keep their contrast. In terminal dark the plate, and with it menu highlights and sidebar selections, sits 0.04 below the page, darker than its host. Under a wallpaper plate (`data-a63-plate`) the hover plate follows the plate's own page tone: 0.03 darker in light mode, 0.06 darker in dark mode. A new token, `--a63-surface-sidebar-selected`, draws the sidebar's selected row: in light mode the muted fill 0.025 darker, or 0.025 lighter where muted is below 0.96 — which includes the default settings, so the light selected row now reads lighter than the sidebar rather than darker; in dark mode it is the plate. The dark outline button's fills cap the control border's lightness at 0.38, so its label keeps 4.5:1; terminal dark's outline rest fill is fainter (16%), so its hover stands out; the light outline hover is three quarters of the plate.
  
  Two narrow cases got worse and are pinned in the contrast invariants test: in modern dark with brand b6, surface n6 and a surface tint of 57% or more, the neutral menu highlight is about 1.00:1 against its popup (cause 12); under a light wallpaper plate, the danger border on the hover plate drops to 2.95:1 (was 3.02).

## 0.1.0-beta.23

### Minor Changes

- [#616](https://github.com/atom63/atom63-design-system/pull/616) [`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7) Thanks [@atom63](https://github.com/atom63)! - The Figma pipeline is removed. `@atom63/styles` no longer exports `./figma-sync.json`, token manifest entries no longer carry a `figma` mapping (`Atom63TokenFigmaMapping`, `Atom63FigmaTokenManifest` and `Atom63FigmaTokenManifestEntry` are removed, and so is `summary.figmaMappedDeclarations`), and the `tokens:apply` patch importer is gone. `atom63 token` no longer prints a Figma path. The site starter no longer mentions SwiftUI and Figma.

- [#609](https://github.com/atom63/atom63-design-system/pull/609) [`2d6e0fb`](https://github.com/atom63/atom63-design-system/commit/2d6e0fbcf2fa5d415a83c817ee7baf42ac99328d) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/motion` adds springs and ready-made transitions for Motion, so an animation in JavaScript stops hand-rolling `{ type: 'spring', stiffness, damping }`:
  
  - `MOTION_SPRING.snappy` (0.25s, no bounce), `.smooth` (0.45s, no bounce) and `.bouncy` (0.45s, bounce 0.2), in Motion's `{ type: 'spring', visualDuration, bounce }` shape.
  - `MOTION_TRANSITION.fast`, `.normal`, `.slow` and `.overlay`: a duration in seconds with its public curve.
  - `motionTransition(transition, reducedMotion)` returns `MOTION_REDUCED` (`{ duration: 0 }`) under reduced motion.

- [#608](https://github.com/atom63/atom63-design-system/pull/608) [`d8ba794`](https://github.com/atom63/atom63-design-system/commit/d8ba7949b99c469bf27c31e9f39e2a3a5b4a31db) Thanks [@atom63](https://github.com/atom63)! - Public entry points for the layers, elevations and overlay material, and four tokens consumers were already reading from the internal tier.
  
  - New public layer `--a63-layer-chrome` (900), between modal and popover, for a dock, tab bar or player bar that stays on screen and usable while a dialog, sheet or drawer is open. Pair it with `--a63-overlay-inset-bottom`. `Z_LAYERS.chrome` carries the number.
  - Tailwind utilities for the public layers (`z-raised`, `z-sticky`, `z-overlay`, `z-modal`, `z-chrome`, `z-popover`, `z-tooltip`, `z-toast`, `z-max`) and elevations (`shadow-elevation-1` to `shadow-elevation-4`), so stacking and depth no longer need `z-(--a63-layer-…)` or fall back on `z-50` and `shadow-lg`.
  - `material-overlay` paints the floating material of menus and dialogs in one utility: the fill, the theme's gloss and texture, the border, the backdrop and elevation 3. A dock or command bar of your own no longer reads the internal `--a63-overlay-gloss`, `--a63-overlay-texture-*` or `--a63-overlay-shadow`.
  - `--a63-text-tertiary` joins the public roles, for text a reader can do without (timestamps, counts, hints).
  - `--a63-control-min-target` (the smallest hit target for the current input) and `--a63-viewport-height` (100dvh where supported) join the public environment group, read-only.

## 0.1.0-beta.22

### Minor Changes

- [#567](https://github.com/atom63/atom63-design-system/pull/567) [`67fe35d`](https://github.com/atom63/atom63-design-system/commit/67fe35d2a49809a8897d5c3e2b4e4dabaf904092) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/motion` exports the public motion tokens for JavaScript animation: `MOTION_DURATION_MS` (instant, fast, normal, slow, overlay), `MOTION_EASE` (standard, emphasized and overlay as cubic-bezier points) and `MOTION_CSS` (the same tokens as `var()` strings). They are generated from the DTCG sources. The `compat/mdx` bridge now reads the public `--a63-motion-*` tokens, so MDX motion stops under reduced motion. The Sidebar, CopyButton, ConnectedPanel and MediaLightbox recipes take their timings from the motion tokens instead of literal milliseconds; the Sidebar now slides on the standard curve at the normal duration and stops under reduced motion.

- [#575](https://github.com/atom63/atom63-design-system/pull/575) [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the OS63 window layers move out of the foundation into the OS entry. `--z-layer-window`, `-window-overlay`, `-window-ceiling`, `-snap-preview`, `-launcher`, `-dock`, `-overview-backdrop`, `-overview-window`, `-overview-label`, `-switcher`, `-lock` and `-boot` are now declared by `@atom63/styles/os` (or `@atom63/styles/os/layers` alone), and their JS numbers come from `OS_Z_LAYERS` in the new `@atom63/styles/os/z-layers` entry instead of `Z_LAYERS`. The values do not change, and the foundation keeps the layers any product needs; product UI should keep using the public `--a63-layer-*` tokens.
  
  Migration: an OS63 shell that reads these layers imports `@atom63/styles/os/layers` (or `@atom63/styles/os`) in its global CSS, and reads `OS_Z_LAYERS.window`, `.windowCeiling`, `.snapPreview` and `.overview*` from `@atom63/styles/os/z-layers`.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Overlays can leave room for persistent bottom chrome. A new public token, `--a63-overlay-inset-bottom` (0 by default), is the room a dock or player bar takes from the bottom of the viewport while overlays are open. Set it once on `:root`: Dialog and AlertDialog end above it, and Sheet and Drawer pad their content past it where they reach the bottom edge. `--a63-drawer-gutter` (6rem) is now a public token too, so a host can read the drawer's gutter instead of the recipe's internal `--a63-drawer-viewport-gutter`, which keeps working.

- [#586](https://github.com/atom63/atom63-design-system/pull/586) [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-page-gutter`: the inline padding between page content and the screen edge, 24px and 16px on a phone screen (`[data-a63-form-factor='phone']`, which `AppView layout="phone"` stamps). `Container` pads inline by it, so a phone page gets the iOS layout margin; nothing changes outside a phone. SwiftUI reads the same value as `AtomTokens.Layout.pageGutter`.

- [#566](https://github.com/atom63/atom63-design-system/pull/566) [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba) Thanks [@atom63](https://github.com/atom63)! - Add four public, read-only elevation levels, `--a63-elevation-1` to `--a63-elevation-4` (resting, raised, floating, lifted), which alias the shadows the components use at each depth and follow the theme, also inside a nested `[data-a63-theme]`. The overlay material (`--a63-overlay-backdrop`, `--a63-overlay-highlight`, `--a63-overlay-border-width`) and `--a63-shadow-color` join them in a new public "elevation" group. Import `@atom63/styles/tokens/elevation` on its own if needed.

- [#568](https://github.com/atom63/atom63-design-system/pull/568) [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16) Thanks [@atom63](https://github.com/atom63)! - The corner ladder is public and read-only: `--radius`, `--radius-2xs` to `--radius-4xl`, `--radius-full` and `--radius-pill`, the values the `rounded-*` utilities read. A corner of your own (`rounded-[calc(var(--radius-md)-2px)]`) no longer reports `internal-token`. "Extend Atom63" documents the tier model for the rest of the Tailwind theme: space, type and faces are public through their utilities and theme functions, while the numbered `--spacing-*` and `--font-family-*` primitives, the `--color-*` palette and `--z-layer-*` stay internal.

- [#562](https://github.com/atom63/atom63-design-system/pull/562) [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f) Thanks [@atom63](https://github.com/atom63)! - Add the spacing hierarchy as a foundation. `--a63-spacing-tight` (4), `-item` (8), `-group` (16), `-section` (24) and `-inset` (16) join the public tier as a read-only `spacing` group, follow density, and are Tailwind spacing keys (`gap-item`, `p-inset`, `space-y-section`). The new Spacing docs page and rule 18 of `atom63 rules` set spacing in two passes: whole steps first, then an optical pass measured ink to ink, with corrections in whole 4px steps so the result still lands on the ladder. The new `atom63 spacing <screenshot.png>` command measures the ink gaps of a screenshot and flags any more than 2px from its step.

### Patch Changes

- [#588](https://github.com/atom63/atom63-design-system/pull/588) [`9be7715`](https://github.com/atom63/atom63-design-system/commit/9be77158657e3e90f59e1f8547f00fa48905e10b) Thanks [@atom63](https://github.com/atom63)! - Add Steps, where a task stands in a short, fixed sequence of steps. Pass `steps` as `{ label, state }` items, each `done`, `current` or `todo`. `variant="segments"` (the default) draws one equal bar per step, compact enough for a list row; `variant="labelled"` draws a numbered marker and a label per step, and fits five steps on a phone. It is neutral by default; `tone="accent"` uses the primary fill. It renders an ordered list with `aria-current="step"` on the current step, names its position ("Step 3 of 5") and marks done steps through the new `stepOf` and `stepDone` UIProvider labels. `doneIcon` replaces the check. SwiftUI gets `AtomSteps`.

- [#577](https://github.com/atom63/atom63-design-system/pull/577) [`862b0c2`](https://github.com/atom63/atom63-design-system/commit/862b0c26a709ecd57306db42d89e4d3e34be60d0) Thanks [@atom63](https://github.com/atom63)! - AppView gains `scroll="document"`: the page scrolls the document instead of the main region, so a phone web app gets the browser's own scroll (collapsing toolbars, scroll restoration, pull to refresh). The top bar, bottom bar, tab bar and side columns stay sticky, and AppView publishes their sizes as `--a63-app-view-top-bar-size`, `--a63-app-view-tab-bar-size` and `--a63-app-view-bottom-size`. A new `mainRef` prop reaches the main element, and `ref` now reaches the root.

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#586](https://github.com/atom63/atom63-design-system/pull/586) [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616) Thanks [@atom63](https://github.com/atom63)! - The shadcn bridge (`compat/a63-from-shadcn.css`) now defines the headline and large-title type tokens and `--a63-page-gutter`, which the PageTitle recipe reads, so PageTitle renders in a shadcn host.

## 0.1.0-beta.21

### Minor Changes

- [#550](https://github.com/atom63/atom63-design-system/pull/550) [`bb42e4c`](https://github.com/atom63/atom63-design-system/commit/bb42e4cb888062f7a47fb091f3c3bee650324fc2) Thanks [@atom63](https://github.com/atom63)! - Add a public `hit-area` Tailwind utility: it centres an invisible touch target of at least `--a63-control-min-target` on a positioned element, so custom tappable elements (a check on a picture tile, a row action, an icon link) meet the WCAG 2.2 target size without changing what is drawn.

- [#553](https://github.com/atom63/atom63-design-system/pull/553) [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34) Thanks [@atom63](https://github.com/atom63)! - Add public stacking layers: `--a63-layer-raised`, `-sticky`, `-overlay` (the scrim behind a modal), `-modal`, `-popover`, `-tooltip`, `-toast` and `-max`, in a read-only `layers` group of the public tier and a new `@atom63/styles/tokens/layer` entry. Set `z-index` from them (`z-(--a63-layer-modal)`) instead of the internal `--z-layer-*` primitives.

- [#552](https://github.com/atom63/atom63-design-system/pull/552) [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039) Thanks [@atom63](https://github.com/atom63)! - Make motion public. Five durations (`--a63-motion-duration-instant`, `-fast`, `-normal`, `-slow`, `-overlay`) and three curves (`--a63-motion-ease-standard`, `-emphasized`, `-overlay`) join the public tier as read-only tokens, with Tailwind utilities of the same names (`duration-normal`, `ease-standard`, …). `normal` and `slow` are new and, like `overlay`, drop to 0ms under reduced motion. Products can now build their own transitions without reading internal tokens or literal curves.

### Patch Changes

- [#556](https://github.com/atom63/atom63-design-system/pull/556) [`cc199b0`](https://github.com/atom63/atom63-design-system/commit/cc199b0512891cfdc9a8db3259331e8ec2feacac) Thanks [@atom63](https://github.com/atom63)! - Centre the pointer hit area of small controls right to left. Button, Checkbox, Radio, Switch,
  Toggle, the Slider thumb, Badge, LoadMoreTrigger, the Dialog close button, toast buttons and the
  Carousel dots grew their target with `inset: 50%` and a minimum width; right to left the browser
  dropped `left`, so the target slid off the control (an icon button answered beside itself) and the
  Carousel dot was drawn off centre. They now centre from `inset: 50% auto auto 50%`.
  
  The `hit-area` utility in `@atom63/styles` centres its target the same way.

## 0.1.0-beta.20

### Patch Changes

- [#506](https://github.com/atom63/atom63-design-system/pull/506) [`75848f5`](https://github.com/atom63/atom63-design-system/commit/75848f508b41577ebbcaeb5d3aad083c20d628cb) Thanks [@atom63](https://github.com/atom63)! - Light-mode `--a63-text-secondary` darkens to eight parts step 11 and two parts step 12. It now reads at about 7:1 on the page, up from 5.6:1, and keeps a clear step above `--a63-text-tertiary` (about 4.9:1). Before, the two greys were too close to read as separate levels. Dark mode is unchanged. The SwiftUI tokens and the Figma model are regenerated to match.

## 0.1.0-beta.19

### Minor Changes

- [#469](https://github.com/atom63/atom63-design-system/pull/469) [`7571d28`](https://github.com/atom63/atom63-design-system/commit/7571d28b7ea42ef582ce20f82ed1b40054803305) Thanks [@atom63](https://github.com/atom63)! - The category palette (`--a63-category-{hue}`, `-subtle` and `-subtle-foreground`) joins the public tier as a read-only group. Rule 9 tells products to draw content that carries its own colours with it, but the manifest marked it internal, so `check:craft` flagged every use as `internal-token`. `atom63 token` now reports these tokens as public and stable. The cap of 64 now counts only the tokens a product may override; read-only groups (environment, category) do not count.

## 0.1.0-beta.18

### Patch Changes

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.

## 0.1.0-beta.17

### Patch Changes

- [#432](https://github.com/atom63/atom63-design-system/pull/432) [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a) Thanks [@atom63](https://github.com/atom63)! - Switch draws its off state as a filled grey track with no outline, so off and on are the same pill in two colours. The track keeps 3:1 against the surface (WCAG 1.4.11) with `--a63-border-input`, and Terminal sets a neutral `--a63-selection-track-off` so an off switch no longer reads as on in the phosphor colour. Fixes [#422](https://github.com/ATOM63/atom63-design-system/issues/422).

- [#436](https://github.com/atom63/atom63-design-system/pull/436) [`40a67e0`](https://github.com/atom63/atom63-design-system/commit/40a67e04ccab532c34b28ecc582be3cc657bec60) Thanks [@atom63](https://github.com/atom63)! - Terminal theme, light mode: the field fill (`--a63-field-background`, also the segmented control's track) is a neutral surface instead of a phosphor-blue tint. The blue border still marks the field, and an empty field no longer reads as focused.

## 0.1.0-beta.16

### Patch Changes

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Add Stat, a key figure on a dashboard: a label, the value in the title-1 role in tabular figures, and an optional change with its comparison (`change={{ direction, text, tone }}`, `comparison`). Direction picks the arrow and tone the colour, separately, so a rising cost can read as bad news. It renders a description list and draws no surface: put it in a Card. The shadcn bridge now defines the title-1 and subhead line-height type tokens and `--a63-text-success` it reads.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Fixes from the replication benchmark's visual judge:
  
  - Avatar initials scale with the frame, at 40% of its diameter, so two letters keep clear space to the edge and the status badge at every size and form factor ([#421](https://github.com/ATOM63/atom63-design-system/issues/421)).
  - The Aqua gloss highlight on a Button follows the button's shape: on a wide rounded rectangle it spans the face instead of floating as a pill in the middle; pill buttons keep a pill highlight ([#424](https://github.com/ATOM63/atom63-design-system/issues/424)).
  - In the Terminal theme, incoming Message bubbles draw their text in a neutral colour through the new `--a63-message-incoming-foreground` hook, so a conversation no longer reads as a run of links ([#423](https://github.com/ATOM63/atom63-design-system/issues/423)).
  - In the Terminal theme's dark mode, the hover and selection plate (`--a63-surface-control-hover`) is one step darker, so phosphor text on a selected row keeps 4.5:1.

## 0.1.0-beta.15

### Minor Changes

- [#410](https://github.com/atom63/atom63-design-system/pull/410) [`f9d873a`](https://github.com/atom63/atom63-design-system/commit/f9d873a30aca96246d75d1bd7fd8eec9a578fe55) Thanks [@atom63](https://github.com/atom63)! - Add a public token tier. `src/tokens/public-tier.json` (exported as `@atom63/styles/tokens/public-tier.json`) lists the 59 tokens a product may read and override: the semantic roles behind the shadcn role table, the brand ramp (read-only), the scale knobs, the safe-area insets (read-only) and the media tokens. The token manifest (`@atom63/styles/tokens.json`) now gives every entry a `tier` (`public` or `internal`), marks the public ones `lifecycle: stable`, and adds a `publicTier` map and a `summary.publicCssVariables` count. No token value changes.

- [#405](https://github.com/atom63/atom63-design-system/pull/405) [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5) Thanks [@atom63](https://github.com/atom63)! - Add text-safe status roles: `--a63-text-info`, `--a63-text-success` and `--a63-text-warning` (with the existing `--a63-text-danger`), exposed to Tailwind as `text-info-text`, `text-success-text`, `text-warning-text` and `text-destructive-text` and to the shadcn compat sheet as `--info-text` and so on. They keep WCAG AA 4.5:1 on the page, the panel and the muted fill in every theme and mode. The status accents (`--a63-status-*`, `text-warning`) stay for dots, bars, borders and icons: the warning accent is about 3.5:1 on the light page, too low for body text. Fixes [#400](https://github.com/ATOM63/atom63-design-system/issues/400).

- [#411](https://github.com/atom63/atom63-design-system/pull/411) [`c5345ca`](https://github.com/atom63/atom63-design-system/commit/c5345caa1ce855b8a7f1beebd6b9b2727446f53d) Thanks [@atom63](https://github.com/atom63)! - Put every token, contract and theme declaration in a cascade layer: tokens and contracts in `a63.tokens`, themes in `a63.themes`, after Tailwind's layers (`@layer theme, base, components, utilities, a63.tokens, a63.themes;`, stated at the top of every generated token file). A consumer's own unlayered override, such as `:root { --a63-action-primary: … }` or `[data-a63-theme='mine'] { … }`, now wins in every mode and theme whatever the load order. No computed token value changes. **Migration:** an override written inside a cascade layer of your own (for example `@layer base { :root { --a63-… } }`) now loses to Atom63's value; move it out of the layer.

### Patch Changes

- [#412](https://github.com/atom63/atom63-design-system/pull/412) [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb) Thanks [@atom63](https://github.com/atom63)! - Nested `UIProvider` scopes now apply every personalization axis. A nested `radius` scope recomputes the `--radius-*` ramp and the control radius (aqua, retro and terminal keep their own control radius there), and a nested `typeScale` scope recomputes every type step at each breakpoint and window size; both used to keep the values `:root` resolved. Aqua's tinted surfaces and terminal's phosphor palette now follow a mode set on a nested scope, and a theme-only scope under a mode set by the `<html>` class, keyed to the nearest mode scope. `UIProvider mode="system"` now stamps the OS colour scheme and follows changes to it, where it always stamped light.

- [#415](https://github.com/atom63/atom63-design-system/pull/415) [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16) Thanks [@atom63](https://github.com/atom63)! - The status text tokens `--a63-text-warning`, `--a63-text-success` and `--a63-text-info` join the public tier, next to `--a63-text-danger`. They are the only status colours that keep AA 4.5:1 for text, so products need them; `atom63 token` now reports them as public and stable, and `check:craft` no longer flags them as internal. The public tier now has 62 tokens, with a ceiling of 64.

## 0.1.0-beta.14

### Patch Changes

- [#378](https://github.com/atom63/atom63-design-system/pull/378) [`a43c257`](https://github.com/atom63/atom63-design-system/commit/a43c257d9e4141d70c9b4de4adad1d472c3a52d6) Thanks [@atom63](https://github.com/atom63)! - Darken the light-mode `--a63-category-pink-subtle-foreground` and
  `--a63-category-rose-subtle-foreground` from the 700 to the 800 step, so tinted pink and rose chips
  and icon tiles (`bg-category-pink-subtle text-category-pink-subtle-foreground`) hold 4.5:1 on their
  own wash in every theme; they measured 4.42:1 and 4.41:1 in Aqua. A new contrast test checks every
  status and category `-subtle-foreground` on its wash over the page and the panel.

- [#395](https://github.com/atom63/atom63-design-system/pull/395) [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504) Thanks [@atom63](https://github.com/atom63)! - Item fixes from the board review ([#390](https://github.com/ATOM63/atom63-design-system/issues/390), [#391](https://github.com/ATOM63/atom63-design-system/issues/391), [#392](https://github.com/ATOM63/atom63-design-system/issues/392), [#393](https://github.com/ATOM63/atom63-design-system/issues/393)).
  
  - Item titles and descriptions read the type roles: body for the title and subheadline for the description (15 and 13 at desktop, unchanged 17 and 15 on a phone), so a list no longer reads a step smaller than the prose around it. `xs` rows stay on the control ramp.
  - An `inset` ItemGroup draws a `--a63-border-subtle` hairline in light mode, where the panel fill sits within a hair of the page. Dark mode and `surface="muted"` are unchanged.
  - `ItemMedia` takes `aspect` (`square`, `portrait`, `landscape`; contract `mediaAspects`). A portrait image is 3:4 and one size step taller than a square (48×36 in an `md` row); landscape is 4:3.
  - `ItemTitle` takes `render`. Rendered as a link or button it becomes the row's primary action (a stretched link): the whole row is its hit area and draws the hover and focus ring, while buttons in ItemActions, ItemHeader and ItemFooter stay separate controls. Use it instead of `Item render={<a />}` when the row also has its own buttons.
  - The shadcn bridge defines `--a63-type-body-font-size` and `--a63-type-subhead-font-size`.

- [#377](https://github.com/atom63/atom63-design-system/pull/377) [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335) Thanks [@atom63](https://github.com/atom63)! - Sheet's default side is now `inline-end`: unchanged in left-to-right pages, and a sheet opens from the left in right-to-left pages. Pass `side="right"` to keep the physical right edge.
  
  SegmentedControl's track grows to the minimum touch target on a coarse pointer, because the scrolling track clips hit areas drawn outside it. In the terminal theme's dark mode the selected segment takes a phosphor-tinted plate and a brighter label than the resting segments.
  
  Toaster colours each toned toast's icon with its status colour and starts it with a visually hidden status word ("Error:", "Success:"), which the new `statusLabels` prop translates. Textarea has a RightToLeft story.

- [#380](https://github.com/atom63/atom63-design-system/pull/380) [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988) Thanks [@atom63](https://github.com/atom63)! - Add two public token slots for things consumers used to reach into internals for ([#366](https://github.com/ATOM63/atom63-design-system/issues/366), [#367](https://github.com/ATOM63/atom63-design-system/issues/367)).
  
  - `DrawerContent` takes a `gutter` prop: how far a top or bottom drawer stops short of the opposite screen edge, as a CSS length. It sets the new public `--a63-drawer-gutter` variable on that drawer's viewport; a theme or `:root` can set the same variable for every drawer. The default stays 6rem, and the resolved value stays readable as `--a63-drawer-viewport-gutter`, so existing overrides keep working.
  - `--a63-control-radius` is now documented as the public slot for the corner radius of controls in a scope. A container can set it to round the controls inside it (Button, Input, Textarea, Select, Badge, Tabs, menu triggers). Toggle, ToggleGroup and SegmentedControl keep their own slots. The radius foundation page has a new section on it.

## 0.1.0-beta.13

### Patch Changes

- [#353](https://github.com/atom63/atom63-design-system/pull/353) [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a) Thanks [@atom63](https://github.com/atom63)! - Data and feedback components get their missing states. Pagination draws a disabled Previous or Next faded, mirrors its chevrons under `dir="rtl"`, takes `children` to replace the Previous, Next and More pages text, and its contract `linkSizes` narrows to `xs`, `sm`, `md`, `icon-xs`, `icon-sm` and `icon`. Table rows take `selected`, cells and heads take `wrap`, head and cell padding follow the density scale, and an overflowing table scroller becomes a named, focusable region. Chart gains `layout` (`grouped` or `stacked`, in the contract; `stacked` is deprecated), an empty message (`labels.empty`), tap-to-read on touch, real values below zero in the tooltip and table with a console warning, index keys, a short plot name (`labels.plot`), and whole-number ticks when every value is zero. ItemGroup is a list and its Items are list items (a link or button row is wrapped in one); interactive rows floor at `--a63-row-min-size`, have a disabled look, clamp their title and description, keep long strings inside the row, and mark selection in forced colors. Interactive Cards draw a focus-visible ring and lift, gate the hover lift and media zoom to fine pointers, read type-scale font sizes, and the cursor label uses on-media tokens. FeedbackState forwards native attributes and `ref`, takes `labels.noResults`, mounts a fresh alert for an error, wraps long titles, and its contract states are its kinds (the `idle` alias is gone). EmptyErrorDetail takes `labels` and mirrors in RTL. Skeleton keeps an edge in forced colors and sweeps toward the inline end. ChatComposer adds `submitOnEnter` (off on touchscreens) and `enterKeyHint`. The user ChatMessage bubble keeps an edge in forced colors. The shadcn bridge defines `--a63-row-min-size` and `--a63-action-disabled-opacity`.

- [#357](https://github.com/atom63/atom63-design-system/pull/357) [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81) Thanks [@atom63](https://github.com/atom63)! - Form controls, round 7:
  
  - `Textarea` takes `variant` (`default`, `filled`, `plain`), the same field chrome as `Input`; the textarea contract lists the variants.
  - `SegmentedControl` scrolls the selected segment fully into view in a scrolling track, on mount and when the selection changes, and a pressed segment's content dips.
  - `FieldLabel`, `FieldLegend`, `FieldDescription`, `FieldError`, `FormDescription` and `FormMessage` wrap long words and unbroken URLs instead of widening the form.
  - Terminal light `--a63-text-tertiary` is lighter (90% of the action colour instead of 80%), so a placeholder reads clearly below the value while keeping 4.5:1.

## 0.1.0-beta.12

### Patch Changes

- [#341](https://github.com/atom63/atom63-design-system/pull/341) [`866802a`](https://github.com/atom63/atom63-design-system/commit/866802aaca193d28791737d9d0be959ce014e514) Thanks [@atom63](https://github.com/atom63)! - The Figma sync model carries each brand's chart series. `--a63-chart-2` to `--a63-chart-5` vary on brand and mode together, so each now has a hidden Brand variable per mode (`chart/2/light`, `chart/2/dark`) with the browser's value for every brand, and the token's Mode variable aliases the one for its mode. In Figma the series follow the layer's Brand and Mode modes instead of showing the default brand's colours. The four tokens leave `computed` and `atom63.computed-values.json`.

## 0.1.0-beta.11

### Minor Changes

- [#336](https://github.com/atom63/atom63-design-system/pull/336) [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de) Thanks [@atom63](https://github.com/atom63)! - `--a63-chart-2` to `--a63-chart-5` now turn the hue of `--a63-chart-1` (the brand) by fixed steps at a set lightness and chroma, instead of fixed teal, amber, violet and rose, so no series lands on the brand on any brand, the violet brand and wallpaper brands included. Every series reaches 3:1 against the page and the panel in every theme and mode, and in dark mode `--a63-chart-1` is the brand's 400 step. `@atom63/styles/compat/a63-from-shadcn` maps the chart tokens from shadcn's `--chart-1..5`. The content-colour rule now points chart series at the chart tokens and the Chart component.

### Patch Changes

- [#332](https://github.com/atom63/atom63-design-system/pull/332) [`a5e997e`](https://github.com/atom63/atom63-design-system/commit/a5e997ec97a7dca091e32beb86f8b7a9c6ab00bc) Thanks [@atom63](https://github.com/atom63)! - `--a63-text-secondary` and `--a63-text-tertiary` now follow `--a63-surface-tint`: they mix toward brand 800 in light mode and brand 100 in dark mode by three tenths of the tint (the terminal theme's dark tertiary text lightens toward brand 100 the same way). At tint 0 they are unchanged. At 50% and 100% tint they keep WCAG AA 4.5:1 on the page, the panel and the muted surface for every brand, theme and mode; before, the tertiary text fell to 3.64:1 and the secondary text to 4.17:1 on the muted surface.

## 0.1.0-beta.10

### Minor Changes

- [#323](https://github.com/atom63/atom63-design-system/pull/323) [`b496558`](https://github.com/atom63/atom63-design-system/commit/b496558edfb8fed1fe7a4cf89a89a56da978b5f1) Thanks [@atom63](https://github.com/atom63)! - Add the optional `display-hero` text role (`--a63-type-display-hero-*`, `text-display-hero`): a fluid marketing headline from the `10xl` step to 72px. The display roles gain `--a63-type-<role>-letter-spacing`, and `--a63-font-display` names the headline font (it defaults to `--a63-font-app`). Existing role values are unchanged.

- [#315](https://github.com/atom63/atom63-design-system/pull/315) [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d) Thanks [@atom63](https://github.com/atom63)! - A nested `[data-a63-brand]` or `[data-a63-surface]` scope without a mode (a `UIProvider` that passes only `brand` or `surface`) now re-declares the mode roles that read the brand or neutral ramp: the surfaces, text, borders, `--a63-text-accent`, `--a63-focus-ring`, `--a63-selected-accent-*`, `--a63-choice-card-checked-*`, the badge, skeleton, toggle and widget mode tokens, and the Aqua and Terminal mode overrides. They follow the nearest mode scope through the new `--a63-if-light` / `--a63-if-dark` switch. Add `--a63-border-danger` for invalid control borders (step 600 at 62% in light mode, step 500 in dark mode). Input, Textarea, Select, Autocomplete, InputOTP, Checkbox and Radio draw invalid borders with it and a focused invalid border and ring with `--a63-status-danger`; LoadMoreTrigger's Retry label uses `--a63-text-danger`, and its error icon, FeedbackState's error accent and AlertDialog's destructive accent use `--a63-status-danger`.

## 0.1.0-beta.9

### Minor Changes

- [#288](https://github.com/atom63/atom63-design-system/pull/288) [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071) Thanks [@atom63](https://github.com/atom63)! - Add the danger status role: `--a63-status-danger` (step 600 in light mode, 500 in dark mode) with `-foreground`, `-subtle` and `-subtle-foreground`, for error icons, borders and tints. `--a63-action-danger` stays the danger button fill. The contrast test now checks `--a63-status-danger` (3:1) and `--a63-text-danger` (4.5:1) in every theme and mode, and `compat/a63-from-shadcn.css` maps both from `--destructive`.
  
  Alert's error tone draws its icon, border and fill from `--a63-status-danger` and its action label in `--a63-text-danger`, and its action sits at the inline end, so it no longer covers the title in right-to-left layouts. In `@atom63/mdx`, KeyIdea's eyebrow and the active PageTableOfContents link use `--a63-text-accent`; Compare's negative item, StatCard's down trend, the MermaidDiagram and live-preview error text use `--a63-text-danger`; the error Callout and Compare's negative marker use `--a63-status-danger`. The CLI agent index lists the new tokens.

### Patch Changes

- [#291](https://github.com/atom63/atom63-design-system/pull/291) [`9d419a3`](https://github.com/atom63/atom63-design-system/commit/9d419a3c93fb3bd92cbecff32176b0c637ce402c) Thanks [@atom63](https://github.com/atom63)! - Fix component behaviour and accessibility gaps from the readiness review:
  
  - `SearchField` forwards a consumer `ref` to its input and draws `size` and `invalid` on its chrome.
  - `Field` links its `FieldDescription` and `FieldError` to the control with `aria-describedby` (and sets `aria-invalid` while an error shows), keeping any ids the control already lists.
  - `SegmentedControl` spreads extra props onto its root, forwards a `ref`, and works uncontrolled with `defaultValue`; `value` and `onValueChange` are now optional.
  - `ScrollableList` keeps both chevron controls mounted (hidden and inert at an edge) and moves focus to the other control when the focused one reaches its edge; it takes `scrollStartLabel` and `scrollEndLabel`, and spreads extra props onto its root, so `aria-label` names the list.
  - A collapsed `offcanvas` `Sidebar` is inert, so its links leave the tab order and the accessibility tree.
  - An active `SidebarMenuButton` or `SidebarMenuSubButton` (and so an active `SidebarNavTree` link) sets `aria-current="page"`.
  - `LoadMoreTrigger` keeps one live region mounted in every state (empty while hidden), so a change of state is announced.
  - `DestinationLink` gets a recipe (`.a63-DestinationLink`, also at `@atom63/ui-react/recipes/destination-link.css`): primary text, underline, accent on hover, an outline focus ring and a gap before the indicator.
  - `--a63-skeleton-base` is declared on every light and dark scope, so a Skeleton inside a dark-scoped `UIProvider` uses the dark muted surface.

- [#287](https://github.com/atom63/atom63-design-system/pull/287) [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1) Thanks [@atom63](https://github.com/atom63)! - A pressed neutral Toggle now uses the high-emphasis neutral solid (`--a63-action-neutral`), so it is clearly different from an unpressed one in every theme. Before, it used the segment plate and looked the same as an unpressed toggle. The fill is now the `--a63-toggle-on-background` and `--a63-toggle-on-foreground` tokens, and the terminal theme sets them to reverse video (phosphor ink fill, page-coloured text), because its neutral solid is close to its page. Toggle, ToggleGroup, PanelSettingButton, Radio, Rating, Progress, the shared menu recipe and Tabs now repaint their selected, pressed, checked or highlighted state in the system `Highlight` colours in forced-colors mode. Under reduced motion, an indeterminate Progress fills its track with stripes instead of a still 40% bar. Menu group labels drop their 0.75 opacity, so they meet text contrast.

- [#305](https://github.com/atom63/atom63-design-system/pull/305) [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba) Thanks [@atom63](https://github.com/atom63)! - The reverse shadcn bridge (`@atom63/styles/compat/a63-from-shadcn`) now defines every `--a63-*` token the `@atom63/ui-react` recipes read without a fallback: the space half steps, selected and disabled roles, subtle status and category colors, the display type roles, the app font, control feedback motion, icon sizes and the flat surface and overlay archetype slots. Colors derive from the shadcn variables, so they follow the host's light and dark mode. A shadcn host that loads only the bridge and the recipes no longer gets collapsed spacing or transparent selected states.

## 0.1.0-beta.8

### Minor Changes

- [#236](https://github.com/atom63/atom63-design-system/pull/236) [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65) Thanks [@atom63](https://github.com/atom63)! - Amount takes `fraction="raised" | "baseline"` (default `raised`): `baseline` keeps the half-size fraction on the baseline of the integer digits. The amount contract lists the values as `amountFractions`, and `@atom63/styles/tailwind` adds the `amount-fraction-baseline` utility. On iOS, `AtomAmountText` takes `fraction: .raised | .baseline` (`AtomAmountFraction`).

- [#182](https://github.com/atom63/atom63-design-system/pull/182) [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-border-input`, the border for form controls a person has to find. It reaches WCAG 1.4.11's 3:1 against the page, the panel and the field fill on every theme, brand, mode and surface (surface step 10 in light mode, step 9 in dark mode, and phosphor values in the terminal theme). Input, Textarea, Select, InputOTP, Autocomplete, Checkbox, Radio, Switch and the Slider thumb now draw their borders with it; decorative edges keep `--a63-border-control`. The shadcn `input` role and the reverse shadcn bridge map to the new token.

- [#220](https://github.com/atom63/atom63-design-system/pull/220) [`70edde7`](https://github.com/atom63/atom63-design-system/commit/70edde79b9f3bab35680c2c471b4a23d65bb0984) Thanks [@atom63](https://github.com/atom63)! - Adds `--a63-gradient-brand-fade`, a vertical hero gradient that fades from the brand into the page (brand 800 at the top, brand 700 at the end of the dark zone, then `--a63-surface-page`), declared per mode so it follows theme, brand and mode. `--a63-gradient-brand-fade-dark-zone` (50%) is the top share of the hero where white on-media text and overlay controls reach WCAG AA on every brand; content over the faded part uses the page tokens. The contrast tests check white on brand 700 and 800 for every brand.

- [#214](https://github.com/atom63/atom63-design-system/pull/214) [`07e274e`](https://github.com/atom63/atom63-design-system/commit/07e274ee36c53520a3e23f1617e84377f1653ed0) Thanks [@atom63](https://github.com/atom63)! - Adds display type: the scale steps `10xl` (40px) and `11xl` (56px) and the text roles `display` and `display-large` (weight 600, strong 700; iOS draws them as `largeTitle`), with `text-display` and `text-display-large` utilities, plus an `amount-fraction` utility for a small, raised fraction in an amount. Adds gradients: `--a63-gradient-brand` (brand ramp 500 to 700) and `--a63-gradient-brand-subtle` (50 to 100), declared with the ramp so nested brands get their own, and `--a63-gradient-scrim` for text over photos.

- [#194](https://github.com/atom63/atom63-design-system/pull/194) [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3) Thanks [@atom63](https://github.com/atom63)! - Add seven semantic tokens with light and dark values: `--a63-control-outline-background`, `--a63-control-outline-hover-background` and `--a63-control-outline-hover-border` (outline Button and the button-group ConnectedPanel), `--a63-alert-background` (default Alert), `--a63-choice-card-checked-border` and `--a63-choice-card-checked-background` (a checked FieldLabel) and `--a63-surface-recessed` (the Command panel). Those recipes read the tokens instead of branching on dark mode, and look the same.

- [#221](https://github.com/atom63/atom63-design-system/pull/221) [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-action-disabled-background`, `--a63-action-disabled-foreground` and `--a63-action-disabled-border`, the neutral colors of a disabled action. They alias the muted surface, surface step 9 and the subtle border in each mode, so they follow every theme, brand and surface; the label keeps about 3:1 on the fill. A disabled Button with a fill or a border (default, primary, secondary, destructive, destructive-outline, outline and dashed) now draws a grey fill, a subtle border and a muted label instead of keeping its full fill and fading only the label. Ghost, link, overlay and glass still fade only the label, now with `--a63-action-disabled-opacity`. A loading Button keeps its look.

- [#230](https://github.com/atom63/atom63-design-system/pull/230) [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d) Thanks [@atom63](https://github.com/atom63)! - Selection is neutral by default. `--a63-selected-background` is now the muted surface and `--a63-selected-foreground` the primary text color; the previous primary wash and accent text move to the new `--a63-selected-accent-background` and `--a63-selected-accent-foreground` (Tailwind `selected-accent` and `selected-accent-foreground`). Item, Table (on the container, for selected rows), SidebarMenuButton, SidebarMenuSubButton and the SidebarNavTree items take `tone` (`neutral` by default, or `accent`). SidebarNavTree's active row is now a neutral plate with primary text; `tone="accent"` keeps the accent text. Slider and Progress take `tone` (`accent` by default, or `neutral` for a primary-text fill on the muted track). Progress exports `ProgressProps`.

- [#235](https://github.com/atom63/atom63-design-system/pull/235) [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9) Thanks [@atom63](https://github.com/atom63)! - Add the phone form factor. `[data-a63-form-factor='phone']` sets the type steps to the iOS text sizes (body 17px, subhead 15px, footnote 13px, title-2 22px, large-title 34px) and control sizing to the iOS ramp (36/40/44/48/52px, labels at body size) inside it. The text roles are redeclared on that scope, so `text-body` and the other roles follow it. The page outside the scope is unchanged.

- [#238](https://github.com/atom63/atom63-design-system/pull/238) [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives grouped lists the iOS 26 Settings proportions. Two new tokens are declared only in the phone scope: `--a63-inset-row-min-size` (52px) and `--a63-inset-group-radius` (`--radius-2xl`, 18px at defaults). `ItemGroup variant="inset"` reads them with fallbacks: its default and `sm` rows, static or interactive, are at least 52px tall on a phone, and the card takes the 18px corner; outside a phone the rows keep their control-height floor and the card keeps `--radius-lg`. SwiftUI `AtomListSection` rows are at least 52pt tall, scaled with Dynamic Type, on an 18pt continuous corner, and `AtomToggle` and `AtomSelectionRow` drop their own 44pt floor inside a section so every row is the same height.

- [#235](https://github.com/atom63/atom63-design-system/pull/235) [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-control-font-size-secondary`, set only by the phone form factor (subhead size, 15px). Item, Field, Form, Frame and ConnectedPanel descriptions read it with a fallback to `--a63-control-font-size-sm`, so on a phone a description sits below its 17px title and other scopes are unchanged.

- [#237](https://github.com/atom63/atom63-design-system/pull/237) [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives Switch the iOS 26 shape: a 1.375rem pill knob 1.6 times as wide as it is tall, on a track of about 63 by 28px. A new `--a63-switch-thumb-aspect` token (1 by default, a round knob) sets the knob's width over its height, and the Switch track is the knob plus one knob height of travel. `ItemGroup` gains `surface` (`card` | `muted`, default `card`, `data-surface`): `surface="muted"` fills an inset group with `--a63-surface-muted`, the grey card for a white page. SwiftUI `AtomListSection(surface: .muted)` mirrors it.

- [#240](https://github.com/atom63/atom63-design-system/pull/240) [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7) Thanks [@atom63](https://github.com/atom63)! - Button gains `tone="muted"` for ghost buttons: the glyph and label rest in the secondary text colour and go to full contrast on hover, keyboard focus, press and while a menu is open. The contract lists the tones `neutral` (default) and `muted`. Icon-only Button sizes and the Dialog close button draw their glyph from the new `--a63-control-icon-only-size-*` tokens, 24/14, 28/16, 32/18, 36/20 and 40/22, so web icon buttons get larger glyphs; labelled buttons and the iOS and phone scopes are unchanged.

- [#219](https://github.com/atom63/atom63-design-system/pull/219) [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28) Thanks [@atom63](https://github.com/atom63)! - Adds `--radius-pill`, a fixed `9999px` radius that stays a circle or capsule at any size and on every radius axis value, with a `rounded-pill` Tailwind theme entry. The Tailwind `rounded-full` utility now draws `--radius-pill` too, so it is a true circle at any size; the `--radius-full` CSS variable is unchanged and stays the soft step. Components that promise a circle or pill now use `--radius-pill`: Button `shape="round"`, the dashed Button, the spinner and the indicator, Switch, Radio, Slider, the toggle-group pills, Badge and carousel dots, the input-group button, the carousel, scrollable-list and lightbox overlay buttons, the scroll-area thumb, the card overlay button and cursor label, the widget state badge, and the Avatar and WidgetAvatar fallback radius. A round Button larger than 56px is now a circle instead of a rounded square.

- [#200](https://github.com/atom63/atom63-design-system/pull/200) [`6701b2b`](https://github.com/atom63/atom63-design-system/commit/6701b2b67daf3c920c84aa87a72a498d27bf31d6) Thanks [@atom63](https://github.com/atom63)! - Removes the `--size-0` … `--size-96` primitives and their Figma variables. They duplicated `--spacing-0` … `--spacing-96` value for value; use `--spacing-*` instead.

- [#241](https://github.com/atom63/atom63-design-system/pull/241) [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b) Thanks [@atom63](https://github.com/atom63)! - Text without a size class now takes the body role (15/23 on the web, 17/22 in a phone scope) instead of the browser's 16/24: `@atom63/styles` sets it on `body` and `[data-a63-form-factor]`, and the `@atom63/ui-react` reset sets it on `Atom63Theme` and `UIProvider` (which used the `sm` step, 13/20, before). `html` keeps the browser size, so `1rem` is still 16px.
  
  Density now applies once, on `<html>` or on a nested scope such as `<UIProvider density="compact">`. Every `:root` token built on `--a63-space-unit` (the space steps, control heights and paddings, row padding, control, menu, toggle and trigger gaps) is declared again on `[data-a63-density]`, so a nested scope recomputes it, and the design-language and phone scopes keep their height ramp inside a density scope. `--a63-density-scale` stays 1 in every density, so compact controls scale by 0.875 (32px to 28px), rounded to whole pixels: control heights, the phone inset row floor and row block padding use `round(nearest, …, 1px)` instead of 0.79 on the root and 0.9 with unchanged spacing on a nested scope.

- [#192](https://github.com/atom63/atom63-design-system/pull/192) [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-shadow-color`, the ink of drop shadows (black in every theme). The Card, Slider, Switch and ToggleGroup recipes take their shadow and edge colors from it, and the Card media overlay takes its scrim and icon button colors from `--a63-media-stage` and `--a63-on-media-foreground`, with no visual change. The overlay's top-end corner is now logical, so it mirrors in right-to-left layouts. The reverse shadcn bridge defines the shadow, media and on-media tokens for hosts that skip the foundation.

- [#228](https://github.com/atom63/atom63-design-system/pull/228) [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb) Thanks [@atom63](https://github.com/atom63)! - Adds `--a63-surface-raised-shadow`, a soft lift for borderless raised surfaces; aqua, retro and terminal point it at their own surface shadow. Card takes `variant="filled"` (muted fill, no border) and `variant="elevated"` (panel fill, soft shadow, no border). Button takes `variant="raised"` (panel fill, primary text, soft shadow, no border); with `shape="round"` it is the floating button over a map or a light photo. Web-only for now. ToggleGroup pills are now drawn by their muted fill alone, without a border. The Button contract and docs say when to use `default` (neutral solid) and `primary` (the main action in the brand colour).

- [#152](https://github.com/atom63/atom63-design-system/pull/152) [`ada3ca5`](https://github.com/atom63/atom63-design-system/commit/ada3ca5b4a97a0195f7398b55146ce5929fa5566) Thanks [@atom63](https://github.com/atom63)! - Text roles, an 11px step and media roles.
  
  - Text roles named after the Apple HIG text styles: `large-title`, `title-1`, `title-2`, `title-3`, `headline`, `body`, `callout`, `subhead`, `footnote`, `caption-1` and `caption-2`. Each has `--a63-type-<role>-font-size`, `-line-height`, `-font-weight` and `-font-weight-strong`, on a step of the web scale, with its iOS `Font.TextStyle` recorded in the token source. Tailwind gets `text-<role>` and `text-<role>-strong`, which set size, line height and weight together.
  - A `2xs` step (11px on 13px) at the bottom of the type scale, with `text-2xs`.
  - `--a63-media-surface`: an opaque dark neutral for media areas that does not follow the mode. The roles table exposes `media-stage`, `media-surface`, `media-scrim` and the `on-media-*` tokens to Tailwind and the shadcn bridge.

- [#229](https://github.com/atom63/atom63-design-system/pull/229) [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-text-tertiary`, a third text grey for placeholders, meta and timestamps that keeps WCAG AA 4.5:1 on the page, panel, field fill and muted fill in every theme and mode; every field placeholder now uses it. Add `variant="filled"` (a muted fill, no resting border) and `variant="plain"` (no border or fill, a separator below) to `Input`, `InputGroup` and `SearchField`, with `inputVariants` and `InputVariant` in the input contract.

### Patch Changes

- [#197](https://github.com/atom63/atom63-design-system/pull/197) [`c537c27`](https://github.com/atom63/atom63-design-system/commit/c537c278e6b56f6b5dea557ad8b22b1ef75a4ea2) Thanks [@atom63](https://github.com/atom63)! - The reverse shadcn bridge declares the media and on-media tokens once; a duplicate block with the same values is removed.

- [#225](https://github.com/atom63/atom63-design-system/pull/225) [`addae94`](https://github.com/atom63/atom63-design-system/commit/addae94c49a53d5e930509a5ab46e8b8e4955079) Thanks [@atom63](https://github.com/atom63)! - The display text role descriptions say how iOS draws them: at the web size, scaled with Dynamic Type like largeTitle, through AtomDisplayRole and AtomAmountText in Atom63UI.

- [#193](https://github.com/atom63/atom63-design-system/pull/193) [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` takes its background from `--a63-surface-sidebar` (muted in light mode, page in dark mode) instead of branching on dark mode in its recipe; it looks the same. The reverse shadcn bridge maps `--a63-surface-sidebar` to the host's `--sidebar`, falling back to `--muted`.

## 0.1.0-beta.7

### Minor Changes

- [#125](https://github.com/atom63/atom63-design-system/pull/125) [`5047bc7`](https://github.com/atom63/atom63-design-system/commit/5047bc7b069223eb1949cbe4ce323bd7275a85cc) Thanks [@atom63](https://github.com/atom63)! - The Figma sync model (`@atom63/styles/figma-sync.json`) and the token manifest name the Figma collections without the `Atom63` prefix: `Theme`, `Contract`, `Semantic`, `Foundation`, `Mode`, `Brand`, `Surface`, `Design Language`, `Input`, `Density`, `Radius`, `Type Scale`, `Font` and `Window Size`.

- [#122](https://github.com/atom63/atom63-design-system/pull/122) [`6c2845b`](https://github.com/atom63/atom63-design-system/commit/6c2845b4d4faeee76c0a08c10e289d6c7518c337) Thanks [@atom63](https://github.com/atom63)! - The Figma sync model (`@atom63/styles/figma-sync.json`) writes a color at an opacity, `color-mix(… var(--x) N%, transparent)`, as a composed value `{ "composed": { "alias": "--x", "opacity": N } }`, so it keeps its alias in every mode. `--a63-focus-ring` moves back to the Semantic collection this way. Every variable also carries `codeSyntax` (`var(--token)`) and Figma `scopes` from the rules in `scripts/lib/figma-sync-rules.mjs`. The iOS token graph resolves composed values the same way.

- [#150](https://github.com/atom63/atom63-design-system/pull/150) [`7ab659e`](https://github.com/atom63/atom63-design-system/commit/7ab659e77f34a4fe6195ef91a4102a1784931d5c) Thanks [@atom63](https://github.com/atom63)! - Semantic roles now come from one table, and the role set covers what shadcn leaves out.
  
  - `src/tailwind/roles.json` maps every role to its `--a63-*` token. `generate:roles` writes the semantic block of `tailwind/theme.css` and all of `compat/shadcn.css` from it, and `check:roles` fails when they drift or a role points at an undeclared token.
  - New roles: `destructive-foreground`, `info-foreground`, `success-foreground`, `warning-foreground`, `surface-sunken`, `selected` and `selected-foreground`, and `chart-1` to `chart-5`. New tokens behind them: `--a63-selected-background`, `--a63-selected-foreground`, `--a63-chart-1` to `--a63-chart-5` and `--a63-surface-sidebar`.
  - `--a63-status-{info,success,warning}-foreground` use the same auto-contrast step as the primary foreground instead of white. Text on solid warning and success fills now passes AA (it was 2.15:1 to 3.95:1).
  - `sidebar` resolves to `--a63-surface-sidebar` in both bridges: the muted surface in light mode and the page surface in dark mode. Before, the Tailwind `bg-sidebar` utility stayed on the muted surface in dark mode while `var(--sidebar)` switched to the page surface.
  - The pink (b4) and red (b6) brands use ramp step 700 for `--a63-brand-text`, like orange (b2), so `--a63-text-accent` and `--a63-selected-foreground` stay at AA on the selected wash (b6 was 4.1:1 to 4.5:1 in light mode).
  - `compat/shadcn.css` declares its aliases on `:root`, `.light`, `.dark` and `[data-a63-mode]`, so a nested `.dark` subtree gets its own values.

- [#151](https://github.com/atom63/atom63-design-system/pull/151) [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51) Thanks [@atom63](https://github.com/atom63)! - Tints and category colors are semantic roles.
  
  - `@atom63/styles` adds `-subtle` and `-subtle-foreground` pairs for destructive, info, success and warning (`--a63-action-danger-subtle`, `--a63-status-*-subtle`), and `--a63-category-<hue>`, `-subtle` and `-subtle-foreground` for all 22 palette hues, including slate, gray, zinc and stone, which had no token before. Every tint is a 14% wash mixed in oklab. The roles table exposes them as `destructive-subtle`, `info-subtle`, `success-subtle`, `warning-subtle` and `category-<hue>(-subtle)(-foreground)`.
  - The amber category uses the warning ramp, so amber chips and warning chips are one hue.
  - The `--a63-badge-*` contract tokens stay as aliases of the new roles.
  - `@atom63/ui-react`: Badge reads the semantic tints. Palette chips move from a 15% to a 14% tint, error chips from 12% to 14%, and amber chip text from amber-800 to warning-800 (amber-400 to warning-400 in dark mode).

### Patch Changes

- [#92](https://github.com/atom63/atom63-design-system/pull/92) [`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-badge-error-foreground` (danger 700 in light mode, danger 400 in dark mode) and use it for the `error` Badge text. The badge used the danger action fill as its text color, which fell to about 2.5:1 contrast on its tint in every dark theme.

- [#145](https://github.com/atom63/atom63-design-system/pull/145) [`8087c69`](https://github.com/atom63/atom63-design-system/commit/8087c69bcce189266b1c90221987e654bab72f21) Thanks [@atom63](https://github.com/atom63)! - `--a63-focus-ring` reaches WCAG 1.4.11's 3:1 against the control and the page in every brand, theme and mode: brand step 600 in light mode and 400 in dark mode. It was the brand's 500 at 30% opacity, about 1.3–1.7:1 on every surface. The token moves from the brand actions to the mode semantics (in Figma, from the Semantic collection to Mode), so it follows a nested light or dark scope.

## 0.1.0-beta.6

### Minor Changes

- [#57](https://github.com/atom63/atom63-design-system/pull/57) [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217) Thanks [@atom63](https://github.com/atom63)! - Add media and on-media color tokens for controls over photos and video. Media colors are unknowable, so these tokens hold in every theme:
  
  - `--a63-media-stage` (black) and `--a63-media-scrim` (black 70%) for the area behind full-screen media.
  - `--a63-on-media-foreground`, `--a63-on-media-surface` (+ `-strong`), `--a63-on-media-border`, `--a63-on-media-ring` and `--a63-on-media-veil` (+ `-strong`) for controls that sit on it.
  
  They alias the black and white alpha steps. `compat/a63-from-shadcn` defines them too.
  
  ui-react's MediaLightbox, VideoDialog and VideoModal now read these tokens instead of literal colors. The lightbox's `--a63-lightbox-on-media-*` hooks stay and point at them. Snapping to the alpha steps moves the lightbox control backplate from 55% to 60% black, its border from 16% to 20% white and its focus ring from 85% to 90% white. VideoModal's "No video available" placeholder follows the theme's muted surface and secondary text.

- [#29](https://github.com/atom63/atom63-design-system/pull/29) [`f89eda9`](https://github.com/atom63/atom63-design-system/commit/f89eda9abc960caf880b57b1e41f73a7b4e8dd68) Thanks [@atom63](https://github.com/atom63)! - Remove the duplicate default surface ramp. `tokens/foundation/aliases.css` and `aliases.tokens.json` declared the 24 `--surface-light-*` / `--surface-dark-*` defaults a second time; `surface.resolver.json` already provides them at `:root` through its default n1 context. The exports `@atom63/styles/tokens/foundation/aliases` and `@atom63/styles/tokens/foundation/aliases.tokens.json` are removed. Values do not change for anyone importing `@atom63/styles` or `@atom63/styles/tokens`. A stylesheet that imports only `tokens/foundation` must also import `tokens/surface` for the surface ramp. The Figma sync model does not change: it already listed these variables once, in the Surface collection.

- [#32](https://github.com/atom63/atom63-design-system/pull/32) [`2f46468`](https://github.com/atom63/atom63-design-system/commit/2f46468f5a4b1b223f6a4235f15a47e2a0f393f4) Thanks [@atom63](https://github.com/atom63)! - Themes reach the token manifest and the Figma sync model. The manifest now includes `src/themes/` with a `theme` layer. The Figma model gains an **Atom63 Theme** collection with eight modes, one per theme × mode (`modern-light` … `terminal-dark`). Every token a theme overrides moves there, and each mode holds the value the browser resolves for that theme and mode. That is 31 variables from Contract, 8 from Mode, and theme-only hooks. A theme value Figma cannot hold, such as retro's four-sided rim border color, keeps its token in its own collection with the default value, with the reason listed in `skipped`. Variable modes need a Figma Professional plan or higher (up to 10 modes per collection). The Atom63 Figma plugin moves the affected variables on the next sync and keeps existing designs bound.

### Patch Changes

- [#26](https://github.com/atom63/atom63-design-system/pull/26) [`be6077c`](https://github.com/atom63/atom63-design-system/commit/be6077c79fc1d3126427f9e44dc8f9446a06bbcd) Thanks [@atom63](https://github.com/atom63)! - The primary action block of the brand axis (`--a63-action-primary`, hover, foreground, text shadow, `--a63-brand-text`, `--a63-focus-ring`, and the b2 and b3 exceptions) is now generated from the DTCG resolver `src/tokens/brand-action.resolver.json` into `brand-action.css`. `brand.css` only imports the two generated files. Values and selectors do not change. The DTCG build supports resolver sets with their own selector, contexts with no tokens, token descriptions as CSS comments, and an empty shadow list as `none`.

- [#25](https://github.com/atom63/atom63-design-system/pull/25) [`0a538ef`](https://github.com/atom63/atom63-design-system/commit/0a538ef579c3841dcfae600403ce98f47053bd52) Thanks [@atom63](https://github.com/atom63)! - The brand ramp (`--a63-brand-50..950` for b1–b6 and `auto`) is now generated from the DTCG resolver `src/tokens/brand-ramp.resolver.json` into `brand-ramp.css`, which `brand.css` imports. Values and selectors do not change. The DTCG build supports `$extensions["io.atom63.derive"]` for tokens whose CSS value is computed, such as the `auto` ramp's runtime fallback.

- [#30](https://github.com/atom63/atom63-design-system/pull/30) [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077) Thanks [@atom63](https://github.com/atom63)! - The action, segment, badge and skeleton contracts are now generated from DTCG sources in `src/contracts/` (`action.tokens.json`, `segment.tokens.json`, `badge.resolver.json`, `skeleton.resolver.json`). Values and selectors do not change. Contract values with no DTCG type stay in hand-written `*.native.css` files, which the generated contract CSS imports. Every such value is listed with a reason in `src/tokens/native-values.json`, and `check:dtcg` fails on an unlisted one. The DTCG build also reads `src/contracts/`, accepts aliases to custom properties that the package's CSS still declares by hand, and supports `$extensions["io.atom63.css"].imports`.

- [#30](https://github.com/atom63/atom63-design-system/pull/30) [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077) Thanks [@atom63](https://github.com/atom63)! - The choice, control, field, marker, overlay, selection, surface, toggle, track and trigger contracts are now generated from DTCG token files in `src/contracts/`. Values and selectors do not change. Shadows are DTCG `shadow` values (layers with offsets, blur, spread and color), border styles are `strokeStyle`, and the exact CSS text is kept with `io.atom63.derive`. Image and gradient layers, backdrop filters, blend modes, transforms and an em-sized indicator stay in `*.native.css`, listed in `native-values.json`. The DTCG build writes shadow objects and stroke-style keywords.

- [#30](https://github.com/atom63/atom63-design-system/pull/30) [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077) Thanks [@atom63](https://github.com/atom63)! - The menu, environment and widget contracts are now generated from DTCG resolvers in `src/contracts/`, so every contract is generated. Their scopes are resolver sets with their own selectors, including the density, design-language and input axes, the radius override, the weather tones, and `@media` / `@supports` conditions. Values, selectors and source order do not change. Safe-area `env()` values, viewport heights, image layers, backdrop filters, blend modes and the iOS press transform stay in `*.native.css`, listed in `native-values.json`. The DTCG build accepts resolvers made of sets only and wraps a set in its `atRule`. `tokens:apply` only writes a single-mode change into an unconditional `:root` set, and explains when a token is declared only in conditional scopes.

- [#47](https://github.com/atom63/atom63-design-system/pull/47) [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac) Thanks [@atom63](https://github.com/atom63)! - Fix five text-contrast issues that the Storybook axe checks started reporting once the surface mixes moved to oklab. The colors involved are unchanged on the default surfaces, so these issues predate that change; the checks did not report them before. `@atom63/styles` adds `--a63-text-danger` (danger 600 in light mode, 400 in dark mode) for danger text; `--a63-action-danger` stays the fill of danger buttons. In `@atom63/ui-react`, field and form errors and destructive menu items use `--a63-text-danger`, so they reach 4.5:1 on dark surfaces (they were about 2.7:1). A highlighted item in a primary-tone menu shows its shortcut in the highlight foreground. Sidebar and nav-tree group labels use `--a63-text-secondary` instead of a translucent foreground, which fell below 4.5:1 in the terminal theme. A selected row in a framed table fills its cells with the selection color; its white text previously sat on the page surface.

- [#13](https://github.com/atom63/atom63-design-system/pull/13) [`948aa37`](https://github.com/atom63/atom63-design-system/commit/948aa3772be67e1a27c8e007c7e014d32a17d0ca) Thanks [@atom63](https://github.com/atom63)! - Fix the Figma variable model (`@atom63/styles/figma-sync.json`): nine variables that alias font
  stacks or easing curves were typed as numbers while their targets are strings, which Figma rejects
  when the plugin writes the alias. They are now strings, like the variables they point at, and the
  generator fails if an alias and its target ever disagree again.

- [#48](https://github.com/atom63/atom63-design-system/pull/48) [`78af86a`](https://github.com/atom63/atom63-design-system/commit/78af86a8af0f89a11b536109f4a0ef6e319478db) Thanks [@atom63](https://github.com/atom63)! - The Figma sync model (`@atom63/styles/figma-sync.json`) now places a computed token by the axes its value actually varies on, measured in the browser under every theme and mode. Twenty-nine variables that were frozen at their default move to the axis they follow: nine space steps to Density, twelve radius steps to Radius, six type steps to Type Scale, and the primary foreground and focus ring to Brand. The companion plugin moves them and keeps their bindings. Fifty-nine variables vary on more axes than one Figma collection can hold; they keep their default value and are listed in the new `computed` array with the axes they vary on and their CSS expression.

- [#28](https://github.com/atom63/atom63-design-system/pull/28) [`0b83864`](https://github.com/atom63/atom63-design-system/commit/0b8386419fb36738ea80a142b38ba523fb281983) Thanks [@atom63](https://github.com/atom63)! - `tokens:apply` accepts version 2 token patches: a list of changes per Figma collection mode, each a literal value or an alias to another token. A change in a multi-mode collection (Mode, Brand, Surface) is written into the DTCG resolver context of that mode, and a re-pointed variable becomes a DTCG alias. Changes that cannot be written are listed with a reason, and nothing is written: an alias in code set to a raw value, a value computed in CSS, and a token shared by every brand but changed for one. Version 1 patches still apply.

- [#34](https://github.com/atom63/atom63-design-system/pull/34) [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles` no longer generates or ships `generated/atom63.figma-tokens.json`. It had no package export and no known consumer; the Figma plugin reads `@atom63/styles/figma-sync.json`, which is unchanged. `@atom63/ui-react` drops its unused direct `date-fns` dependency; `react-day-picker` still brings its own copy, so Calendar behavior does not change.

- [#24](https://github.com/atom63/atom63-design-system/pull/24) [`85c29a5`](https://github.com/atom63/atom63-design-system/commit/85c29a53491c3c96ca3076e0964d138d5ec9ff75) Thanks [@atom63](https://github.com/atom63)! - Status accents (`--a63-status-info`, `--a63-status-success`, `--a63-status-warning`) now use step 600 in light mode and step 500 in dark mode. Icons drawn in these colors, such as the alert icons, the copy check and the load-more status, reach WCAG's 3:1 for graphics in both modes; success and warning on the light page were 2.3:1 and 2.0:1. The Swift tokens for Atom63UI are now generated from the same semantic tokens, so iOS picks up the web values, including the brand-600 primary action.

- [#49](https://github.com/atom63/atom63-design-system/pull/49) [`f321b96`](https://github.com/atom63/atom63-design-system/commit/f321b961a259bcbfe422f07387ca72856f6f912d) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles` generates `atom63.computed-values.json`: the browser-resolved values of the variables in the Figma sync model's `computed` list, for every combination of the axes they vary on. The iOS package reads it so that `AtomTheme(skin:brand:surface:)` follows the web's skin, brand and surface axes; the file is not part of the npm package.

- [#27](https://github.com/atom63/atom63-design-system/pull/27) [`2cd2cb1`](https://github.com/atom63/atom63-design-system/commit/2cd2cb17474284abf5b58c47e864f4127190677d) Thanks [@atom63](https://github.com/atom63)! - The mode-scoped semantic layer (`semantics.css`: surfaces, text, borders, the neutral and danger actions and status accents for light and dark mode, plus the mode-agnostic surface tint and scrim) is now generated from the DTCG resolver `src/tokens/semantics.resolver.json`. The surface-tint `color-mix()` formulas are declared as `io.atom63.derive` expressions over their inputs. Values and selectors do not change. The DTCG build lets a resolver name the selector of each context, which the mode axis uses for its `.light` / `.dark` classes.

- [#54](https://github.com/atom63/atom63-design-system/pull/54) [`3de1dce`](https://github.com/atom63/atom63-design-system/commit/3de1dcee52dc86436a0530d6849727705bc48945) Thanks [@atom63](https://github.com/atom63)! - `--font-family-mono` lists a Simplified Chinese face for each platform before the generic `monospace`: PingFang SC, Microsoft YaHei, Noto Sans Mono CJK SC and WenQuanYi Zen Hei Mono. Before, CJK text in monospace fell back to whichever CJK font the system picked, and on Linux that choice changed between runs.

- [#47](https://github.com/atom63/atom63-design-system/pull/47) [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac) Thanks [@atom63](https://github.com/atom63)! - Color mixes that take a surface, text or border color now interpolate in oklab instead of oklch. The n2–n6 surface palettes are slightly tinted, and browsers disagree on the hue of a color that close to gray: Chrome took the brand's hue even at a 0% tint, so n2–n6 surfaces were tinted toward the brand in Chrome only, and the aqua, terminal and retro themes rendered differently in Chrome than in Safari and Firefox. With oklab every browser renders the same color. The default n1 surfaces do not change; Chrome's n2–n6 surfaces return to their palette hue, and the aqua, terminal and retro themes in Safari and Firefox now match Chrome. Mixes of two chromatic colors are unchanged.

- [#16](https://github.com/atom63/atom63-design-system/pull/16) [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b) Thanks [@atom63](https://github.com/atom63)! - Meet WCAG AA contrast for the primary action and badges. `--a63-action-primary` now uses brand step 600 (700 for b3), so white labels reach 4.5:1. The new `--a63-text-accent` token carries the brand as text: the per-brand `--a63-brand-text` in light mode and step 400 in dark mode. Components that used the primary fill as text now use it. Badge foregrounds move to steps 700/800, and info, success and warning get their own badge foreground tokens. The auto-contrast switch for custom brand colors moves from the 3:1 point to where near-white and near-black give equal contrast.

- [#45](https://github.com/atom63/atom63-design-system/pull/45) [`b8a42d8`](https://github.com/atom63/atom63-design-system/commit/b8a42d86c445889f24ca80ca63e2c8433b9ae778) Thanks [@atom63](https://github.com/atom63)! - The radius and effects foundations, the space and motion intents, and the radius, font and type-scale axes are now generated from DTCG sources. Radius, font and type-scale are resolvers with one modifier each (`data-a63-radius`, `data-a63-font`, `data-a63-type-scale`); motion keeps its reduced-motion overrides as a resolver set under `@media (prefers-reduced-motion: reduce)`. Values and selectors do not change, and the token manifest and Figma sync model are byte-identical. The DTCG build now accepts the `fontWeight` type. Only the responsive type scale is still written in CSS.

- [#31](https://github.com/atom63/atom63-design-system/pull/31) [`38430d0`](https://github.com/atom63/atom63-design-system/commit/38430d06d2a691a43beb177906d2c8270e14b84c) Thanks [@atom63](https://github.com/atom63)! - The four themes (modern, aqua, retro, terminal) are now generated from DTCG resolvers in `src/themes/`. Each theme scope (the theme itself, and the theme in light or dark mode) is a resolver set with its own selector, and the sets keep source order. Values and selectors do not change. A theme's shadows are typed DTCG shadows, its border styles are `strokeStyle`, and its private helpers such as `--retro-bevel-drop` are tokens. Image and gradient layers, backdrop filters and blend modes stay in `*.native.css`, listed in `native-values.json`. The DTCG build and `tokens:apply` read `src/themes/`.

- [#46](https://github.com/atom63/atom63-design-system/pull/46) [`b784cf5`](https://github.com/atom63/atom63-design-system/commit/b784cf5413e82a0343162ef1824ed73e9c19850d) Thanks [@atom63](https://github.com/atom63)! - The responsive type scale is now generated from `src/tokens/foundation/typography.resolver.json`. Its breakpoints are one Viewport modifier (xs, sm, md), written from the same values both as the `@media (min-width: …)` blocks on `:root` and as the `[data-window-size]` rules, so the two can no longer drift apart. Each step is a DTCG dimension with the formula `calc({$value} * var(--typography-scale, 1))`. The `.text-scale-*` classes are resolver sets under `@layer base`, and the `small` element style moves to `typography.native.css`. Declarations, values and selectors do not change. The DTCG build gains `{$value}` in derive expressions and explicit `emit` targets for a modifier. Every token in the manifest is now generated from DTCG or listed as a CSS-native value.

## 0.1.0-beta.5

### Patch Changes

- [#8](https://github.com/atom63/atom63-design-system/pull/8) [`4713698`](https://github.com/atom63/atom63-design-system/commit/47136984d7c478d00f46a68b2292a71776315316) Thanks [@atom63](https://github.com/atom63)! - The foundation surface aliases, font families and motion tokens are now defined in DTCG files and
  generated, and are exported as `@atom63/styles/tokens/foundation/{aliases,fonts,motion}.tokens.json`.
  Values are unchanged, except that `--font-family-serif` and `--font-family-mono` now quote every
  non-generic family name (for example `'Georgia'`, `'Menlo'`), which CSS treats the same.

- [#5](https://github.com/atom63/atom63-design-system/pull/5) [`9a7dc5e`](https://github.com/atom63/atom63-design-system/commit/9a7dc5e6db27f5aec556808fbfb1e9b741f9b809) Thanks [@atom63](https://github.com/atom63)! - Foundation primitives and the color palette are now defined in DTCG 2025.10 files, and their CSS is
  generated from them. Every CSS custom property keeps its name and value. The DTCG sources are
  exported as `@atom63/styles/tokens/foundation/primitives.tokens.json` and
  `@atom63/styles/tokens/foundation/palette.tokens.json` for tools such as Style Dictionary and
  Terrazzo.

- [#8](https://github.com/atom63/atom63-design-system/pull/8) [`4713698`](https://github.com/atom63/atom63-design-system/commit/47136984d7c478d00f46a68b2292a71776315316) Thanks [@atom63](https://github.com/atom63)! - The surface palette axis (`[data-a63-surface='n1'..'n6']`) is now defined as a DTCG Resolver file and
  its CSS is generated; every value is unchanged. The resolver is exported as
  `@atom63/styles/tokens/surface.resolver.json`. `--a63-surface-tint` is now declared in
  `tokens/semantics.css`, next to the tokens it tints, with the same default of `0%`.

## 0.1.0-beta.4

### Patch Changes

- [#2](https://github.com/atom63/atom63-design-system/pull/2) [`12509a2`](https://github.com/atom63/atom63-design-system/commit/12509a2ee3946a15b466d1c84180bd5c92189092) Thanks [@atom63](https://github.com/atom63)! - Include the MIT `LICENSE` file in the published package. The packages were already MIT-licensed
  through `package.json`; the tarball now carries the license text as well.

## 0.1.0-beta.3

### Patch Changes

- [`11eb186`](https://github.com/atom63/atom63-design-system/commit/11eb186deebc11af95a22b67ae1dfe20d6c957dc) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/z-layers` now ships compiled JavaScript with a type declaration instead of a
  TypeScript source file, so plain JavaScript projects, Node and bundlers that do not transpile
  `node_modules` can import `Z_LAYERS`. The values are generated from the `--z-layer-*` tokens in
  `primitives.css` and are unchanged; the object is now frozen.

## 0.1.0-beta.2

### Minor Changes

- [`2a794e3`](https://github.com/atom63/atom63-design-system/commit/2a794e3c72c776b850252dbb3f7ace48d8a886ec) Thanks [@atom63](https://github.com/atom63)! - Add the `@atom63/styles/tokens.json` and `@atom63/styles/figma-sync.json` exports. `tokens.json` is the token manifest every renderer reads; `figma-sync.json` is the Figma variable model: one single-mode collection per token layer, one collection per personalization axis with the axis values as modes, aliases where a token references another synced token, and browser-resolved literals everywhere else.

## 0.1.0-beta.1

### Patch Changes

- [`8d6cb22`](https://github.com/atom63/atom63-design-system/commit/8d6cb2226bd72e73414536536f9a381c4c170535) Thanks [@atom63](https://github.com/atom63)! - Publish the next public beta for the Atom63 website consumer lane.

  `@atom63/styles` now publishes the shared `--font-weight-medium` token so adopters do not need app-local fallback declarations. `@atom63/ui-react` includes the first-use `Atom63Theme` boundary used by the public quickstart and website consumer contract.

## 0.1.0-beta.0

### Minor Changes

- [`0b6b2ac`](https://github.com/atom63/atom63-design-system/commit/0b6b2ac97f618e6c42d2e9aef7f400b7e2aa85c8) Thanks [@atom63](https://github.com/atom63)! - Prepare the first-wave Atom63 design-system packages for a coordinated public
  beta. Expose the CSS foundation and renderer contracts, publish the React
  runtime with `lucide-react` defaults instead of a hard `@atom63/icons`
  dependency, and document the tiered support policy for the broad React root.

  This Changeset is release-preparation metadata only. Exact prerelease versions
  must be reviewed in a final Changesets dry-run before versioning, and the first
  publication must use the npm `beta` dist-tag.

## 0.0.1

### Patch Changes

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1) Thanks [@atom63](https://github.com/atom63)! - Raise the minimum touch target automatically on coarse pointers.

  `--a63-control-min-target` only reached its 44px touch value when an app passed
  `input` to `UIProvider`. That opt-in is easy to miss, so apps that never set it
  kept the 24px floor on phones — icon buttons rendered at 28×28, well under the
  WCAG 2.5.5 target size.

  A `@media (pointer: coarse)` block now applies the touch value by default.
  Explicit `data-a63-input="pointer"` / `"keyboard"` still wins, so hybrid devices
  and an explicit appearance-panel choice keep fine-pointer sizing.

  Consumers on touch devices will see controls that were below the floor grow to
  44px. Controls already at or above 44px are unaffected, as is every fine-pointer
  context.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1) Thanks [@atom63](https://github.com/atom63)! - Fix focus rings being silently dropped on flat controls.

  Recipes compose their shadow token into a comma-separated `box-shadow` list
  alongside the focus ring (`var(--x-shadow), 0 0 0 <width> <color>`). Several of
  those tokens defaulted to `none`, which is only legal as the sole value of
  `box-shadow` — so the entire declaration was invalid and discarded, taking the
  focus ring with it.

  In the default theme this removed the visible focus indicator from `ghost` and
  `link` buttons, and from anything resolving `--a63-marker-shadow` or
  `--a63-trigger-shadow`. It also dropped the intended rest shadow on the
  `overlay` and `glass` button variants.

  The null value is now `0 0 #0000`, which paints nothing but keeps the list
  valid. No visual change other than the restored rings and shadows.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`475b376`](https://github.com/atom63/atom63-vite/commit/475b376ca05270b49803c8c52aa22873fc6047f4) Thanks [@atom63](https://github.com/atom63)! - Drop the raised top rim from flat controls in the modern theme. `outline` and `destructive-outline` already null the other two raised cues (gloss, highlight), but `--a63-control-shadow-flat` aliases the raised shadow by default, so they still painted the hairline white top highlight meant for filled controls. That read as a raised plate on field-like triggers such as search. Modern now sets the flat shadow to `0 0 #0000`; the recipe's tinted inset and drop still supply the gentle lift.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Derive `--radius-full` from `2 × --radius-md` so it tracks the radius personalization scale.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`d1e3103`](https://github.com/atom63/atom63-vite/commit/d1e31032c26ede436172aea520bc1aeee26445f2) Thanks [@atom63](https://github.com/atom63)! - Restore elevation on surfaces and overlays, which was silently dropped.

  `--a63-surface-inner-shadow` and `--a63-overlay-inner-shadow` defaulted to
  `none`, and 23 component recipes compose them into a comma-separated list
  (`box-shadow: var(--a63-…-inner-shadow), var(--a63-…-shadow)`). `none` is only
  legal as the sole value of `box-shadow`, so the entire declaration was invalid
  and discarded — Card, Alert, Frame, Dialog, AlertDialog, Tooltip, HoverCard,
  PreviewCard, NavigationMenu, Drawer, Carousel, ConnectedPanel, the attached
  Tabs panel, and the floating/inset Sidebar all rendered with no shadow at all
  in every theme and both modes.

  Both tokens now default to `0 0 #0000`, a valid transparent no-op that composes
  safely — matching the fix already applied to the control, marker, and trigger
  shadow tokens. Flat remains flat; nothing gains an unintended shadow.
