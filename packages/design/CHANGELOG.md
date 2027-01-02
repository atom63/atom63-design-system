# @atom63/design

## 0.1.0-beta.30

### Minor Changes

- [#1168](https://github.com/atom63/atom63-design-system/pull/1168) [`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89) Thanks [@atom63](https://github.com/atom63)! - `Badge variant="overlay"`: a badge over a photo or video, such as a duration on a cover. It is dark with white text in light and dark mode, where the default badge turns light on a dark page. `glass` follows the mode, and its description no longer offers it for pictures.

## 0.1.0-beta.29

### Minor Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **`MediaTile variant="plain"`** is the picture with its caption under it, with no fill and no padding, for a page of pictures. The hover shade and the pressed edge sit on the picture. A tile with its caption hidden keeps the height of its picture beside a taller tile.
  - **`Toaster variant="inverse"`** draws its action and cancel as words in the pill's own text, with no fill at rest, after the message and its status icon. Its description, cancel and close button take the pill's colours in place of Sonner's, so the description is readable and the × stays in view under the pointer.
  - **Hover plate.** On a touchscreen the plate shows while the finger is down and no longer stays on the row that was tapped last. The hover of `Button`, `ConnectedPanel`, `MediaTile` and the rows of `Sidebar` and `SidebarNavTree` needs a pointer that hovers too. `hover-plate` on an app's own row takes the fill of an accordion row (`--a63-surface-control-hover`), which is stronger than before. A `SidebarNavTree` row with a toggle keeps its plate for keyboard focus only, not after a click.

### Patch Changes

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - Calendar: today's dot on a selected day takes the colour of the day's number. It took the page colour, which was nearly invisible on the fill in dark mode.

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **No hover colour stays after a tap.** On a touchscreen a tap leaves `:hover` on what it touched, so a tapped control kept its hover colour until the next tap. The hover of every component now needs a pointer that can hover, as `Button` and the hover plate already did: `ButtonGroup`, `Calendar`, `Carousel`, `ChatSources`, `ChatSteps`, `ConnectedPanel`, `DestinationLink`, `Input`, `MediaLightbox`, `ScrollArea`, `Sidebar`, `SidebarNavTree`, `Switch`, `TabBar`, `Table`, `Textarea`, `Toast`, `Toggle`, `ToggleGroup`, MDX prose links and tables, and the Windows caption and taskbar buttons. `TextTicker` and `Marquee` still answer a tap, which is how a finger runs or pauses them. `Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle` and `ToggleGroup` show that colour while the finger is down. With a mouse nothing changes.

- [#1166](https://github.com/atom63/atom63-design-system/pull/1166) [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28) Thanks [@atom63](https://github.com/atom63)! - `Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
  shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
  it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
  variant keeps its visible close button.
  
  `atom63 optical`: the `label` rule also measures the words before an icon.

- [#1165](https://github.com/atom63/atom63-design-system/pull/1165) [`d7826e2`](https://github.com/atom63/atom63-design-system/commit/d7826e2c69179b4107ac50fde98b6bd8396ce269) Thanks [@atom63](https://github.com/atom63)! - `atom63 optical` has a `window` rule: it finds a pane of an app window on a ground of its own, and a seam with no line, two lines or a line in another color. The agent rule `window-grounds` says how to build one.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.

## 0.1.0-beta.28

### Minor Changes

- [#1146](https://github.com/atom63/atom63-design-system/pull/1146) [`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569) Thanks [@atom63](https://github.com/atom63)! - - **Hover plate.** What rests with no fill (a ghost `Button`, a linked or pressable `Item`, a sidebar row, an accordion trigger, the back link of `PageTitle`) draws its hover on one shared plate behind its content, which fades in and grows from just under its size. In a joined `ItemGroup` the plate keeps clear of the card's edge. An accordion trigger takes the plate in place of its underline. Themes drawn after a system keep the hover still, and reduced motion only fades. `hover-plate` gives an app's own row the same plate. The fill is now on `::after`: an app that overrides one with `hover:bg-*` writes `hover:after:bg-*`.
  - **`AccordionActions`** holds the controls of an accordion row, beside its trigger and outside the heading, so a button in the row does not open it.
  - **`MediaFrame`** holds one picture or video at its own ratio, as large as its width and a `maxHeight` allow, and has its size before the file has loaded.
  - **`Empty variant="plain"`** draws no frame, for a page or a panel that holds nothing else.
  - **`Toaster variant="inverse"`** stays between both screen edges on a phone and hugs its message there too.

## 0.1.0-beta.27

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).

## 0.1.0-beta.26

### Patch Changes

- [#1136](https://github.com/atom63/atom63-design-system/pull/1136) [`8d3b820`](https://github.com/atom63/atom63-design-system/commit/8d3b82078116be7360d088ea0d87ecc768cdadb7) Thanks [@atom63](https://github.com/atom63)! - The system and the theme are two choices everywhere. The Theme section of `AppearancePanel` and `AppearanceMenu` offers `Match system`, the look of the chosen system, in place of macOS and Windows, and the System section now comes before it.
  
  - `PersonalizationState` takes `theme: 'system'` and `os: 'auto'` (the visitor's own computer: Windows on a Windows PC, macOS on everything else). `applyPersonalization` stamps the look and system they stand for.
  - New exports: `THEME_CHOICES`, `resolveTheme`, `resolveOs`, `themeChoice`, `isSystemLook`, `ThemeChoice` and `OsChoice`. `THEME_OPTIONS` still lists every theme by name.
  - A saved `macos` or `windows` theme keeps its look.
  - A name too long for its `VisualChoiceControl` card takes a second line instead of being cut.
  
  Breaking in types: `state.theme` is a `ThemeChoice` and `state.os` an `OsChoice`, and `setTheme` and `setOs` take them. Code that reads the theme's name calls `resolveTheme(state)`. To follow the visitor's computer, set `os: 'auto'` in your `defaultState`; the controller then reads a `macos` stored as the old default as `auto`.

## 0.1.0-beta.25

### Patch Changes

- [#1134](https://github.com/atom63/atom63-design-system/pull/1134) [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-surface-document`: the ground of what a window shows, such as a list of files or an open document. It is the page in every theme but Windows, where a window is a grey ground and the files sit on white (`[#191919](https://github.com/ATOM63/atom63-design-system/issues/191919)` in dark mode).
  
  The Windows theme's default blue is the one Windows 11 draws: `#0067c0` in light mode and `#4cc2ff` in dark mode, measured on 25H2. Another brand still replaces it.

## 0.1.0-beta.24

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

- [#1126](https://github.com/atom63/atom63-design-system/pull/1126) [`36d3824`](https://github.com/atom63/atom63-design-system/commit/36d38249b26e4220aa791edab9ae3042bc064b3f) Thanks [@atom63](https://github.com/atom63)! - Fix what the optical pass found: an `AlertDialog` title of several lines has room between them, the label and the note of
  an `Item` group start where the words of its rows do, and the icon of `InformDialog` stands on the middle of its title.
  `atom63 optical` has two more rules: `leading`, lines of text too close to each other, and `placed`, a dialog off the
  middle of the app window it belongs to.

## 0.1.0-beta.23

### Patch Changes

- [#1124](https://github.com/atom63/atom63-design-system/pull/1124) [`535dcc7`](https://github.com/atom63/atom63-design-system/commit/535dcc7819eafaa2248afc8595e238eebb3a01d9) Thanks [@atom63](https://github.com/atom63)! - `atom63 optical <url>` measures the small misses a person sees at once: content off the shared edge, icons and labels
  off centre, buttons too close for the space inside them, cut text, a part rounder than its box and menus from outside
  the system. `--shots` saves enlarged crops in light and dark. Tests can run the same rules through
  `measureOptical` from `@atom63/cli/optical`. A new rule, `optical-pass`, makes it a step before any screen is shown.

- [#1116](https://github.com/atom63/atom63-design-system/pull/1116) [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a) Thanks [@atom63](https://github.com/atom63)! - - `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
  - `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
  - `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
  - `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.

## 0.1.0-beta.22

### Minor Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

### Patch Changes

- [#1106](https://github.com/atom63/atom63-design-system/pull/1106) [`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9) Thanks [@atom63](https://github.com/atom63)! - The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
  
  New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.

## 0.1.0-beta.21

### Patch Changes

- [#1104](https://github.com/atom63/atom63-design-system/pull/1104) [`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10) Thanks [@atom63](https://github.com/atom63)! - Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.

- [#1099](https://github.com/atom63/atom63-design-system/pull/1099) [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45) Thanks [@atom63](https://github.com/atom63)! - `Card variant="glass"` takes the command palette's corner, so a panel that opens where Spotlight does matches it. On macOS the line over the palette's results is drawn inside the results, so a parent that clips them while they open no longer cuts it off.

- [#1102](https://github.com/atom63/atom63-design-system/pull/1102) [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f) Thanks [@atom63](https://github.com/atom63)! - The browser's own scrollbar no longer shows a grey track.
  
  - `@atom63/styles`: a box that scrolls without `ScrollArea` draws the same bar as `ScrollArea`: its thumb, no track, and the theme's own bar in Retro and Aqua. Before, every such bar had a grey track. Where scrollbars take room (Windows, a Mac with a mouse), Chrome, Edge and Safari draw no arrows either.
  - `@atom63/ui-react`: `UIProvider`, `Atom63Theme` and the provider from `createThemeProvider` stamp `data-a63-scrollbars` (`classic` or `overlay`) on `<html>`, which the stylesheet reads. An app with none of them gets the thumb without a track, but keeps the arrows on Windows. A wide `Table` scrolls with the same bar.
  - `@atom63/eslint-plugin`: new `native-scroll` rule, an error in `recommended`, also in `atom63-craft-css`. It flags `overflow-auto`, `overflow-scroll` and `overflow: auto` where the bar is not hidden (`scrollbar-none`, `scrollbar-width: none`) or drawn by `scrollbar-reveal`. Use `ScrollArea`.
  - `@atom63/cli`: new agent rule `scroll-area`.
  - `@atom63/create`: the starters pass the new rule.

- [#1103](https://github.com/atom63/atom63-design-system/pull/1103) [`71b0a60`](https://github.com/atom63/atom63-design-system/commit/71b0a60fe0ba76cab93ea3743930c1dc1977b577) Thanks [@atom63](https://github.com/atom63)! - Phone sizes are what they say. `1rem` stays 16px when `<html>` carries `data-a63-form-factor="phone"`, so a menu row is 44px instead of 46.75px. Menu rows on a phone have 12px beside their text instead of 6px. In a macOS window's toolbar on a phone, the capsule is 44px tall and a tool that is on sits 4px inside it with a corner that follows the capsule's. The bar's two ends have the same inset on a phone, and a menu's divider starts with the text of its rows.

- [#1101](https://github.com/atom63/atom63-design-system/pull/1101) [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` gains `shape="line"`, a placeholder as tall as the line of type it stands in, so the words that replace it move nothing; `tone="ink"`, drawn from the text colour of a coloured face; and `animated={false}`, a still placeholder for a board of many. Its guidance now says what to merge, what to leave out and how wide to draw text of unknown length. An `ItemTitle` that holds a `line` takes the whole row, so the line's width can be a share of it.

## 0.1.0-beta.20

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.

## 0.1.0-beta.19

### Patch Changes

- [#1094](https://github.com/atom63/atom63-design-system/pull/1094) [`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme, a filled `Input`, `SearchField` or `Textarea` on a sidebar is clear glass with light along its edge, as on a Mac. It was a grey well, darker than the selected row. A `SearchField` in that theme is a capsule. A theme can now draw a filled field its own way with `--a63-field-filled-background`, `--a63-field-filled-shadow` and `--a63-field-filled-border-width`, and round a search field with `--a63-field-search-radius`.

- [#1090](https://github.com/atom63/atom63-design-system/pull/1090) [`7c2f03b`](https://github.com/atom63/atom63-design-system/commit/7c2f03b01447d2585c15fe3f6b936b209c24f5a5) Thanks [@atom63](https://github.com/atom63)! - `DialogContent`, `SheetContent` and `CommandDialogPopup` draw no scrim under `modal={false}` and let the page behind take input, as `DrawerContent` already does. For a dialog that should dim the page and still leave it in use, put `DialogOverlay` in a `DialogPortal` of its own.

## 0.1.0-beta.18

### Minor Changes

- [#1087](https://github.com/atom63/atom63-design-system/pull/1087) [`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1) Thanks [@atom63](https://github.com/atom63)! - `WindowTitleBar` takes a `sidebarTool`: the button that opens and closes a `WindowSidebar`. Over a sidebar that runs behind the bar, as on macOS, it sits at the sidebar's end; with the sidebar closed, or under the bar as on Windows, it is the first of the tools. It stays one element, so it keeps the keyboard focus.
  
  Under a toolbar the first section of a full-height sidebar starts right below the bar, and the macOS theme's sidebar is as grey as a Mac's. Its success and warning marks go a little deeper, so they keep 3:1 there.

## 0.1.0-beta.17

### Patch Changes

- [#1079](https://github.com/atom63/atom63-design-system/pull/1079) [`3e0570e`](https://github.com/atom63/atom63-design-system/commit/3e0570ef34a206c886edba058609872db56cc28d) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme an icon button is square at every size and density, and a group with one tool in a window's toolbar sits on a circle instead of an upright oval. The tools at the ends of a group follow its round ends whatever their size. `--a63-window-tools-padding-inline` is gone: the inset follows from `--a63-window-tools-height`.

## 0.1.0-beta.16

### Minor Changes

- [#1075](https://github.com/atom63/atom63-design-system/pull/1075) [`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9) Thanks [@atom63](https://github.com/atom63)! - A fifth theme, `macos`, draws today's Mac: glass menus that let the desktop show through, wide soft window shadows, quiet grey controls 24px tall, the reader's own system face and the system blue as the accent. Aqua stays the early Mac OS X look, and the other themes do not change. The personalization axes win over it as they do elsewhere: another brand replaces the blue, and a phone keeps a phone's sizes. White on the system blue reads 3.4:1 in light mode and 3.1:1 in dark mode, as on a Mac; `prefers-contrast: more` takes a deeper blue and a solid focus ring. The Appearance panel's theme cards sit three in a row.

- [#1076](https://github.com/atom63/atom63-design-system/pull/1076) [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3) Thanks [@atom63](https://github.com/atom63)! - An app's tools can share the window's title bar. `WindowTitleBar variant="toolbar"` draws the taller bar with the title at the start, `leading` holds the tools before it, and each `ToolbarGroup` in it sits on a glass capsule in the `macos` theme. The new `WindowSidebar` runs the height of the window behind the title bar on macOS, with the controls over it, and sits under the title bar on Windows. `ToolbarButton` takes `pressed` for a tool that is on.

### Patch Changes

- [#1073](https://github.com/atom63/atom63-design-system/pull/1073) [`02336e1`](https://github.com/atom63/atom63-design-system/commit/02336e13a84a6d22d4befde27de26d97dbe3cb33) Thanks [@atom63](https://github.com/atom63)! - `AppMenubar` and `WindowMenubar` answer the keyboard from anywhere in the front app. On Windows, Alt or F10 goes to the bar, Alt and a letter opens a menu, a letter runs a command in it, and the letters are underlined while Alt or the menus are in use; on macOS, Control+F2 goes to the bar. Letters are picked from the labels, or set with `accessKey` on a menu or command. `WindowMenubar` follows its window's `active`; pages with several `AppMenubar`s set the new `active` on the one in front. `AppMenubar` no longer takes `orientation`: it is always a row. `InformDialog` puts its primary action first on Windows and last on macOS, and starts the focus on it.

- [#1071](https://github.com/atom63/atom63-design-system/pull/1071) [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5) Thanks [@atom63](https://github.com/atom63)! - Lists with `useListSelection` select with a dragged box: the drag is on wherever the hook is used, so draw the new `SelectionBox` with the hook's `selectionBox`, last in the list, and give the list `relative`. Page Up and Page Down go to an item on Windows; on macOS they, Home and End scroll and leave the selection. An arrow past the edge scrolls just enough to show the item.

## 0.1.0-beta.15

### Minor Changes

- [#1067](https://github.com/atom63/atom63-design-system/pull/1067) [`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736) Thanks [@atom63](https://github.com/atom63)! - Removes `ArtPlate`, `LayeredScene` and `Spot`, with their contracts, types and `recipes/*.css` files. No template or app used them, and a hero or an illustration is something each product designs for itself.
  
  Migration: for a picture with text on it, use `Image` (with `sources` for a phone crop) and your own text in one grid cell, or `Card` with `CardMediaOverlay`. For layers over it, add them to the same cell, with `aria-hidden` and `pointer-events-none` on a decorative foreground. For an empty or first-run screen, put your own picture in `EmptyMedia`; the `--a63-category-*` palette stays.

### Patch Changes

- [#1065](https://github.com/atom63/atom63-design-system/pull/1065) [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37) Thanks [@atom63](https://github.com/atom63)! - `useListSelection` in `@atom63/ui-react/desktop` selects several items of a list or a grid the way macOS or Windows does: ranges with Shift, single items with Command or Ctrl, the arrows, typing a name and opening. How the focus goes through a list is a new habit in `platformConventions`.

## 0.1.0-beta.14

### Minor Changes

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - Add `ChatChange` and `ChatChangeDetail`: one row for a change an assistant already made, with a thumbnail, a sentence that unfolds the values behind it, a button that shows how the work was while it is held (`onCompareChange`), and undo or redo in one button. The host changes the work and passes `status` back.

- [#1052](https://github.com/atom63/atom63-design-system/pull/1052) [`c12dae3`](https://github.com/atom63/atom63-design-system/commit/c12dae3c9c5370b38444a9330ff72b1180d5c4a5) Thanks [@atom63](https://github.com/atom63)! - Add `ChatStatus`, one line that says where an assistant's work stands: what it is doing, with a slow sheen and the seconds from `startedAt`, or why it is waiting, stopped, failed or blocked (a limit used up, signed out), with room for one action. Set `announce={false}` for the rows of a list. `UILabels` gains `elapsed`, and `FeedbackState` gains the `signed-out` and `limit` states. ChatApproval's guidance now says to ask only before what cannot be undone.

- [#1055](https://github.com/atom63/atom63-design-system/pull/1055) [`75555f7`](https://github.com/atom63/atom63-design-system/commit/75555f708ceebb36278285636442cab768d3a062) Thanks [@atom63](https://github.com/atom63)! - `createAgentControls` takes `onStep`, called before a step touches its control: show the person where the agent is, hold the step, or return `false` to leave it undone.

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - AlertDialog places itself on a phone with `mobilePlacement`, as Dialog does. Migration: `bottomStickOnMobile` is `mobilePlacement="bottom"` and `bottomStickOnMobile={false}` is `mobilePlacement="center"`. The default has not changed: the bottom edge, and centred in a `container`.

- [#1054](https://github.com/atom63/atom63-design-system/pull/1054) [`4837e2b`](https://github.com/atom63/atom63-design-system/commit/4837e2bed371e14b431506fa115c143bd0834b4c) Thanks [@atom63](https://github.com/atom63)! - Menubar takes `variant="ghost"`, with no box of its own, for a bar that sits on a desktop's menu bar or in a window. `useShortcutResolver` resolves shortcuts one at a time, for a list of commands whose length changes, and `useKeyboard` says whether the person has Apple's keyboard or a PC's. `platformConventions` says where each system keeps an app's menus: at the top of the screen or in the window.
  
  `@atom63/ui-react/desktop` draws and answers an app's commands from one definition: `WindowMenubar`, `AppMenubar`, `AppMenuItems`, `useAppShortcuts` and `listAppCommands`.

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - Chat components take `size="sm"`, one type step down for a side panel: set it once on `ChatMessageList` and the messages, steps, sources, approvals and statuses in it follow; `ChatComposer` and `ChatSuggestions` take their own. A turn that arrives fades and rises in, `ChatSuggestions` takes `open` and fades out before it unmounts, and the composer's send, stop and voice icons swap in one cell. With reduced motion each changes at once.

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - `ChatComposer` and `ChatMessage` take a `quote`: the text the reader selected to ask about. The composer shows it on the field with a remove button (`onQuoteRemove`), and the message shows it above its words. `ChatSources` with a single `ChatSource` shows it on one line with nothing to unfold. On a phone, `AppView layout="phone"` ends above the on-screen keyboard and puts its tab bar away while it is up, so a docked composer stays in sight; `useKeyboardInset` does the same for a view of your own.

- [#1040](https://github.com/atom63/atom63-design-system/pull/1040) [`b9d5578`](https://github.com/atom63/atom63-design-system/commit/b9d55787da7ccfe81048677d9d4cffdd7f3e4193) Thanks [@atom63](https://github.com/atom63)! - Merges PreviewCard into HoverCard. Both drew the same Base UI primitive with the same surface, so `PreviewCard`, `PreviewCardTrigger`, `PreviewCardPopup`, `previewCardContract` and `recipes/preview-card.css` are gone.
  
  Migration: use `HoverCard`, `HoverCardTrigger` and `HoverCardContent`; the props are the same. `PreviewCardPopup` set its parts 8px apart in a column, so give `HoverCardContent` `className="grid gap-item"` where you relied on that.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:
  
  - `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
  - `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
  - `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.
  
  CSS classes and `data-slot` values have not changed.

- [#1047](https://github.com/atom63/atom63-design-system/pull/1047) [`2e721fe`](https://github.com/atom63/atom63-design-system/commit/2e721fe0d7173808ac33d127a3fff89dbcb28850) Thanks [@atom63](https://github.com/atom63)! - Components follow the habits of the system chosen with `os`, in any theme. `UIProvider` takes `os`, and the personalization controller passes on the one the person picked.
  
  - The actions in AlertDialog, Dialog and Sheet footers take the system's order: main action last on macOS, first on Windows. Tab order follows, and an alert dialog still starts focus on Cancel. Write footers with Cancel first.
  - `KbdGroup` and the menus' and command palette's shortcut parts take `keys` (`Mod+K`, or `platformCommands.rename`) and write them for the system and the keyboard. `useShortcut` answers the same keys.
  
  Without `os`, nothing changes. An app that uses the personalization controller already has an `os`: with `windows` chosen, its dialogs now lead with the main action.

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove every deprecated name before 1.0. Each has had a replacement for several betas. `atom63/no-deprecated-value` fixes the old sizes and values, but reads its list from the contracts, so it no longer knows them in this version: run `eslint --fix` with the version you have before you upgrade. The old names:
  
  - Sizes: `size="default"` is `size="md"` on AlertDialog, Autocomplete, Avatar, ButtonGroup, Dialog, Item, Sidebar's menu button and row, Table and Tabs. AlertDialog's `size` itself is no longer deprecated.
  - Values: AlertDialog `variant="destructive"` is `"error"`; a menu's `tone="primary"` is `"accent"`; LoadMoreTrigger `state="idle"` is `"rest"`; Avatar `ring={true}` is `ring="unseen"`; GridChrome `tone="default"` is `"neutral"`; SectionHeader `align="left"` and `"right"` are `"start"` and `"end"`.
  - Props: `asChild` on BreadcrumbLink, DrawerTrigger, DrawerClose and the Sidebar parts is `render`; Dialog `bottomStickOnMobile` is `mobilePlacement` (`"bottom"`, the default, or `"center"`); ResizableHandle `withHandle` is `variant="grip"`; AnimatedCheck `animate={false}` is `variant="static"`; TextTicker `animationType="marquee"` is `variant="marquee"`.
  - Exports: `CardMediaOverlayTopRight` is `CardMediaOverlayTopEnd`; `gridChromeStyle` is gone (GridChrome draws its own `tone` and `lineStyle`); the type `DrawerAsChildProps` is `DrawerRenderProps`; the `*Alias` types and alias maps of `@atom63/ui-foundation` are gone.

- [#1050](https://github.com/atom63/atom63-design-system/pull/1050) [`f375883`](https://github.com/atom63/atom63-design-system/commit/f37588304dede4e40b14bb0855649432eff7c5ea) Thanks [@atom63](https://github.com/atom63)! - `platformConventions` says how each system treats a window: which end its controls sit at, their order, shape and names, where the title sits, and whether the title bar has a menu. `@atom63/ui-react/desktop` draws a `Window` from it.
  
  The macOS window controls sit 24px apart, as the system's own do, instead of 32px. Retro and Terminal set the height of a window's title bar (`--a63-dialog-caption-height`).

### Patch Changes

- [#1049](https://github.com/atom63/atom63-design-system/pull/1049) [`48c71d1`](https://github.com/atom63/atom63-design-system/commit/48c71d1dfb2491c5207439eee2575170564e6e9d) Thanks [@atom63](https://github.com/atom63)! - ChatComposer: the Enter that picks a word in a Chinese, Japanese or Korean input method no longer sends in Safari, and pressing stop no longer sends the draft (or starts voice mode) when the host goes back to idle in the same press.

- [#1059](https://github.com/atom63/atom63-design-system/pull/1059) [`36c5ef5`](https://github.com/atom63/atom63-design-system/commit/36c5ef575b66341d3891e83e846483575f57dcb1) Thanks [@atom63](https://github.com/atom63)! - ChatSteps takes `running`: a slow sheen crosses its label while the steps run. ChatComposer's send and stop button is as tall as its row, so it sits evenly in the pill, and the text starts closer to the attach button; pass `size="icon"` buttons to `attach` and `actions` at `md`. The chat panel and the portfolio starter no longer draw a sparkles icon for the assistant.

- [#1041](https://github.com/atom63/atom63-design-system/pull/1041) [`f83a277`](https://github.com/atom63/atom63-design-system/commit/f83a277a1d74ceb013ce08b6c5be8ba5b6fa0bb1) Thanks [@atom63](https://github.com/atom63)! - The contract and component schemas describe the component spec as the one place a contract is written. The copy of every contract in the source tree of `@atom63/ui-foundation`, which was never published, is gone.

- [#1041](https://github.com/atom63/atom63-design-system/pull/1041) [`f83a277`](https://github.com/atom63/atom63-design-system/commit/f83a277a1d74ceb013ce08b6c5be8ba5b6fa0bb1) Thanks [@atom63](https://github.com/atom63)! - The root now exports one value per component, its contract, instead of every list the contract is made of. Read a list from the contract: `buttonVariants` is `buttonContract.variants`, `dialogSizes` is `dialogContract.sizes`. The types a published package's props use (`ButtonVariant`, `DialogSize`) stay; for another, index the contract: `(typeof buttonContract.states)[number]`. The interfaces of the contracts (`ButtonContract`) are gone too: `typeof buttonContract`. The environment lists (`themes`, `modes`, `brands`), `getA11yPattern` and the cross-renderer contracts have not moved; the single patterns (`tabsPattern`) are read with `getA11yPattern`. `buttonContract` gains `sizes`, and `badgeContract` gains `paletteVariants`, `semanticVariants` and `solidVariants`.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu's chevron takes the small control icon size. No rule sized it, so it was drawn at the icon library's 24px beside 14px text.

- [#1057](https://github.com/atom63/atom63-design-system/pull/1057) [`e7a6d77`](https://github.com/atom63/atom63-design-system/commit/e7a6d776581493b810d8040776b17fc4ebe7a92f) Thanks [@atom63](https://github.com/atom63)! - The inform and widget packages are now entries of `@atom63/ui-react`, next to a new `./desktop` (an app's window and commands). `@atom63/inform` and `@atom63/widgets` get no more releases. All three entries are beta and stay out of the root, so an app that does not import them does not ship them.
  
  To move, rename the imports; every entry keeps its name and exports, but for `cn`:
  
  - `@atom63/inform` is `@atom63/ui-react/inform`, with `/react`, `/surfaces`, `/updates` and `/vite` after it. `@atom63/inform/styles.css` is `@atom63/ui-react/inform.css`.
  - `@atom63/widgets` is `@atom63/ui-react/widgets`, with `/primitives`, `/state` and `/runtime` after it. `@atom63/widgets/styles.css` is `@atom63/ui-react/widgets.css`, and `@atom63/widgets/tailwind.css` is `@atom63/ui-react/widgets/tailwind.css`.
  - `cn` and `ClassValue` are gone from the widgets entry: use `cn` from `@atom63/ui-react`.
  
  Remove `@atom63/inform` and `@atom63/widgets` from `package.json`. Their components now say `'use client'`, so a server component can render them.

## 0.1.0-beta.13

### Minor Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
  both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
  region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Neutral status marks have public tokens: `--a63-status-neutral` (`bg-status-neutral`) for a quiet or settled dot, step
  or timeline marker, and `--a63-status-neutral-strong` (`bg-status-neutral-strong`) for a done one or the one that leads.
  Both are fills at 3:1 on every surface, in every theme and mode, and at least 2:1 apart from each other.

### Patch Changes

- [#1027](https://github.com/atom63/atom63-design-system/pull/1027) [`545231c`](https://github.com/atom63/atom63-design-system/commit/545231cf3fafa827bb8246fc3de959852b8c22ac) Thanks [@atom63](https://github.com/atom63)! - Fixes found while drawing every component's states on its docs page. A size utility now sizes `Spinner` and
  `AnimatedCheck`, and a parent that sizes its icons sizes them too. An icon in a `CommandItem` is 16px
  unless a class sizes it; an icon's `size` prop does not. A press on a
  quiet `ButtonGroup` member shows the selected fill. `SegmentedControl`'s plate covers its segment under CSS `zoom` or a
  scale. `ChatComposer` opens as a block when its first value wraps. `InputOTP` takes `defaultValue` without a React
  error. `AvatarGroupCount` keeps its icon size with a `label`. An external `DestinationLink` ends its underline with the
  last word. `TextTicker` under reduced motion keeps its truncated text under the pointer. A `SidebarNavTree` section
  without a page keeps the row gap between its icon and label. `PageTitle` collapses inside a scroller of its own, not only when the page scrolls. A
  `SidebarMenuAction` stays on its row while the row's sub-list is open.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - GitHub Flavored Markdown reads well on a phone. A table cell of text wraps, at no fewer than six characters a line, instead of pushing the table past the screen; short values and single words stay on one line, and body cells start at the top of their row. A task list shows its checkbox in place of the bullet, not beside it, in line with the items of any other list, and the checkbox is named by its task.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox` with caller `actions` keeps pictures and videos clear of its controls and dock, and its chrome stays up
  instead of idling away, so nothing covers a picture while it is being decided on. A touch tap still hides the chrome,
  and the picture holds still when it does. On a phone held sideways the dock is one row. A gallery without `actions`
  still fills the screen and idles its chrome away. The floating controls now clear the notch: their safe-area inset had
  no effect.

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

- [#1024](https://github.com/atom63/atom63-design-system/pull/1024) [`168d05e`](https://github.com/atom63/atom63-design-system/commit/168d05ee921a13cf10f25a4700617d32daba046c) Thanks [@atom63](https://github.com/atom63)! - MediaLightbox and MdxProse recipes read their own slots as slots, not by the CSS names the web binding prints, so their golden cells now carry a value for every field and a renderer without CSS can draw them. The generated CSS does not change.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
  "Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
  `role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
  it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
  `aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `ToolbarLink` is a real link inside a `Toolbar`: it takes part in the toolbar's arrow-key focus and looks like a
  `ToolbarButton`, with the same `size`, `variant`, `tone`, `shape`, `edge` and `indicator`. Pass `href`, or a router's
  link as `render`.

- [#1028](https://github.com/atom63/atom63-design-system/pull/1028) [`b3c7b8f`](https://github.com/atom63/atom63-design-system/commit/b3c7b8f10d35e57a9205703152a4828619fb4047) Thanks [@atom63](https://github.com/atom63)! - Every component spec now says when to use the component and, apart from it, where something else fits
  better: `usage.when` is the situation, `usage.whenNot` lists each case with the component or the words to
  use instead, and `usage.guidance` is how to use it well. `atom63 component <slug>` shows them, and its
  JSON carries `whenNot`.

## 0.1.0-beta.12

### Patch Changes

- [#1009](https://github.com/atom63/atom63-design-system/pull/1009) [`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7) Thanks [@atom63](https://github.com/atom63)! - Components that kept a gap or a text size written as a literal now follow the density and type-scale
  axes: Badge, Card, Command, Item, Alert, Empty, ButtonGroup text, ScrollableList, Carousel, the toast
  button, inset menu items, and the MDX table of contents, frame eyebrow and media placeholder. Sizes at
  the default settings are the same. Mermaid diagrams are set in the page's monospace face, as
  intended, instead of the system font.

- [#1010](https://github.com/atom63/atom63-design-system/pull/1010) [`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6) Thanks [@atom63](https://github.com/atom63)! - Remove a Terminal text glow that never applied, because light and dark each set their own. Nothing looks different.

## 0.1.0-beta.11

### Minor Changes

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

- [#998](https://github.com/atom63/atom63-design-system/pull/998) [`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b) Thanks [@atom63](https://github.com/atom63)! - Aqua: greys, hairlines and shadows that hold in both modes.
  
  - The muted surface, the subtle border and dark menus and dialogs carry the page's blue instead of a warm grey, and the light page is a shade lighter, so trays, filled cards and separators show against it.
  - In dark mode the hairline of a card, alert, menu or gel button is light, and the bright arc along the top of an outline button or key cap is gone.
  - An elevated Card casts a longer shadow than a resting one.
  - A Frame panel draws a hairline inside its tray (`--a63-frame-panel-shadow`, which only Aqua sets).
  - The elevation tokens follow a mode scope nested inside a theme whose shadows differ by mode.
  
  Steps and the Mermaid diagram mix their greys without a pink cast on a blue surface.
  
  Badge, Toggle and SegmentedControl labels no longer cut the tails of letters such as g and p, in every theme.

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

- [#998](https://github.com/atom63/atom63-design-system/pull/998) [`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b) Thanks [@atom63](https://github.com/atom63)! - Dialog and AlertDialog: the footer's lower corners follow the popup's in every theme and at every width; on a phone they showed as square corners outside a centred popup. Message: a square bubble has no tail.

## 0.1.0-beta.10

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

- [#986](https://github.com/atom63/atom63-design-system/pull/986) [`629d7a7`](https://github.com/atom63/atom63-design-system/commit/629d7a74b0350acb7677349c3a10f2501681f8ec) Thanks [@atom63](https://github.com/atom63)! - A small Button keeps its round shape: `shape="round"` and `variant="dashed"` are a circle or a pill at `xs`, `sm`, `icon-xs` and `icon-sm` again. The small sizes' own radius had overridden it since beta.62, so ChatComposer's send button was a rounded square and ChatSuggestions were not pills.

## 0.1.0-beta.9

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

- [#974](https://github.com/atom63/atom63-design-system/pull/974) [`f1be22c`](https://github.com/atom63/atom63-design-system/commit/f1be22c0707263c867af4e48d4370a1d0bb1eb46) Thanks [@atom63](https://github.com/atom63)! - The craft rubric's grouping criterion no longer asks for a color key in a row of its own: whatever explains a row is
  small text inside it, stacked under its name. The settings-section block follows it, with a `legend` on
  `SettingsSwitchRow` that also describes the switch to assistive technology.

- [#972](https://github.com/atom63/atom63-design-system/pull/972) [`1676815`](https://github.com/atom63/atom63-design-system/commit/1676815b5c3cc2d989c59841dfca806ccce036f0) Thanks [@atom63](https://github.com/atom63)! - Text keeps its weight in every app font. Section titles, option labels, values, dialog titles, table
  headers, prose headings and the widget type ramp wrote their weight as a number, so with the pixel
  font (Retro) they stayed at 500 or 600, too thin to read beside text at 800. They now read
  `--font-weight-*`. Nothing changes in the sans, serif and mono fonts. `widgetTypeStyle` returns the
  weight as a `var()`, and each `WIDGET_TYPE_RAMP` role names its token in `weightVar`.

## 0.1.0-beta.8

### Minor Changes

- [#966](https://github.com/atom63/atom63-design-system/pull/966) [`9bdf164`](https://github.com/atom63/atom63-design-system/commit/9bdf1641b2d20c62b346484008c73359b784af92) Thanks [@atom63](https://github.com/atom63)! - Controls stay visible on the system's own muted containers. Frame, a filled Card, a muted inset ItemGroup, the Dialog, AlertDialog, Sheet and Drawer footers, Sidebar and the side columns of a flush AppView now set `data-a63-ground` themselves, so a secondary Button, a Tabs or segment track, a Slider or a Badge inside them draws its fill one step deeper; a FramePanel or Card nested in one goes back to the normal fill. A filled Input and Textarea, Kbd and the Avatar fallback follow the ground too. New ground value `sidebar`, for `--a63-surface-sidebar`.

- [#965](https://github.com/atom63/atom63-design-system/pull/965) [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-paper` and `--a63-paper-foreground` (`bg-paper`, `text-paper-foreground`) for objects drawn as physical paper: a printed page, a resume preview, a sticky note. They are white and black in every theme and mode. For coloured paper, mix a category hue into each.

### Patch Changes

- [#967](https://github.com/atom63/atom63-design-system/pull/967) [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3) Thanks [@atom63](https://github.com/atom63)! - A weather widget with no condition (an error or no data yet) keeps the plain widget face. It took the weather face's white text without the gradient behind it, which could not be read in light mode.

## 0.1.0-beta.7

### Minor Changes

- [#962](https://github.com/atom63/atom63-design-system/pull/962) [`1fd68a3`](https://github.com/atom63/atom63-design-system/commit/1fd68a38e6d9d49f3939a558397fd56238c8f108) Thanks [@atom63](https://github.com/atom63)! - A Card inside a Dialog, Sheet, Drawer, Popover or FramePanel draws a tighter corner, so it is never rounder than the surface around it. In a rounded panel you draw yourself, pass the new `nested` prop. The compact `settings-section` does. Corners that nest are now an agent rule and part of the craft rubric's Alignment criterion.

- [#954](https://github.com/atom63/atom63-design-system/pull/954) [`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea) Thanks [@atom63](https://github.com/atom63)! - Controls no longer vanish on a muted container. Put `data-a63-ground="muted"` on a container painted with `--a63-surface-muted` and the tracks and quiet fills inside it (SegmentedControl, Slider, Progress, the Tabs track, ToggleGroup, ButtonGroup, a secondary Button, a muted Badge, the appearance panel's choice tracks) sit one step below it in light and dark; `data-a63-ground="base"` on a page or panel surface nested in it switches back. These recipes now read the new `--a63-control-well-background`, which is the muted surface by default, so nothing changes without the attribute. The modern and aqua themes no longer set `--a63-segment-background` and `--a63-segment-track-background`: they repeated the recipes' own default.

- [#958](https://github.com/atom63/atom63-design-system/pull/958) [`1970d08`](https://github.com/atom63/atom63-design-system/commit/1970d08e862a1f4cc3edc447f8489c89818c84e0) Thanks [@atom63](https://github.com/atom63)! - The craft rubric has a Grouping criterion, and the `settings-section` template lays out by its own width, with a `compact` form for a settings panel.

- [#964](https://github.com/atom63/atom63-design-system/pull/964) [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de) Thanks [@atom63](https://github.com/atom63)! - Text in Terminal and in the pixel font reads in the right order and at a readable strength.
  
  - **Terminal:** primary text now has more contrast than secondary text, in light and dark mode and on every brand. It had less.
  - **Font axis:** controls and labels follow `data-a63-font`, where they stayed in the sans font. Terminal keeps its mono controls through the new `--a63-control-font-face`.
  - **Pixel font:** `data-a63-font="pixel"` raises normal weight to 800 and the heavier weights to 900, and the text roles follow. `UIProvider` applies the app font and its normal weight. An app that sets `font-family: var(--a63-font-app)` on its own root should add `font-weight: var(--font-weight-normal)` beside it.

## 0.1.0-beta.6

### Minor Changes

- [#946](https://github.com/atom63/atom63-design-system/pull/946) [`dc3e971`](https://github.com/atom63/atom63-design-system/commit/dc3e971d74ffafaf756cf28298a231a30817826b) Thanks [@atom63](https://github.com/atom63)! - Draw the appearance panel, its controls and AppearanceMenu from recipes, and finish the single-source burn-down: no component look is left outside `packages/design`.
  
  - New specs and recipes: `appearance-panel` (sections, headers and the preview cards), `visual-choice-control`, `swatch-token-control` and `appearance-menu`; ProgressiveBlur gains a recipe (it sits on the raised layer) and Toaster draws its status glyph at 16px from its recipe.
  - AppearanceMenu composes the Frame header, title, description and footer and the Kbd component, sits on the overlay surface and shadow (it drew a translucent page fill under two stacked backdrop blurs over an opaque tray), and enters from CSS on `data-state` in the overlay motion instead of an inline style.
  - Spacing follows the hierarchy: sections a group step apart, each header an item step over its control (was 10px), cards a tight step between preview and name (was 6px), swatches an item step apart (was 10px); the flyout sits a group step from the screen edges on a phone (was 12px).
  - VisualChoiceControl lays its cards in the three or four columns its `columns` prop asks for (both used to auto-fit, so the prop did nothing and a phone could wrap the four themes 3 + 1); hover on a card and a swatch is gated on `(hover: hover)`; the cards no longer lift and cast a shadow under the pointer (one boundary per element).
  - The font and radius previews draw from recipe axes instead of inline styles; the mode preview drops its drop shadow beside its outline.

- [#949](https://github.com/atom63/atom63-design-system/pull/949) [`3c5cb0f`](https://github.com/atom63/atom63-design-system/commit/3c5cb0f66c0452a7f897d5d51c0525a51cd5b6f0) Thanks [@atom63](https://github.com/atom63)! - Show the choice in the appearance panel with a raised plate instead of a black or white ring.
  
  - VisualChoiceControl and SwatchTokenControl are drawn as SegmentedControl is: a recessed tray in the theme's segment track treatment, and a raised plate that slides behind the chosen card or swatch. The cards drop their own edge and fill, and the choice takes each theme's material (Aqua's gel, Retro's bevel, Terminal's glow).
  - Terminal shows which card and swatch are chosen: its neutral action colour is close to the panel, so the old edge and ring could not be seen.
  - The panel's previews follow their card's text colour, secondary at rest and primary when chosen, so type scale and radius, whose names are hidden, have a second cue.
  - The surface swatches spread over the panel's width, and each whole cell takes the pointer. In forced colours the swatches keep their colours and the plate takes the system highlight.
  - New slots: `visual-choice-plate` and `swatch-plate`.
  - AppearanceMenu draws the overlay's inner edge with its shadow, as the popover and the dialog do.

- [#943](https://github.com/atom63/atom63-design-system/pull/943) [`68513fb`](https://github.com/atom63/atom63-design-system/commit/68513fbd4651536f3e9e04394608c34768b73257) Thanks [@atom63](https://github.com/atom63)! - GridChrome, GridRule, GridGuides, GridCrosshair and a grid Container draw their hairlines from a new `grid-chrome` recipe. The tone colours moved out of TypeScript into the design source: six mix weights (`--a63-mix-grid-line`, `-guide`, `-mark` and their `-quiet` versions for the subtle tone), mixed in oklab. The tone `default` is now `neutral` (`default` stays as an alias), and `gridChromeStyle()` is deprecated: it returns the `style` it is given, since the recipe draws the tone and line style from the chrome's `data-tone` and `data-line-style`. The `--a63-grid-*` variables still override a colour, the line style or the hairline width. Guides and crosshairs are placed by logical sides, so the frame mirrors in right-to-left text. A rule, guides or grid Container outside any GridChrome take the neutral tone, so a grid Container on its own draws its rails at the neutral line weight instead of the full subtle border. The rails sit one layer above the header layer (`--z-layer-header` + `--z-layer-raised`).

- [#945](https://github.com/atom63/atom63-design-system/pull/945) [`e2c1b0d`](https://github.com/atom63/atom63-design-system/commit/e2c1b0d87e7251e1f214f97b9493a53045aab5fb) Thanks [@atom63](https://github.com/atom63)! - Draw MediaLightbox's chrome, dock, thumbnails and failed-photo notice from its recipe.
  
  - The viewer and its backdrop sit on the overlay layer (`--z-layer-overlay`), above the page's modals and drawers, where they sat at a literal z-index of 50; a photo opened from inside a dialog now comes up over it.
  - Spacing follows the hierarchy: the dock keeps the same group inset as the control cluster (16px, was 12px), and the controls, the dock's rows, the caption and counter, and the thumbnails sit an item step apart (8px, were 6, 10 and 12px).
  - The headless parts keep their defaults through the recipe at attribute weight: the backdrop's media stage, the track's gap (`--a63-media-lightbox-gap`, else the group step) and the thumbnail strip's gap. A caller's class still wins.
  - In a right-to-left gallery the side chevrons sit on the logical edges and point that way.
  - The contract gains the `selected`, `focus-visible` and `disabled` states and the backdrop, strip, thumbnails, error and retry slots.

- [#941](https://github.com/atom63/atom63-design-system/pull/941) [`d56a290`](https://github.com/atom63/atom63-design-system/commit/d56a290c4a64bf0459567225bbad56128a4d3b3d) Thanks [@atom63](https://github.com/atom63)! - PageSkeleton is drawn from a recipe (`packages/design/components/page-skeleton`) and composes the design system's `Skeleton`, so its blocks take the skeleton fill and shimmer instead of a pulsing `bg-muted`. Its gaps come from the spacing hierarchy (`--a63-spacing-item`, `-group`, `-section`), no fixed-width block is wider than its column (the lede and the search field overflowed a phone), and the grid variant lays out by the width it is given with container queries instead of the viewport. It is now a polite, busy status named "Loading content". The shadcn bridge declares `--a63-spacing-group` and `--a63-spacing-section`.

- [#944](https://github.com/atom63/atom63-design-system/pull/944) [`ecfb7c6`](https://github.com/atom63/atom63-design-system/commit/ecfb7c6d9b5c15d5a47a1fdc8f0af494b37ebf9e) Thanks [@atom63](https://github.com/atom63)! - Draw VideoDialog, VideoModal and Video from recipes, and Image's placeholder from its recipe.
  
  - VideoDialog's scrim takes the scrim backdrop blur (`--a63-scrim-backdrop`, 4px) like Dialog, Sheet and Command, where it blurred 8px; the player enters from 98% scale in the control-feedback motion, as a Dialog does.
  - VideoModal's trigger shows on `:hover` and `:focus-visible` from CSS instead of a hover state in React; the preview, plate and ring ease in the normal-length motion.
  - VideoThumbnail fades its first frame in with Image's reveal motion (`IMAGE_MOTION.reveal`), so a video tile and a photo tile arrive alike.
  - New contracts: `video-dialog`, `video-modal`, `video`. Image gains the `placeholder`, `placeholder-text`, `skeleton` and `fill` parts.

### Patch Changes

- [#942](https://github.com/atom63/atom63-design-system/pull/942) [`cadd137`](https://github.com/atom63/atom63-design-system/commit/cadd1372dcf326d8871d931c9a0afb719643ff98) Thanks [@atom63](https://github.com/atom63)! - Agent rules can mark a check as `partial`, when it catches only part of the rule. The generated AGENTS.md section
  keeps the reason for those rules (the category palette and the fluid layout rule) and for every rule in the docs
  variant, which has no `atom63 rules` to look it up in. Checked rules now name "the craft rules" (in
  `@atom63/eslint-plugin` for the docs variant) instead of `check:craft`, which only this repo runs.

- [#929](https://github.com/atom63/atom63-design-system/pull/929) [`dc4705e`](https://github.com/atom63/atom63-design-system/commit/dc4705e2345d305fbccf02d986b3bf28d73342e6) Thanks [@atom63](https://github.com/atom63)! - Draw the rest of the MDX article from recipes and remove `styles/base.css`. Tables, the article's rules for raw-JSX figures and body text, and the flow spacing of blocks (`mdxStyles.spacing`, now class hooks) join the `mdx-prose` recipe; captions, embedded media and raw-JSX figure media join `mdx-media`; a new `mdx-frame` spec draws the MDX frame's header and footer; an embedded code block in a frame item, a callout's flow and inner spacing and a key idea's paragraph spacing join their components' recipes. `mdxStyles.root` is now just the `mdx` hook and `mdxStyles.layout` is gone (the callout reads its spacing from its recipe). Table rows ease their hover veil with the Table's own control feedback instead of Tailwind's `transition-colors`.

- [#934](https://github.com/atom63/atom63-design-system/pull/934) [`7ec54ae`](https://github.com/atom63/atom63-design-system/commit/7ec54aeebe3a6d58b4452c3466ad791dd2d28f46) Thanks [@atom63](https://github.com/atom63)! - Draw the narrow and docs article variants from the `mdx-prose` recipe's new `variant` axis (`article | narrow | docs`): `articleNarrowProse` is now the `mdx-narrow` class hook and `docMdxStyles.root` the `mdx-docs` hook. The narrow column now centres a hero, an unmarked `.not-mdx` block and a `data-mdx-width` column block on the text column (the opt-out reset had pinned them to the inline start); docs code blocks no longer draw a second bordered panel inside the CodeBlock frame; docs column blocks start where the docs prose starts.

- [#935](https://github.com/atom63/atom63-design-system/pull/935) [`10c9592`](https://github.com/atom63/atom63-design-system/commit/10c959267488fa343b9368c228e1addaa2479100) Thanks [@atom63](https://github.com/atom63)! - Section's widths and Aside's margin hang now come from the `mdx-layout` recipe (`.mdx-section[data-section-width]`, `.mdx-aside[data-aside-side]`); Section gains the `mdx-section` class. `check:single-source` now reads class maps (`*Styles`, `*Prose`) as well as `className` and `*Class` constants.

- [#936](https://github.com/atom63/atom63-design-system/pull/936) [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2) Thanks [@atom63](https://github.com/atom63)! - Page, Container, Section and ReaderLayout draw their padding, gaps and max-width frames from the new `page-layout` recipe. `containerMaxWidthStyles` now maps to `a63-MaxWidth-*` class hooks. Fixes: `maxWidth="widest"` caps at the new `--container-8xl` (1408px) (it generated no rule before, so it never capped), and a flush Section (the default) no longer gains top padding between the sm and md viewports.

- [#940](https://github.com/atom63/atom63-design-system/pull/940) [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49) Thanks [@atom63](https://github.com/atom63)! - SectionHeader draws its six variants, its alignment and the index-page hero hooks from the new `section-header` recipe. `pageIndexHeroTitleClassName` and `pageIndexHeroDescriptionClassName` are now class hooks (`a63-PageIndexHero-title`, `a63-PageIndexHero-description`) that win over the variant they sit in; pass them as `titleClassName` and `descriptionClassName`. Titles set in `--a63-font-display` (the headline font role, the app font unless a page sets it): an app that drew the hero in its own serif through `font-secondary` sets `--a63-font-display` to that serif instead. The title and description carry `data-slot="section-header-title"` and `"section-header-description"`.

## 0.1.0-beta.5

### Minor Changes

- [#917](https://github.com/atom63/atom63-design-system/pull/917) [`1e99ed5`](https://github.com/atom63/atom63-design-system/commit/1e99ed52af9a3954e1b2b023a0b1f348e7329cc7) Thanks [@atom63](https://github.com/atom63)! - PageMeta, MediaPlaceholder, ScrollStage, VideoBlock and CreditsBlock draw from the `mdx-page-meta`, `mdx-media-placeholder`, `mdx-scroll-stage`, `mdx-video` and `mdx-credits` recipes instead of Tailwind utilities and hand-written sheets. They render as before, except that the CreditsBlock trigger's hover plate now eases with the control feedback motion (150ms, the standard curve, no motion under reduced motion) instead of a fixed 200ms ease-out.

- [#915](https://github.com/atom63/atom63-design-system/pull/915) [`fcffbe4`](https://github.com/atom63/atom63-design-system/commit/fcffbe47f2b4f17643ecb6c5c76f972ad6096fb9) Thanks [@atom63](https://github.com/atom63)! - Callout and KeyIdea draw from the `mdx-callout` and `mdx-key-idea` recipes instead of Tailwind utilities and base.css rules; nothing renders differently. Their flow margins and the spacing of the paragraphs and lists inside them stay with the MDX prose utilities until the prose draws from a recipe.

- [#913](https://github.com/atom63/atom63-design-system/pull/913) [`f0f1238`](https://github.com/atom63/atom63-design-system/commit/f0f1238899b3a4ae99db5ab8668da4fa9220a436) Thanks [@atom63](https://github.com/atom63)! - The first MDX blocks are drawn from recipes in `packages/design`: StatCard (`mdx-stat-card`), the frame item that Compare sets side by side (`mdx-frame-item`), and Compare (`mdx-compare`). Their type, colours and spacing moved out of Tailwind utilities and `styles/base.css` into the recipes; the generated stylesheets are imported into `@layer components`, and the frame item's after `base.css`, so every rule keeps the precedence the utility it replaces had. The blocks render the same. Each now sets `data-slot` on its own parts (`mdx-stat-card-value`, `mdx-frame-item-body`, `mdx-compare-items`, ...), and `@atom63/ui-foundation` exports their contracts. Recipe expressions accept the `ch` unit.

- [#916](https://github.com/atom63/atom63-design-system/pull/916) [`9520b2a`](https://github.com/atom63/atom63-design-system/commit/9520b2a581ee37ecda5e703a9dbf3241d67161e9) Thanks [@atom63](https://github.com/atom63)! - ResourceList draws its look from the `mdx-resource-list` recipe in `packages/design`: the panel rows, favicon, name, arrow and note, with the row hover and focus-visible states. Rendered output is unchanged.

- [#914](https://github.com/atom63/atom63-design-system/pull/914) [`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a container step (`when.container`, the steps in `packages/design/policies/containers.json`, which match Tailwind's container queries) and print the rule inside that `@container` query; golden cells come again at each step (`…@cq-md`) and are checked inside a query container of that width. Steps, Timeline and the sequence they share now draw from the `mdx-steps`, `mdx-timeline` and `mdx-sequence` recipes instead of Tailwind utilities; nothing renders differently.

- [#909](https://github.com/atom63/atom63-design-system/pull/909) [`5611d2c`](https://github.com/atom63/atom63-design-system/commit/5611d2cd067e2824f06a88f7ebec320b7036a0c2) Thanks [@atom63](https://github.com/atom63)! - Draw every widget component from a recipe in `@atom63/design`: WidgetText, WidgetSurface, WidgetCard, WidgetAvatar, WidgetStateFeedback, the hosted shell, WidgetImage, the type and inset ramp, and WidgetGrid each have a component spec, a recipe and golden cells.
  
  - The components no longer write design values inline: type, insets and the chrome icon come from the ramp classes (`widgetTypeClass`, `widgetInsetClass`, the new `widgetChromeIconClass`), and the TypeScript ramps (`WIDGET_TYPE_RAMP`, `WIDGET_BODY_INSET`, `WIDGET_BODY_GAP`) are generated from the same recipe. Two designed values that the inline styles used to hide now draw: the compact state's title and description leading (1.25 and 1.375) and the error fallback's space-3 gap.
  - WidgetGrid draws its grid from `widget-grid.css`; its `columns` and `gap` props only override `--widget-cols` and `--widget-gap`.
  - `WidgetTextTone` is `neutral | muted`; `default` is a deprecated alias of `neutral`. The `displayCompact` ramp role is now `display-compact`; `displayCompact` is a deprecated alias (`widgetTypeRole`).
  - Recipes gain `axisEnvironments` (an axis value that sets a design-system environment on the root, such as WidgetStateFeedback's compact density, computes its cells in it) and `portalParts`.

### Patch Changes

- [#907](https://github.com/atom63/atom63-design-system/pull/907) [`2797376`](https://github.com/atom63/atom63-design-system/commit/2797376c8521708dac8dd11b5563aef726b369b7) Thanks [@atom63](https://github.com/atom63)! - The inform surfaces are drawn from recipes (`packages/design/components/inform`, `inform-banner`, `inform-corner-flyout`, `inform-dialog` and `inform-spotlight`), the first components outside `@atom63/ui-react` to be: the recipe pipeline now reads web bindings from inform, widgets and mdx as well. Nothing looks different. Every surface now styles its title and the banner its edge from `data-severity`, so the surfaces no longer add `a63-Inform-text-*` or `a63-Inform-border-*` classes, and `SEVERITY_TEXT_CLASS` and `SEVERITY_BORDER_CLASS` are removed: a surface of your own styles itself from `data-severity` the same way. The banner sets `data-slot="inform-banner"`. `@atom63/ui-foundation` exports the five contracts.

- [#912](https://github.com/atom63/atom63-design-system/pull/912) [`f869508`](https://github.com/atom63/atom63-design-system/commit/f869508c8073fd57f8c50da17e62694d16dff697) Thanks [@atom63](https://github.com/atom63)! - InformFlyoutStack takes its geometry from the corner flyout recipe (part `stack`): the edge inset, the 14px peek, the 5% narrowing per card and the item-spacing gap are recipe slots, and the stack's width is a recipe value. The component only measures card heights and passes them as custom properties; the stylesheet draws the offsets. Placement and rendering are unchanged.

- [#904](https://github.com/atom63/atom63-design-system/pull/904) [`a047c7b`](https://github.com/atom63/atom63-design-system/commit/a047c7b9b7204c440a1321c0c72182627fdaa9bc) Thanks [@atom63](https://github.com/atom63)! - Marquee is drawn from a recipe. Under reduced motion its tracks now stop and the strip scrolls on its own axis: before, the tracks kept animating and a horizontal strip clipped the content it was meant to let people scroll to.

- [#918](https://github.com/atom63/atom63-design-system/pull/918) [`9769537`](https://github.com/atom63/atom63-design-system/commit/976953708674c53ccc2e7c4df7bd513f18e4302e) Thanks [@atom63](https://github.com/atom63)! - ColorSwatchItem, ComparisonPair and DemoStage draw from recipes in `packages/design` (`mdx-color-swatch`, `mdx-comparison-pair`, `mdx-demo-stage`). ColorSwatchItem and ComparisonPair render unchanged; the unlayered `.checker-bg` class and the `--transparency-grid-*` variables are gone (the swatch draws its own checkerboard). DemoStage's stage now clips its fill to the panel's padding box like every other Frame panel, its controls trigger takes the Toggle's own icon size, and its controls sheet's surface comes from the recipe instead of an inline style. Recipe expressions accept the `border-box` keyword.

- [#919](https://github.com/atom63/atom63-design-system/pull/919) [`d752286`](https://github.com/atom63/atom63-design-system/commit/d7522869cc167b371072a31d560b9ea5fde13d40) Thanks [@atom63](https://github.com/atom63)! - DocExample switches between its preview and its code with the system's `Tabs` (sm) instead of a hand-written tab list, so its look, keyboard and focus come from the Tabs recipe, and draws its title, header row and preview from a recipe (`mdx-doc-example`). TechnicalFrame, which CodeBlock and DocExample share, draws its header row from a recipe (`mdx-technical-frame`). The prose figure caption rules now skip a `not-prose` figure, so DocExample's title reads as the title it was meant to be (start-aligned, small, in the primary colour) instead of a centred caption.

- [#919](https://github.com/atom63/atom63-design-system/pull/919) [`d752286`](https://github.com/atom63/atom63-design-system/commit/d7522869cc167b371072a31d560b9ea5fde13d40) Thanks [@atom63](https://github.com/atom63)! - CodeBlock draws from a recipe (`mdx-code-block`): its header labels, panel, body, embedded viewport, code type, lines, line numbers and the embedded copy control's reveal. Shiki's light or dark colour is now picked with `light-dark()` from the colour scheme instead of a `dark:` branch, line numbers take the tertiary text token instead of secondary at 40% opacity, and the copy control keeps the Button's own `icon-sm` size.

- [#923](https://github.com/atom63/atom63-design-system/pull/923) [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de) Thanks [@atom63](https://github.com/atom63)! - The MDX editor surfaces (`MdxSourceView`, `MdxSourceEditor`, `MdxLivePreview`) draw from a recipe (`mdx-editor`). The source is set in the system's mono face on the panel surface at the quiet fill strength. Its block padding and line height are the recipe's `--mdx-editor-pad` and `--mdx-editor-line` slots, so the active-range band stays on its lines at any density. The band marks those lines the way the system marks highlighted code lines: the accent's tone fill with a 2px accent bar at the inline start. The editor rings inside its edge in the field focus ring while it has keyboard focus; before, it showed no focus at all. Its highlighting now follows the colour scheme, as CodeBlock's does; it used to be dark-only, which washed the source out in light mode.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - ExampleContainer and ExampleFrame draw from a recipe (`mdx-example`). The frame's larger padding now follows the example's own width (the lg container step) instead of the viewport, so an example in a narrow column keeps the compact padding; the embedded frame's dot grid reads the quiet fill strength token instead of a literal 40%.

- [#920](https://github.com/atom63/atom63-design-system/pull/920) [`735ead1`](https://github.com/atom63/atom63-design-system/commit/735ead1f5e72fb99b574e0049c9905183c76d075) Thanks [@atom63](https://github.com/atom63)! - ImageCompare draws from a recipe in `packages/design` (`mdx-image-compare`). Its labels and grip sit on the on-media plate (the on-media surface, hairline and foreground, frosted by `--a63-glass-backdrop`) and the handle is a line in the on-media foreground lifted by the on-media shadow, so they read the same on any picture in light and dark mode; the grip deepens to the strong on-media surface under a pointer or a press, and keyboard focus rings in the on-media ring.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - LayerStack draws from a recipe in `packages/design` (`mdx-layer-stack`): its header title and description, each layer's panel (padding, container-step spacing, hover wash), number badge, label, title, facets and facet names and text. The hover wash now eases with the control feedback motion and is static under reduced motion. Rendered styles are unchanged.

- [#923](https://github.com/atom63/atom63-design-system/pull/923) [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de) Thanks [@atom63](https://github.com/atom63)! - The MDX layout primitives draw from a recipe (`mdx-layout`): the Stack and Grid gaps (now carried in `data-gap`), StatGrid's gap, Bleed's viewport cap and Aside's type and margins. They render as before.

- [#922](https://github.com/atom63/atom63-design-system/pull/922) [`8ad684e`](https://github.com/atom63/atom63-design-system/commit/8ad684e2ada0cd183db894cfbb3bf16e417f661b) Thanks [@atom63](https://github.com/atom63)! - The MDX media foundation draws from a recipe (`mdx-media`): the media frame, the framed hairline (also on embedded videos and iframes), the picture's radius, the aside and the lightbox trigger. The trigger's zoom badge now rides an on-media plate (the on-media surface and hairline, frosted by the glass backdrop) instead of a page-coloured veil, shows on keyboard focus as well as hover, and always shows on a device that cannot hover; keyboard focus rings the picture inside its edge in the on-media ring, as ImageCompare does, instead of the browser's default ring. The badge icon is lucide's `Maximize2`.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - MermaidDiagram draws from a recipe in `packages/design` (`mdx-mermaid`): header, titles, zoom readout, stage, canvas, diagram box, parse error and rendering note. The zoom controls are muted ghost buttons (`tone="muted"`), resting in the secondary colour and reaching full contrast on hover and focus, as the system's secondary header actions do. The stage's focus ring takes the control ring width, and the canvas's zoom and pan transition uses the fast duration and the standard ease tokens. Two border-colour rules that never applied (the Frame's own rules win) are dropped.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - `motionDurations` and `motionEasings` now come from the system motion tokens through the `mdx-motion` entry in `packages/design/motion/component-motion.json`. `base` moves from 0.3s to 0.25s and `slow` from 0.6s to 0.5s, so Reveal, Stagger, ScrollStage and the Mermaid line draw run on the same timing as the CSS transitions. The unused `motion-tokens.css` with its literal `--mdx-motion-*` values is removed (the `@atom63/styles/compat/mdx` bridge still provides those names). The Mermaid line draw reads `--a63-motion-duration-slow` and `--a63-motion-ease-standard`.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - MdxPageSkeleton draws its line sizes, stacks and gaps from a recipe (`mdx-page-skeleton`) instead of Tailwind utilities; the page renders the same. LayerStack, MermaidDiagram and PageTableOfContents import their generated sheets into the components layer, so a caller's utilities still win over them.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - PageTableOfContents draws from a recipe in `packages/design` (`mdx-page-toc`): the rail's title and links, the floating panel's trigger, body, list and progress line, the dropdown menu and every link's layout, depth and hover, focus and current states. A link carries its layout in `data-layout`. Rail sub-headings now render at the extra-small step on a 16px line as intended (the 13px rail size used to outrank it), and the menu trigger's icon takes the Button's own small icon size. Links ease with the fast duration and standard ease tokens, static under reduced motion.

- [#925](https://github.com/atom63/atom63-design-system/pull/925) [`d9104b6`](https://github.com/atom63/atom63-design-system/commit/d9104b62dc06d85a4e38d4f2a76664310615403c) Thanks [@atom63](https://github.com/atom63)! - MDX prose draws from a recipe (`mdx-prose`): the headings, body text, lead and small print, links, inline elements, inline code, code blocks without highlighting, quotes, lists, the rule, keyboard keys and disclosures. `mdxStyles.headings`, `mdxStyles.text` and those `mdxStyles.content` entries are now class hooks (`mdx-h2`, `mdx-body mdx-p`, `mdx-link`, …) instead of Tailwind utilities, so the prose renders from `@atom63/mdx/styles` without a Tailwind scan of the package. The prose renders as before, except a link's resting underline, which now takes the `--a63-mix-ink-faint` ink (32%, was 30%) and eases only its colour on hover. `MDXContentProvider`'s root is the prose root (`data-slot="mdx"`). The recipe expression schema gains the keywords `italic`, `disc`, `decimal`, `sub`, `super`, `dotted` and `help`.

- [#924](https://github.com/atom63/atom63-design-system/pull/924) [`157116a`](https://github.com/atom63/atom63-design-system/commit/157116a2735d263f4542262734abc38b890a11db) Thanks [@atom63](https://github.com/atom63)! - ResourceList's frame no longer paints its own shadow: the literal faint inset edge and 10px drop are gone, and the frame keeps Frame's tray and resting surface shadow (elevation 1) like every other framed MDX block, so each theme shows its signature edge (Aqua's gel shadow, Retro's bevel). A favicon that fails to load now gives its place to the fallback tile instead of being hidden, so the name and note stay in the text column and the row hairline lines up with them; an image that failed before hydration is caught on mount.

- [#928](https://github.com/atom63/atom63-design-system/pull/928) [`8b99a97`](https://github.com/atom63/atom63-design-system/commit/8b99a977bbc403e95eeb641537f509b56c205459) Thanks [@atom63](https://github.com/atom63)! - Sidebar's `--sidebar-*` aliases (the fill, text, plate, edge and ring a caller may set) now have their defaults in the Sidebar recipe (`aliases`), and the generated sidebar.css declares them on the scopes the binding names: the wrapper, each UIProvider or Atom63Theme scope inside it, and the phone sheet. These are the same declarations as before, so Sidebar renders the same. Its golden cells now carry its colours, so a native renderer can draw them.

- [#900](https://github.com/atom63/atom63-design-system/pull/900) [`c0bbb76`](https://github.com/atom63/atom63-design-system/commit/c0bbb7694adbdea3fbc210200291026d872c0ac0) Thanks [@atom63](https://github.com/atom63)! - Sidebar is drawn from a recipe in `@atom63/design`. Its contract lists the hover, pressed, open, focus-visible, disabled and current states its rows draw, and its spec names the parts the recipe draws (the surface, the static column, the content plate beside an inset sidebar, group labels and actions, static rows, badges and nested lists). An outline row now shows its current, open and pressed states (they were hidden under the outline's page fill), and a current accent row keeps its accent wash while hovered.

- [#905](https://github.com/atom63/atom63-design-system/pull/905) [`73b43bc`](https://github.com/atom63/atom63-design-system/commit/73b43bc5d2275067150da0f49d800849eaae06d9) Thanks [@atom63](https://github.com/atom63)! - TextTicker's marquee variant is drawn from a recipe: which copy shows while the line scrolls, the edge fade and reduced motion. No computed style changes.

- [#908](https://github.com/atom63/atom63-design-system/pull/908) [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15) Thanks [@atom63](https://github.com/atom63)! - Draw Image's edge, UIProvider's scoped text, MediaLightbox's on-media chrome and the appearance panel's colour sliders from recipes (`packages/design/components/{image,ui-provider,media-lightbox,color-slider}`), and export their contracts from `@atom63/ui-foundation`. Image, UIProvider and MediaLightbox compute the same styles as before.
  
  The slider rail and knob take their corners from two new track tokens, `--a63-track-rail-radius` and `--a63-track-knob-radius`: a pill by default, the control radius in the retro and terminal themes. Slider and the colour sliders now share one shape per theme, where the colour sliders used to draw their own square corners in retro and terminal. The colour sliders' inline colours are now `--color-slider-track`, `--color-slider-track-rtl` and `--color-slider-thumb` (were `--a63-color-slider-*`). MediaLightbox's view transition reads `--a63-motion-ease-emphasized` without a literal fallback.

- [#926](https://github.com/atom63/atom63-design-system/pull/926) [`54be184`](https://github.com/atom63/atom63-design-system/commit/54be1847acbc5af0069e3a549f0e4a7a8be4bfdf) Thanks [@atom63](https://github.com/atom63)! - WidgetAvatar's status dot and WidgetStateFeedback's badge read their small shadow from the design source's `--effect-shadow-sm` instead of the Tailwind alias `--shadow-sm`. They render the same, and the golden cells now carry the shadow, so a native renderer can draw it instead of meeting an unset token.

- [#911](https://github.com/atom63/atom63-design-system/pull/911) [`25c6570`](https://github.com/atom63/atom63-design-system/commit/25c65708b5164fe0eb489db567a46870a5ff73ee) Thanks [@atom63](https://github.com/atom63)! - `@atom63/widgets/tailwind.css` is generated from `packages/design/components/widget-type/utilities.json`: the widget-unit utilities and their unit are written once in the design source. The utilities are unchanged.

## 0.1.0-beta.4

### Patch Changes

- [#901](https://github.com/atom63/atom63-design-system/pull/901) [`534efa4`](https://github.com/atom63/atom63-design-system/commit/534efa4dd76760d25896012b981b6d266aca0a54) Thanks [@atom63](https://github.com/atom63)! - A cells table whose recipe names a viewport step now carries `viewports`: the tokens that step changes (Drawer's and Sheet's title type step), so a renderer without the token cascade can reach the `…@md` and `…@sm` cells too.

## 0.1.0-beta.3

### Patch Changes

- [#897](https://github.com/atom63/atom63-design-system/pull/897) [`c83ab51`](https://github.com/atom63/atom63-design-system/commit/c83ab517d596aaa17bf7f5e067652c560091a913) Thanks [@atom63](https://github.com/atom63)! - Autocomplete and Combobox now draw their fields with Input's chrome. `AutocompleteInput`, `ComboboxInput` and `ComboboxChips` render an InputGroup (`.a63-InputGroup`, Input's text field and in-field buttons), so Input's recipe draws them in every size and state, and they take Input's `variant` (`default`, `filled`, `plain`; contracts gain `variants` and `defaultVariant`). The visible changes: the disabled field fades to Input's 0.56 (was 0.64), hover strengthens the border on any pointer as Input's does, and the clear and trigger buttons are InputGroupButtons (icon-xs ghost buttons, named by `data-trigger-slot`). The autocomplete and combobox list now fades and scales in and out (the transition sat on an element Base UI never marks), and a Combobox chip on a `filled` field takes the control fill so it stays visible. An InputGroupButton keeps its quiet in-field look when a caller gives it its own `data-slot` (SearchField's clear lost it). The Autocomplete recipe keeps only the list's copy; Combobox's keeps the chips row, its text box and the chips.

- [#896](https://github.com/atom63/atom63-design-system/pull/896) [`18ff59b`](https://github.com/atom63/atom63-design-system/commit/18ff59bd7c349ead6185fe57108ef334cd6efcb7) Thanks [@atom63](https://github.com/atom63)! - Drawer is drawn from a recipe: the panel's surface, edge, frost, shadow and corners, the side
  drawer's width, the scrim, the grab handle, the header, body, footer, title and description. The
  header of a top or bottom drawer now sets at the start from the medium viewport up, as a side
  drawer's and a dialog's do; the rule that meant to do so never applied, because it weighed less
  than the centring rule. A cell at a viewport step reads the tokens at that width, so the golden
  cells hold the type scale's larger steps there.

- [#899](https://github.com/atom63/atom63-design-system/pull/899) [`68746a1`](https://github.com/atom63/atom63-design-system/commit/68746a1529ccade04b812d95ae6dbf10fe53a8bb) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu is drawn from a recipe in `@atom63/design`. Its contract lists the hover and focus-visible states its titles and links draw, and its spec names the title's chevron as a part. The narrow-screen viewport rule now stops below the small step (40rem) instead of including it, so a 640px screen gets the same row as every wider one.

- [#891](https://github.com/atom63/atom63-design-system/pull/891) [`ee3523e`](https://github.com/atom63/atom63-design-system/commit/ee3523e6645f56e869f7cb0baed4db96dc87880b) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a viewport step: a rule's `when.viewport` holds from that width up, with the steps
  (`sm` 40rem, `md` 48rem, `lg`, `xl`, `2xl`) in `policies/viewports.json`, the widths the type scale
  and Tailwind already break at. Golden cells draw every cell again at each step a recipe names.
  LayeredScene is drawn from a recipe: its copy's spacing and its stage's width, margins, radius and
  shadow, wider from the medium viewport up. Its layout breakpoints now read the same 48rem step.

- [#898](https://github.com/atom63/atom63-design-system/pull/898) [`6c482d2`](https://github.com/atom63/atom63-design-system/commit/6c482d262115dfca1470f8aa57d090d6354a646f) Thanks [@atom63](https://github.com/atom63)! - Sheet is drawn from a recipe: the panel's overlay surface, frost, shadow and the hairline on the
  edge that faces the page, a side sheet's width, the inset card from the small viewport up, the
  scrim, the fade in and out, and the header, title, description, panel and footer. On a phone an
  inset sheet's default footer no longer rounds its lower corners: the card is square there, so the
  footer's veil left the panel's colour showing in its corners.

## 0.1.0-beta.2

### Patch Changes

- [#882](https://github.com/atom63/atom63-design-system/pull/882) [`cb9302f`](https://github.com/atom63/atom63-design-system/commit/cb9302fe709c675b26a83d90110b6fb749d33faa) Thanks [@atom63](https://github.com/atom63)! - Autocomplete's field is now drawn from a recipe. The recipe holds the field in each size and its
  hover, focus, invalid and disabled states, the placeholder, the start icon, the clear and trigger
  buttons, and the list's empty and status copy. The popup's plate and rows still come from Menu.
  The contract now lists the field's `focus-visible` state. Each part keeps the weight of one class,
  so a caller's class on a part still overrides it, and no computed style changes, in Autocomplete
  or in Combobox, which shares the field's buttons.

- [#885](https://github.com/atom63/atom63-design-system/pull/885) [`03b333a`](https://github.com/atom63/atom63-design-system/commit/03b333a7d75d78872b4c3b13e61b20473bfc67a0) Thanks [@atom63](https://github.com/atom63)! - ButtonGroup is now drawn from a recipe: the bar's radius and its height in each size, the members'
  flat chrome and ToggleGroup's segment cells (resting, hover, press and toggled on) through the
  members' Button slots, the focus rings, the text cell and the separator. The weld (the members'
  square inner corners, the endcaps' radii and the collapsed inner borders) stays in the native
  sheet. No computed style changes.

- [#883](https://github.com/atom63/atom63-design-system/pull/883) [`6aa9bc2`](https://github.com/atom63/atom63-design-system/commit/6aa9bc202ef955f261ad8d07fd4a9d7b3626b2b6) Thanks [@atom63](https://github.com/atom63)! - Chart is now drawn from a recipe. The recipe holds the figure's text and the plot height in each
  size, the legend and axis text, the gridlines, baseline, band and guide, each series' bar, line,
  area (with the stronger tone when stacked) and dot, the tooltip's overlay surface and its text,
  the empty message and the plot's focus ring. The contract now lists the plot's `focus-visible`
  state. Each part keeps the weight of one class, so a caller's class on a part still overrides it,
  and no computed style changes.

- [#880](https://github.com/atom63/atom63-design-system/pull/880) [`8a9f045`](https://github.com/atom63/atom63-design-system/commit/8a9f0455833704d56f398b229f2e03b9d6942abd) Thanks [@atom63](https://github.com/atom63)! - ConnectedPanel draws its surface in both variants (the panel surface by default; the outline
  control while closed and the muted well while open in the button-group variant), the trigger's
  hover fill, focus ring offset and the colours of its icon, label and chevron, the panel's
  hairlines, and the title and description type from a recipe. The contract now lists the variants
  (`connectedPanelVariants`, `defaultVariant: 'default'`), and `ConnectedPanelVariant` comes from
  `@atom63/ui-foundation`. A disabled trigger no longer takes the hover fill under the pointer,
  matching Button. Each part keeps the weight of one class, so a caller's class on a part still
  overrides it. No other computed style changes.

- [#886](https://github.com/atom63/atom63-design-system/pull/886) [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64) Thanks [@atom63](https://github.com/atom63)! - Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.

- [#881](https://github.com/atom63/atom63-design-system/pull/881) [`1d28a8d`](https://github.com/atom63/atom63-design-system/commit/1d28a8d8f0ed755fbf9dcb18361f440e43f36c5f) Thanks [@atom63](https://github.com/atom63)! - Prose is now drawn from a recipe. The recipe holds the type steps of each size, the reading colours,
  weights and leadings of each element, the link's underline and focus ring, the code chips and
  blocks, the list markers, and the line colours and radii. Its size steps are the private
  `--prose-*` properties: `--a63-prose-body-size`, `--a63-prose-h1-size` to `--a63-prose-h6-size`
  and `--a63-prose-gap` became `--prose-body-size`, `--prose-h1-size` to `--prose-h6-size` and
  `--prose-gap`, next to the existing `--prose-heading-gap`. The contract lists the link's `hover`
  and `focus-visible` states. Every element rule still has no specificity, and no computed style
  changes.

- [#884](https://github.com/atom63/atom63-design-system/pull/884) [`037ac1b`](https://github.com/atom63/atom63-design-system/commit/037ac1bfbf32bf1e24180c46b56902e82b2621a4) Thanks [@atom63](https://github.com/atom63)! - ScrollableList is now drawn from a recipe: its edge controls show while there is more that way,
  its chevron chip's frosted glass, and the drag cursors. A recipe part that is another component
  can now set that component's slots (the binding names the part's `slotPrefix`), so the chip sets
  the Button's slots and Button's recipe draws from them. Recipe expressions gain the `grab`,
  `grabbing`, `default` and `round` keywords, which moves Chart's round line joins and caps into its
  recipe. No computed style changes.

- [#877](https://github.com/atom63/atom63-design-system/pull/877) [`1350849`](https://github.com/atom63/atom63-design-system/commit/13508490e7880c5944fb479ea4aad464da3b7b50) Thanks [@atom63](https://github.com/atom63)! - SidebarNavTree draws its group title, row colours and type, current-row plate in both tones, the
  expand toggle's radius, colour, hover plate and focus ring, and the nested list's guide line from a
  recipe. The tree's group now carries the `a63-SidebarNavTree` class. Each part keeps the weight
  of one class, so a caller's class on a part still overrides it. No computed style changes.

## 0.1.0-beta.1

### Patch Changes

- [#854](https://github.com/atom63/atom63-design-system/pull/854) [`5c096ca`](https://github.com/atom63/atom63-design-system/commit/5c096cac4209e415900e0e9ef4e9c27c33a16876) Thanks [@atom63](https://github.com/atom63)! - Add `CheckboxGroup`: it holds the checked values of a set of checkboxes as one list and stacks them. A `Checkbox` with `parent` inside it checks or clears every value in `allValues` and shows the mixed state when only some are checked. The checkbox contract gains the `checkbox-group` slot, and its spec the group part and four outcomes.

- [#857](https://github.com/atom63/atom63-design-system/pull/857) [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb) Thanks [@atom63](https://github.com/atom63)! - Add `Combobox`: pick one value, or several with `multiple`, from a list that typing filters. `ComboboxInput` is the field for one value (text box, chevron trigger, optional clear); `ComboboxChips` with `ComboboxChip` and `ComboboxChipsInput` is the field for several, with each chosen value as a muted Badge and its remove button. Rows are menu rows with a check for chosen items, and the popup is the shared menu plate, as Autocomplete's is. `UILabels` gains `showOptions` and `removeValue`.

- [#859](https://github.com/atom63/atom63-design-system/pull/859) [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155) Thanks [@atom63](https://github.com/atom63)! - Add `DatePicker` to the `@atom63/ui-react/calendar` entry: a field that shows the chosen date, or a range with `mode="range"`, and opens a Calendar in a Popover. The field is Select's trigger, so it lines up with selects and inputs in a form (height, edge, focus ring, danger state); the date is written in the reader's locale or the one given (`locale`), the field is named by its label followed by the date it shows, and `name` submits it as ISO 8601. Choosing a day closes the calendar and returns focus to the field; a range closes after its second end. `UILabels` gains `pickDate` and `pickDates` for the placeholder.

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - ArtPlate draws its surface, text, card radius, veil colour and strength, and content padding from a
  recipe. Its private `--a63-art-plate-veil-*` custom properties become the slots `--art-plate-veil`,
  `--art-plate-veil-color` and `--art-plate-veil-strength`, which clears four component values from
  the public `--a63-*` namespace. `--a63-art-plate-focus` and `--a63-art-plate-focus-mobile` are
  unchanged. No computed style changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - ChatApproval draws its request, rows, icons and answer colour from a recipe; the spec names the header and
  the result icon, and the allowed state is drawn by the recipe. No computed style changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - ChatAttachment draws its chip, preview, name and type from a recipe; the spec names the list and the
  removable state. No computed style changes.

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - ChatSources draws its type, colours, trigger, row spacing, icon size and focus ring from a recipe.
  Its spec gains a `trigger-icon` part (the trigger's icon and fold indicator). No computed style
  changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Checkbox draws from a recipe in `packages/design`, like Radio: `checkbox.css` is generated, with its layout, target, hidden indicator, hover lean and reduced-motion state in `checkbox.native.css`. Its contract lists the `focus-visible` state it shows. Computed styles are unchanged.

- [#856](https://github.com/atom63/atom63-design-system/pull/856) [`5bb6438`](https://github.com/atom63/atom63-design-system/commit/5bb6438102a0fef5f6f3f84fa2035cda93b71f66) Thanks [@atom63](https://github.com/atom63)! - The springs and tweens components run in JavaScript (the media lightbox, Image, CopyButton, ConnectedPanel, Carousel, CreditsBlock, ImageCompare, PageTableOfContents and the hosted widget shell) are now design data in `@atom63/design`'s `motion/component-motion.json`, printed into each package as one generated module per component. Values that a motion token already held (the scrim and standard curves, the fast and normal durations) read the token. Every value is unchanged.

- [#860](https://github.com/atom63/atom63-design-system/pull/860) [`c6308da`](https://github.com/atom63/atom63-design-system/commit/c6308da8b5996fd670e1b1ef6408153237c57435) Thanks [@atom63](https://github.com/atom63)! - Every component spec gains a `usage` block: a one-sentence summary, when to use the component and what to use instead, a line for each contract value that needs a reason to pick it, and the related components. `generated/component-usage.json` carries them for every component, so a renderer, the Figma projection or an agent reads the same guidance the docs site shows. `check:completeness` fails on a related component with no spec, or a line for a size, state or variant the contract does not list.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - A component that composes another may now carry a recipe of its own for what the composed one does not draw. Toolbar (its gaps), NumberField (its tabular figures and alignment, with a new external `stepless` state) and CopyButton (the success check, its stroke delay and the glyph scale) now draw from recipes; their stylesheets are generated. CopyButton's glyph now shrinks while pressed under a fine pointer, as its spec's state precedence says: before, the hover scale won over the press scale.

- [#850](https://github.com/atom63/atom63-design-system/pull/850) [`a098027`](https://github.com/atom63/atom63-design-system/commit/a098027bba2076c944e4f7c28f652d320bb52ec2) Thanks [@atom63](https://github.com/atom63)! - Specs for ChatApproval, ChatSources and ChatAttachment; ChatMessage gains an `attachments` part (its recipe and golden cells change). AlertDialog's spec contains the dialog in one region. Token sources are read in place from `tokens/`.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - FeedbackState draws its spacing, sizes, icon tile and type from a recipe; the loading and error tiles are
  drawn by the recipe. Its private `--feedback-*` custom properties become the slots
  `--feedback-state-accent`, `--feedback-state-gap` and `--feedback-state-padding`. No computed style
  changes.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - FileDropzone draws its edge, padding, radius, type and every state from a recipe. No computed style
  changes.

- [#868](https://github.com/atom63/atom63-design-system/pull/868) [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73) Thanks [@atom63](https://github.com/atom63)! - FramePanel takes `surface="none"`: a flat panel with no fill and no shadow, for a tray that holds a
  single panel, so the tray's fill and edge are the block's one boundary. The MDX Notice and Sequence
  blocks (Callout, KeyIdea, Steps, Timeline) use it instead of restyling the panel from
  `@atom63/mdx`'s stylesheet, which set `--a63-surface-shadow` by hand. They look the same.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - Frame draws its tray, panels, border weights and panel text from a recipe. Its private
  `--a63-frame-pad` and `--a63-frame-radius` become the recipe slots `--frame-pad` and `--frame-radius`;
  the `--a63-frame-border-style` and `--a63-frame-border-width` skin levers are unchanged. No computed
  style changes.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - InputOTP draws its boxes, current and refused edges, disabled fade and separators from a recipe. Its
  private `--otp-*` custom properties become the recipe slots `--input-otp-border`, `--input-otp-accent`,
  `--input-otp-ring` and `--input-otp-slot-size`. No computed style changes.

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - MediaTile draws its fill, radius, type, padding, pressed edge, focus ring, disabled and muted fades,
  check and corner from a recipe. Its contract now lists the `hover` and `focus-visible` states it
  always drew, and its spec gains a `picture` part (what a muted tile fades). The label's weight reads
  `--font-weight-medium` instead of a literal 500. No computed style changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Menubar draws its bar and titles from a recipe in `packages/design` and composes DropdownMenu for its menus. Its contract lists the `hover` and `focus-visible` states its titles show. `menubar.css` is generated; computed styles are unchanged.

- [#851](https://github.com/atom63/atom63-design-system/pull/851) [`857af1d`](https://github.com/atom63/atom63-design-system/commit/857af1dae6848378e8960f648d7b50af87fde0a3) Thanks [@atom63](https://github.com/atom63)! - Spec for Meter, which composes Progress.

- [#858](https://github.com/atom63/atom63-design-system/pull/858) [`5bd6096`](https://github.com/atom63/atom63-design-system/commit/5bd6096a8eb229d523404b1f0dc19801f3af00ea) Thanks [@atom63](https://github.com/atom63)! - The OS chrome tokens (`--a63-os-*`: title bar and caption-button geometry, launcher sizes, the Windows caption and taskbar paint) are now design data: `@atom63/design`'s `tokens/os.resolver.json`, an `os` axis with `macos` (the default, also on `:root`) and `windows` contexts, built to `@atom63/styles`'s `tokens/os.css`. The keywords and the 100% sizes DTCG has no type for are in `os.native.css`. `@atom63/styles/os/macos` and `/os/windows` import it and keep only the legacy `--os-*` aliases and the Windows slot rules. The Windows caption and taskbar paints now mix in oklab, so on a tinted surface (mauve, sage, sand) they keep its hue instead of drifting toward red; gray is unchanged. macOS no longer declares `--a63-os-flyout-width-start-menu: unset`, which never resolved and did nothing. The tokens now sit in the `a63.tokens` cascade layer like every other token, and appear in the token manifest (tier internal), so `@atom63/eslint-plugin` now knows them as internal tokens.
  
  The Windows caption and taskbar paints also recompute in a nested color scope: a `[data-a63-surface]`, `[data-a63-brand]`, `[data-a63-mode]` or `[data-a63-theme]` region inside `[data-a63-os='windows']` used to keep the colors the Windows element resolved (a mauve region showed gray captions, a dark region light ones). A new resolver extension, `gate`, re-declares those tokens on every color scope behind an internal `--a63-if-os-windows` switch, so they resolve only where the nearest OS scope is Windows and stay unset under macOS.
  
  The Windows caption and taskbar hover fills step down from 9% to 6% of the text color, the weight of Windows 11's subtle hover fill. At 9% the caption glyph fell to 4.45:1 on its hover fill in the Terminal theme's dark mode; at 6% it holds 4.5:1 everywhere.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Pagination spaces its row, pads previous and next, and sizes the ellipsis from a recipe. Its links stay
  Buttons, so the spec now says it composes Button. No computed style changes.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - PanelSettingButton sets its outline Button's slots and its tile size from a recipe; the spec composes
  Button. No computed style changes.

- [#859](https://github.com/atom63/atom63-design-system/pull/859) [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155) Thanks [@atom63](https://github.com/atom63)! - `PopoverContent` takes `width`: `reading` (default, the fixed reading width) or `content`, where the panel hugs what it holds, such as a calendar. DatePicker uses it and composes Select's trigger recipe, so it has no stylesheet of its own.

- [#862](https://github.com/atom63/atom63-design-system/pull/862) [`1392272`](https://github.com/atom63/atom63-design-system/commit/13922724fdc9aa1e51a7f56e4affe2b31b14736b) Thanks [@atom63](https://github.com/atom63)! - Popover and Tooltip draw from recipes in `packages/design`: `popover.css` and `tooltip.css` are now generated, with their layout, handle behaviour and motion in `*.native.css`. The expression schema accepts the `start` and `padding-box` keywords. Tooltip's `instant` state is marked as drawn by structure (it only stops the transitions). Computed styles are unchanged in every theme and mode.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Rating draws its stars from a recipe. The hover preview now shows only where a pointer can hover, so a
  tap on a touch screen no longer leaves a previewed score behind; computed styles are otherwise unchanged.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Resizable draws its handle from a recipe. A dragged handle now shows the primary hairline (it read the
  library's old `data-resize-handle-active` attribute, which react-resizable-panels 4 no longer sets), and a
  disabled handle keeps its subtle hairline and shows a not-allowed cursor on hover instead of lighting up.

- [#862](https://github.com/atom63/atom63-design-system/pull/862) [`1392272`](https://github.com/atom63/atom63-design-system/commit/13922724fdc9aa1e51a7f56e4affe2b31b14736b) Thanks [@atom63](https://github.com/atom63)! - Separator and Form draw from recipes in `packages/design` (`separator/recipe.json`, `form/recipe.json`): `separator.css` and `form.css` are now generated with their layout in `separator.native.css` and `form.native.css`. Computed styles are unchanged in every theme and mode.

- [#861](https://github.com/atom63/atom63-design-system/pull/861) [`0dd24eb`](https://github.com/atom63/atom63-design-system/commit/0dd24eb2c0e958be498437e6f324728452940df3) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/compat/a63-from-shadcn` is now generated from `@atom63/design`'s `compat/a63-from-shadcn.json`. The bridge's own values (its mapping onto the host's shadcn variables and its flat archetype) are written there; the 145 values it shares with the foundation (the mix scale, motion, the category palette, type sizes, media colors) are marked `{ "from": "foundation" }` and read from the token manifest, so they can no longer drift from the foundation as the motion tokens did in [#740](https://github.com/ATOM63/atom63-design-system/issues/740). Every token resolves as before: 3,720 computed values compared in Chromium (light and dark, at rest, under reduced motion and on a coarse pointer, wide and narrow) are identical. A few foundation colors print in a different but equal notation (`rgba(0, 0, 0, 1)` for `rgb(0 0 0)`).

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - Spot draws its plate radius and fill, each shape's category hue and roundness, and the mark's size,
  surface, text and shadow from a recipe; the compositions' geometry stays the drawing in
  `spot.native.css`. No computed style changes.

- [#862](https://github.com/atom63/atom63-design-system/pull/862) [`1392272`](https://github.com/atom63/atom63-design-system/commit/13922724fdc9aa1e51a7f56e4affe2b31b14736b) Thanks [@atom63](https://github.com/atom63)! - Stat, PreviewCard and HoverCard draw from recipes in `packages/design`: `stat.css`, `preview-card.css` and `hover-card.css` are now generated, with their layout and motion in `*.native.css`. Computed styles are unchanged in every theme and mode.

- [#873](https://github.com/atom63/atom63-design-system/pull/873) [`26306b1`](https://github.com/atom63/atom63-design-system/commit/26306b1a161e566fd8832065744c6bb5c35cb4db) Thanks [@atom63](https://github.com/atom63)! - Table draws its row selection and hover fills, type sizes, head and cell padding, row dividers, the
  plain variant, cell emphasis, footer and caption from a recipe. The custom properties
  `--table-selected-background`, `--table-selected-foreground` and `--table-row-hover` keep their
  names as the recipe's slots. Each part's rule keeps the weight of one class, so a caller's class
  on a part (MDX's prose table) still overrides it. No computed style changes.

- [#876](https://github.com/atom63/atom63-design-system/pull/876) [`590c095`](https://github.com/atom63/atom63-design-system/commit/590c0954c9d4376abfa9b46464640b9a058f7fa1) Thanks [@atom63](https://github.com/atom63)! - TextTicker takes `autoPlay="once"`: the text scrolls past one time, then settles back on the truncated line with its ellipsis and no edge fade. Hover and focus still scroll it after. A pass of five seconds or less draws no pause toggle (WCAG 2.2.2).

- [#863](https://github.com/atom63/atom63-design-system/pull/863) [`77b2aa1`](https://github.com/atom63/atom63-design-system/commit/77b2aa1026d3774e8611a09e0ef283939ec9bfd7) Thanks [@atom63](https://github.com/atom63)! - Every theme states its signature. `policies/theme-levers.json` names the levers a theme can turn (paint, edges, depth, material, corners, type and focus) and which token names belong to each; each theme's `theme.json` says how it turns every lever its tokens touch and which one or two make it recognisable. `pnpm generate:design` fails when a theme sets a token no lever names, or when its signature leaves out a lever it turns or describes one it does not. `themeRegistry` in `@atom63/ui-foundation` carries each theme's `levers` (with how many of its tokens fall under each) and `defining`, and the new `themeLevers` export lists the levers.

- [#869](https://github.com/atom63/atom63-design-system/pull/869) [`1051173`](https://github.com/atom63/atom63-design-system/commit/1051173f813b948615f04c113adfa5aa77391df8) Thanks [@atom63](https://github.com/atom63)! - A toned toast (`toast.success`, `toast.error`, …) now keeps the overlay fill and border of a neutral one and shows its tone in its icon and status word. The status tint is opt-in: `richColors` on the Toaster tints every toned toast, and `{ richColors: true }` in a toast's options tints that one, as in Sonner. Toaster's contract gains the `tints` list (`none`, `status`) and its recipe the `tint` axis; a binding axis may now map a recipe value to the value a library writes (`values`).

- [#852](https://github.com/atom63/atom63-design-system/pull/852) [`fd94745`](https://github.com/atom63/atom63-design-system/commit/fd94745d94981653cc22c6005629eda3f1ec4aee) Thanks [@atom63](https://github.com/atom63)! - Spec for Toolbar, which composes Button.
