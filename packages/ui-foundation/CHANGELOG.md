# @atom63/ui-foundation

## 0.2.0-beta.60

### Minor Changes

- [#1168](https://github.com/atom63/atom63-design-system/pull/1168) [`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89) Thanks [@atom63](https://github.com/atom63)! - `Badge variant="overlay"`: a badge over a photo or video, such as a duration on a cover. It is dark with white text in light and dark mode, where the default badge turns light on a dark page. `glass` follows the mode, and its description no longer offers it for pictures.

## 0.2.0-beta.59

### Minor Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **`MediaTile variant="plain"`** is the picture with its caption under it, with no fill and no padding, for a page of pictures. The hover shade and the pressed edge sit on the picture. A tile with its caption hidden keeps the height of its picture beside a taller tile.
  - **`Toaster variant="inverse"`** draws its action and cancel as words in the pill's own text, with no fill at rest, after the message and its status icon. Its description, cancel and close button take the pill's colours in place of Sonner's, so the description is readable and the × stays in view under the pointer.
  - **Hover plate.** On a touchscreen the plate shows while the finger is down and no longer stays on the row that was tapped last. The hover of `Button`, `ConnectedPanel`, `MediaTile` and the rows of `Sidebar` and `SidebarNavTree` needs a pointer that hovers too. `hover-plate` on an app's own row takes the fill of an accordion row (`--a63-surface-control-hover`), which is stronger than before. A `SidebarNavTree` row with a toggle keeps its plate for keyboard focus only, not after a click.

### Patch Changes

- [#1166](https://github.com/atom63/atom63-design-system/pull/1166) [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28) Thanks [@atom63](https://github.com/atom63)! - `Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
  shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
  it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
  variant keeps its visible close button.
  
  `atom63 optical`: the `label` rule also measures the words before an icon.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.

## 0.2.0-beta.58

### Minor Changes

- [#1146](https://github.com/atom63/atom63-design-system/pull/1146) [`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569) Thanks [@atom63](https://github.com/atom63)! - - **Hover plate.** What rests with no fill (a ghost `Button`, a linked or pressable `Item`, a sidebar row, an accordion trigger, the back link of `PageTitle`) draws its hover on one shared plate behind its content, which fades in and grows from just under its size. In a joined `ItemGroup` the plate keeps clear of the card's edge. An accordion trigger takes the plate in place of its underline. Themes drawn after a system keep the hover still, and reduced motion only fades. `hover-plate` gives an app's own row the same plate. The fill is now on `::after`: an app that overrides one with `hover:bg-*` writes `hover:after:bg-*`.
  - **`AccordionActions`** holds the controls of an accordion row, beside its trigger and outside the heading, so a button in the row does not open it.
  - **`MediaFrame`** holds one picture or video at its own ratio, as large as its width and a `maxHeight` allow, and has its size before the file has loaded.
  - **`Empty variant="plain"`** draws no frame, for a page or a panel that holds nothing else.
  - **`Toaster variant="inverse"`** stays between both screen edges on a phone and hugs its message there too.

## 0.2.0-beta.57

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).

## 0.2.0-beta.56

### Patch Changes

- [#1134](https://github.com/atom63/atom63-design-system/pull/1134) [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-surface-document`: the ground of what a window shows, such as a list of files or an open document. It is the page in every theme but Windows, where a window is a grey ground and the files sit on white (`[#191919](https://github.com/ATOM63/atom63-design-system/issues/191919)` in dark mode).
  
  The Windows theme's default blue is the one Windows 11 draws: `#0067c0` in light mode and `#4cc2ff` in dark mode, measured on 25H2. Another brand still replaces it.

## 0.2.0-beta.55

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

## 0.2.0-beta.54

### Patch Changes

- [#1116](https://github.com/atom63/atom63-design-system/pull/1116) [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a) Thanks [@atom63](https://github.com/atom63)! - - `SidebarInset` takes `scroll="region"`: from the `md` step the content area is as tall as the window and scrolls inside itself, by pointer and keyboard. Beside an inset sidebar it draws the theme's surface edge. The default, `document`, scrolls the page as before.
  - `MediaTile` takes `labelLines` and `descriptionLines`, 1 (the default) to 3. In a row of tiles of different heights the actions now line up at the bottom, and the whole tile answers a press.
  - `CopyButton` shows and toasts translated words: `UILabels` gains `copiedShort` ("Copied!") and `copyFailed`. `copiedLabel` also sets the visible confirmation, and `CopyButtonFeedback` takes it too. An explicit `label`, or `aria-label`, now names a button with text; start it with the text shown.
  - `atom63Styles({ clientOnly: true })` leaves the whole stylesheet out of the build of an app with no server build. The starters set it.

## 0.2.0-beta.53

### Minor Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

### Patch Changes

- [#1106](https://github.com/atom63/atom63-design-system/pull/1106) [`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9) Thanks [@atom63](https://github.com/atom63)! - The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
  
  New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.

## 0.2.0-beta.52

### Patch Changes

- [#1104](https://github.com/atom63/atom63-design-system/pull/1104) [`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10) Thanks [@atom63](https://github.com/atom63)! - Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.

- [#1099](https://github.com/atom63/atom63-design-system/pull/1099) [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45) Thanks [@atom63](https://github.com/atom63)! - `Card variant="glass"` takes the command palette's corner, so a panel that opens where Spotlight does matches it. On macOS the line over the palette's results is drawn inside the results, so a parent that clips them while they open no longer cuts it off.

- [#1101](https://github.com/atom63/atom63-design-system/pull/1101) [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` gains `shape="line"`, a placeholder as tall as the line of type it stands in, so the words that replace it move nothing; `tone="ink"`, drawn from the text colour of a coloured face; and `animated={false}`, a still placeholder for a board of many. Its guidance now says what to merge, what to leave out and how wide to draw text of unknown length. An `ItemTitle` that holds a `line` takes the whole row, so the line's width can be a share of it.

## 0.2.0-beta.51

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.

## 0.2.0-beta.50

### Patch Changes

- [#1094](https://github.com/atom63/atom63-design-system/pull/1094) [`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme, a filled `Input`, `SearchField` or `Textarea` on a sidebar is clear glass with light along its edge, as on a Mac. It was a grey well, darker than the selected row. A `SearchField` in that theme is a capsule. A theme can now draw a filled field its own way with `--a63-field-filled-background`, `--a63-field-filled-shadow` and `--a63-field-filled-border-width`, and round a search field with `--a63-field-search-radius`.

- [#1090](https://github.com/atom63/atom63-design-system/pull/1090) [`7c2f03b`](https://github.com/atom63/atom63-design-system/commit/7c2f03b01447d2585c15fe3f6b936b209c24f5a5) Thanks [@atom63](https://github.com/atom63)! - `DialogContent`, `SheetContent` and `CommandDialogPopup` draw no scrim under `modal={false}` and let the page behind take input, as `DrawerContent` already does. For a dialog that should dim the page and still leave it in use, put `DialogOverlay` in a `DialogPortal` of its own.

## 0.2.0-beta.49

### Patch Changes

- [#1087](https://github.com/atom63/atom63-design-system/pull/1087) [`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1) Thanks [@atom63](https://github.com/atom63)! - `WindowTitleBar` takes a `sidebarTool`: the button that opens and closes a `WindowSidebar`. Over a sidebar that runs behind the bar, as on macOS, it sits at the sidebar's end; with the sidebar closed, or under the bar as on Windows, it is the first of the tools. It stays one element, so it keeps the keyboard focus.
  
  Under a toolbar the first section of a full-height sidebar starts right below the bar, and the macOS theme's sidebar is as grey as a Mac's. Its success and warning marks go a little deeper, so they keep 3:1 there.

## 0.2.0-beta.48

### Patch Changes

- [#1082](https://github.com/atom63/atom63-design-system/pull/1082) [`ea74aa3`](https://github.com/atom63/atom63-design-system/commit/ea74aa3d115a5193464866a885c5386227b02ad6) Thanks [@atom63](https://github.com/atom63)! - The macOS entry of the generated theme list counts one token less: `--a63-window-tools-padding-inline` is gone.

## 0.2.0-beta.47

### Minor Changes

- [#1075](https://github.com/atom63/atom63-design-system/pull/1075) [`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9) Thanks [@atom63](https://github.com/atom63)! - A fifth theme, `macos`, draws today's Mac: glass menus that let the desktop show through, wide soft window shadows, quiet grey controls 24px tall, the reader's own system face and the system blue as the accent. Aqua stays the early Mac OS X look, and the other themes do not change. The personalization axes win over it as they do elsewhere: another brand replaces the blue, and a phone keeps a phone's sizes. White on the system blue reads 3.4:1 in light mode and 3.1:1 in dark mode, as on a Mac; `prefers-contrast: more` takes a deeper blue and a solid focus ring. The Appearance panel's theme cards sit three in a row.

- [#1076](https://github.com/atom63/atom63-design-system/pull/1076) [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3) Thanks [@atom63](https://github.com/atom63)! - An app's tools can share the window's title bar. `WindowTitleBar variant="toolbar"` draws the taller bar with the title at the start, `leading` holds the tools before it, and each `ToolbarGroup` in it sits on a glass capsule in the `macos` theme. The new `WindowSidebar` runs the height of the window behind the title bar on macOS, with the controls over it, and sits under the title bar on Windows. `ToolbarButton` takes `pressed` for a tool that is on.

### Patch Changes

- [#1073](https://github.com/atom63/atom63-design-system/pull/1073) [`02336e1`](https://github.com/atom63/atom63-design-system/commit/02336e13a84a6d22d4befde27de26d97dbe3cb33) Thanks [@atom63](https://github.com/atom63)! - `AppMenubar` and `WindowMenubar` answer the keyboard from anywhere in the front app. On Windows, Alt or F10 goes to the bar, Alt and a letter opens a menu, a letter runs a command in it, and the letters are underlined while Alt or the menus are in use; on macOS, Control+F2 goes to the bar. Letters are picked from the labels, or set with `accessKey` on a menu or command. `WindowMenubar` follows its window's `active`; pages with several `AppMenubar`s set the new `active` on the one in front. `AppMenubar` no longer takes `orientation`: it is always a row. `InformDialog` puts its primary action first on Windows and last on macOS, and starts the focus on it.

- [#1071](https://github.com/atom63/atom63-design-system/pull/1071) [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5) Thanks [@atom63](https://github.com/atom63)! - Lists with `useListSelection` select with a dragged box: the drag is on wherever the hook is used, so draw the new `SelectionBox` with the hook's `selectionBox`, last in the list, and give the list `relative`. Page Up and Page Down go to an item on Windows; on macOS they, Home and End scroll and leave the selection. An arrow past the edge scrolls just enough to show the item.

## 0.2.0-beta.46

### Minor Changes

- [#1067](https://github.com/atom63/atom63-design-system/pull/1067) [`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736) Thanks [@atom63](https://github.com/atom63)! - Removes `ArtPlate`, `LayeredScene` and `Spot`, with their contracts, types and `recipes/*.css` files. No template or app used them, and a hero or an illustration is something each product designs for itself.
  
  Migration: for a picture with text on it, use `Image` (with `sources` for a phone crop) and your own text in one grid cell, or `Card` with `CardMediaOverlay`. For layers over it, add them to the same cell, with `aria-hidden` and `pointer-events-none` on a decorative foreground. For an empty or first-run screen, put your own picture in `EmptyMedia`; the `--a63-category-*` palette stays.

### Patch Changes

- [#1065](https://github.com/atom63/atom63-design-system/pull/1065) [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37) Thanks [@atom63](https://github.com/atom63)! - With the Windows system chosen on an Apple keyboard, a `Mod` shortcut also answers Command, so ⌘A selects all as Ctrl+A does; it is still written with Ctrl. `Mod++` answers without Shift, as zooming in is pressed.

- [#1065](https://github.com/atom63/atom63-design-system/pull/1065) [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37) Thanks [@atom63](https://github.com/atom63)! - `useListSelection` in `@atom63/ui-react/desktop` selects several items of a list or a grid the way macOS or Windows does: ranges with Shift, single items with Command or Ctrl, the arrows, typing a name and opening. How the focus goes through a list is a new habit in `platformConventions`.

## 0.2.0-beta.45

### Minor Changes

- [#1055](https://github.com/atom63/atom63-design-system/pull/1055) [`75555f7`](https://github.com/atom63/atom63-design-system/commit/75555f708ceebb36278285636442cab768d3a062) Thanks [@atom63](https://github.com/atom63)! - Add AgentRegion. AgentRegion wraps the part of a page an agent works in, outlines the control it is on, and tells the host when the person steps in. New label key: `agent`.

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - Add `ChatChange` and `ChatChangeDetail`: one row for a change an assistant already made, with a thumbnail, a sentence that unfolds the values behind it, a button that shows how the work was while it is held (`onCompareChange`), and undo or redo in one button. The host changes the work and passes `status` back.

- [#1052](https://github.com/atom63/atom63-design-system/pull/1052) [`c12dae3`](https://github.com/atom63/atom63-design-system/commit/c12dae3c9c5370b38444a9330ff72b1180d5c4a5) Thanks [@atom63](https://github.com/atom63)! - Add `ChatStatus`, one line that says where an assistant's work stands: what it is doing, with a slow sheen and the seconds from `startedAt`, or why it is waiting, stopped, failed or blocked (a limit used up, signed out), with room for one action. Set `announce={false}` for the rows of a list. `UILabels` gains `elapsed`, and `FeedbackState` gains the `signed-out` and `limit` states. ChatApproval's guidance now says to ask only before what cannot be undone.

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - AlertDialog places itself on a phone with `mobilePlacement`, as Dialog does. Migration: `bottomStickOnMobile` is `mobilePlacement="bottom"` and `bottomStickOnMobile={false}` is `mobilePlacement="center"`. The default has not changed: the bottom edge, and centred in a `container`.

- [#1054](https://github.com/atom63/atom63-design-system/pull/1054) [`4837e2b`](https://github.com/atom63/atom63-design-system/commit/4837e2bed371e14b431506fa115c143bd0834b4c) Thanks [@atom63](https://github.com/atom63)! - Menubar takes `variant="ghost"`, with no box of its own, for a bar that sits on a desktop's menu bar or in a window. `useShortcutResolver` resolves shortcuts one at a time, for a list of commands whose length changes, and `useKeyboard` says whether the person has Apple's keyboard or a PC's. `platformConventions` says where each system keeps an app's menus: at the top of the screen or in the window.
  
  `@atom63/ui-react/desktop` draws and answers an app's commands from one definition: `WindowMenubar`, `AppMenubar`, `AppMenuItems`, `useAppShortcuts` and `listAppCommands`.

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - Chat components take `size="sm"`, one type step down for a side panel: set it once on `ChatMessageList` and the messages, steps, sources, approvals and statuses in it follow; `ChatComposer` and `ChatSuggestions` take their own. A turn that arrives fades and rises in, `ChatSuggestions` takes `open` and fades out before it unmounts, and the composer's send, stop and voice icons swap in one cell. With reduced motion each changes at once.

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - `ChatComposer` and `ChatMessage` take a `quote`: the text the reader selected to ask about. The composer shows it on the field with a remove button (`onQuoteRemove`), and the message shows it above its words. `ChatSources` with a single `ChatSource` shows it on one line with nothing to unfold. On a phone, `AppView layout="phone"` ends above the on-screen keyboard and puts its tab bar away while it is up, so a docked composer stays in sight; `useKeyboardInset` does the same for a view of your own.

- [#1059](https://github.com/atom63/atom63-design-system/pull/1059) [`36c5ef5`](https://github.com/atom63/atom63-design-system/commit/36c5ef575b66341d3891e83e846483575f57dcb1) Thanks [@atom63](https://github.com/atom63)! - ChatSteps takes `running`: a slow sheen crosses its label while the steps run. ChatComposer's send and stop button is as tall as its row, so it sits evenly in the pill, and the text starts closer to the attach button; pass `size="icon"` buttons to `attach` and `actions` at `md`. The chat panel and the portfolio starter no longer draw a sparkles icon for the assistant.

- [#1040](https://github.com/atom63/atom63-design-system/pull/1040) [`b9d5578`](https://github.com/atom63/atom63-design-system/commit/b9d55787da7ccfe81048677d9d4cffdd7f3e4193) Thanks [@atom63](https://github.com/atom63)! - Merges PreviewCard into HoverCard. Both drew the same Base UI primitive with the same surface, so `PreviewCard`, `PreviewCardTrigger`, `PreviewCardPopup`, `previewCardContract` and `recipes/preview-card.css` are gone.
  
  Migration: use `HoverCard`, `HoverCardTrigger` and `HoverCardContent`; the props are the same. `PreviewCardPopup` set its parts 8px apart in a column, so give `HoverCardContent` `className="grid gap-item"` where you relied on that.

- [#1041](https://github.com/atom63/atom63-design-system/pull/1041) [`f83a277`](https://github.com/atom63/atom63-design-system/commit/f83a277a1d74ceb013ce08b6c5be8ba5b6fa0bb1) Thanks [@atom63](https://github.com/atom63)! - The root now exports one value per component, its contract, instead of every list the contract is made of. Read a list from the contract: `buttonVariants` is `buttonContract.variants`, `dialogSizes` is `dialogContract.sizes`. The types a published package's props use (`ButtonVariant`, `DialogSize`) stay; for another, index the contract: `(typeof buttonContract.states)[number]`. The interfaces of the contracts (`ButtonContract`) are gone too: `typeof buttonContract`. The environment lists (`themes`, `modes`, `brands`), `getA11yPattern` and the cross-renderer contracts have not moved; the single patterns (`tabsPattern`) are read with `getA11yPattern`. `buttonContract` gains `sizes`, and `badgeContract` gains `paletteVariants`, `semanticVariants` and `solidVariants`.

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

## 0.2.0-beta.44

### Minor Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
  both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
  region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.

### Patch Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `MediaTile` takes `caption="hidden"` for a dense grid of pictures: the picture fills the tile edge to edge, and the
  label still names the button. The hover shade and the pressed edge lie over the picture there.

- [#1020](https://github.com/atom63/atom63-design-system/pull/1020) [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0) Thanks [@atom63](https://github.com/atom63)! - Every surface draws one edge. A muted `Frame` tray takes no `border` ring, because its fill is already its edge
  (`card` and `background` trays still do); in Aqua it takes the pane's fill under its drop shadow, through
  `--a63-frame-muted-tray-background`. An inset `ItemGroup` draws its edge over the rows, so a selected row no longer
  hides it, and the hairlines beside a selected row step aside. MDX keyboard keys and outputs lose the border on top of
  their fill. The data table block's phone rows are an inset `ItemGroup`.

- [#1021](https://github.com/atom63/atom63-design-system/pull/1021) [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368) Thanks [@atom63](https://github.com/atom63)! - The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
  Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
  `--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
  `GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
  "Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
  `role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
  it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
  `aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `ToolbarLink` is a real link inside a `Toolbar`: it takes part in the toolbar's arrow-key focus and looks like a
  `ToolbarButton`, with the same `size`, `variant`, `tone`, `shape`, `edge` and `indicator`. Pass `href`, or a router's
  link as `render`.

## 0.2.0-beta.43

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

## 0.2.0-beta.42

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

## 0.2.0-beta.41

### Minor Changes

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

- [#978](https://github.com/atom63/atom63-design-system/pull/978) [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.

- [#981](https://github.com/atom63/atom63-design-system/pull/981) [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c) Thanks [@atom63](https://github.com/atom63)! - Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.

- [#982](https://github.com/atom63/atom63-design-system/pull/982) [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its form controls in the same early Mac OS X gel as its Buttons and Tabs: Checkbox and Radio beads with a dark mark, a Select with a blue end behind its arrow, a blue Slider bead in a groove, a gel Progress bar that rolls barber-pole stripes while its value is unknown, and blue ScrollArea thumbs. Text fields are nearly square. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-choice-*`, `--a63-select-*`, `--a63-slider-*`, `--a63-progress-*` and `--a63-scrollbar-*`.

- [#984](https://github.com/atom63/atom63-design-system/pull/984) [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its overlays as early Mac OS X did: square, pinstriped menus with a solid brand row that runs edge to edge, groups parted by a gap instead of a line, pinstriped Dialogs and Popovers without the glass sheen, and pale yellow Tooltips. The main Button in a Dialog or AlertDialog footer pulses three times when it opens, and stays still under `prefers-reduced-motion`. Carousel and ScrollableList arrows are round gel, and an inset Sheet takes `--a63-overlay-radius`. Other themes look as before. A theme can set these alone through optional hooks: `--a63-menu-item-margin-inline`, `--a63-menu-item-edge-inset`, `--a63-menu-separator-height`, `--a63-menu-highlight-accessory-color`, `--a63-tooltip-*`, `--a63-dialog-action-*` and, for floating round controls such as Carousel arrows, `--a63-overlay-control-*`.

- [#985](https://github.com/atom63/atom63-design-system/pull/985) [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c) Thanks [@atom63](https://github.com/atom63)! - Aqua sets text in Lucida Grande, as early Mac OS X did, with Go as the open substitute on other systems. Import `@atom63/styles/fonts/go` to serve Go; its files load only while Aqua is on. A theme can now name the app's face with `--a63-font-face`, and a font the user picks still wins.

## 0.2.0-beta.40

### Patch Changes

- [#954](https://github.com/atom63/atom63-design-system/pull/954) [`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea) Thanks [@atom63](https://github.com/atom63)! - Controls no longer vanish on a muted container. Put `data-a63-ground="muted"` on a container painted with `--a63-surface-muted` and the tracks and quiet fills inside it (SegmentedControl, Slider, Progress, the Tabs track, ToggleGroup, ButtonGroup, a secondary Button, a muted Badge, the appearance panel's choice tracks) sit one step below it in light and dark; `data-a63-ground="base"` on a page or panel surface nested in it switches back. These recipes now read the new `--a63-control-well-background`, which is the muted surface by default, so nothing changes without the attribute. The modern and aqua themes no longer set `--a63-segment-background` and `--a63-segment-track-background`: they repeated the recipes' own default.

## 0.2.0-beta.39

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

- [#929](https://github.com/atom63/atom63-design-system/pull/929) [`dc4705e`](https://github.com/atom63/atom63-design-system/commit/dc4705e2345d305fbccf02d986b3bf28d73342e6) Thanks [@atom63](https://github.com/atom63)! - Draw the rest of the MDX article from recipes and remove `styles/base.css`. Tables, the article's rules for raw-JSX figures and body text, and the flow spacing of blocks (`mdxStyles.spacing`, now class hooks) join the `mdx-prose` recipe; captions, embedded media and raw-JSX figure media join `mdx-media`; a new `mdx-frame` spec draws the MDX frame's header and footer; an embedded code block in a frame item, a callout's flow and inner spacing and a key idea's paragraph spacing join their components' recipes. `mdxStyles.root` is now just the `mdx` hook and `mdxStyles.layout` is gone (the callout reads its spacing from its recipe). Table rows ease their hover veil with the Table's own control feedback instead of Tailwind's `transition-colors`.

- [#934](https://github.com/atom63/atom63-design-system/pull/934) [`7ec54ae`](https://github.com/atom63/atom63-design-system/commit/7ec54aeebe3a6d58b4452c3466ad791dd2d28f46) Thanks [@atom63](https://github.com/atom63)! - Draw the narrow and docs article variants from the `mdx-prose` recipe's new `variant` axis (`article | narrow | docs`): `articleNarrowProse` is now the `mdx-narrow` class hook and `docMdxStyles.root` the `mdx-docs` hook. The narrow column now centres a hero, an unmarked `.not-mdx` block and a `data-mdx-width` column block on the text column (the opt-out reset had pinned them to the inline start); docs code blocks no longer draw a second bordered panel inside the CodeBlock frame; docs column blocks start where the docs prose starts.

- [#936](https://github.com/atom63/atom63-design-system/pull/936) [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2) Thanks [@atom63](https://github.com/atom63)! - Page, Container, Section and ReaderLayout draw their padding, gaps and max-width frames from the new `page-layout` recipe. `containerMaxWidthStyles` now maps to `a63-MaxWidth-*` class hooks. Fixes: `maxWidth="widest"` caps at the new `--container-8xl` (1408px) (it generated no rule before, so it never capped), and a flush Section (the default) no longer gains top padding between the sm and md viewports.

- [#940](https://github.com/atom63/atom63-design-system/pull/940) [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49) Thanks [@atom63](https://github.com/atom63)! - SectionHeader draws its six variants, its alignment and the index-page hero hooks from the new `section-header` recipe. `pageIndexHeroTitleClassName` and `pageIndexHeroDescriptionClassName` are now class hooks (`a63-PageIndexHero-title`, `a63-PageIndexHero-description`) that win over the variant they sit in; pass them as `titleClassName` and `descriptionClassName`. Titles set in `--a63-font-display` (the headline font role, the app font unless a page sets it): an app that drew the hero in its own serif through `font-secondary` sets `--a63-font-display` to that serif instead. The title and description carry `data-slot="section-header-title"` and `"section-header-description"`.

## 0.2.0-beta.38

### Minor Changes

- [#907](https://github.com/atom63/atom63-design-system/pull/907) [`2797376`](https://github.com/atom63/atom63-design-system/commit/2797376c8521708dac8dd11b5563aef726b369b7) Thanks [@atom63](https://github.com/atom63)! - The inform surfaces are drawn from recipes (`packages/design/components/inform`, `inform-banner`, `inform-corner-flyout`, `inform-dialog` and `inform-spotlight`), the first components outside `@atom63/ui-react` to be: the recipe pipeline now reads web bindings from inform, widgets and mdx as well. Nothing looks different. Every surface now styles its title and the banner its edge from `data-severity`, so the surfaces no longer add `a63-Inform-text-*` or `a63-Inform-border-*` classes, and `SEVERITY_TEXT_CLASS` and `SEVERITY_BORDER_CLASS` are removed: a surface of your own styles itself from `data-severity` the same way. The banner sets `data-slot="inform-banner"`. `@atom63/ui-foundation` exports the five contracts.

- [#917](https://github.com/atom63/atom63-design-system/pull/917) [`1e99ed5`](https://github.com/atom63/atom63-design-system/commit/1e99ed52af9a3954e1b2b023a0b1f348e7329cc7) Thanks [@atom63](https://github.com/atom63)! - PageMeta, MediaPlaceholder, ScrollStage, VideoBlock and CreditsBlock draw from the `mdx-page-meta`, `mdx-media-placeholder`, `mdx-scroll-stage`, `mdx-video` and `mdx-credits` recipes instead of Tailwind utilities and hand-written sheets. They render as before, except that the CreditsBlock trigger's hover plate now eases with the control feedback motion (150ms, the standard curve, no motion under reduced motion) instead of a fixed 200ms ease-out.

- [#915](https://github.com/atom63/atom63-design-system/pull/915) [`fcffbe4`](https://github.com/atom63/atom63-design-system/commit/fcffbe47f2b4f17643ecb6c5c76f972ad6096fb9) Thanks [@atom63](https://github.com/atom63)! - Callout and KeyIdea draw from the `mdx-callout` and `mdx-key-idea` recipes instead of Tailwind utilities and base.css rules; nothing renders differently. Their flow margins and the spacing of the paragraphs and lists inside them stay with the MDX prose utilities until the prose draws from a recipe.

- [#913](https://github.com/atom63/atom63-design-system/pull/913) [`f0f1238`](https://github.com/atom63/atom63-design-system/commit/f0f1238899b3a4ae99db5ab8668da4fa9220a436) Thanks [@atom63](https://github.com/atom63)! - The first MDX blocks are drawn from recipes in `packages/design`: StatCard (`mdx-stat-card`), the frame item that Compare sets side by side (`mdx-frame-item`), and Compare (`mdx-compare`). Their type, colours and spacing moved out of Tailwind utilities and `styles/base.css` into the recipes; the generated stylesheets are imported into `@layer components`, and the frame item's after `base.css`, so every rule keeps the precedence the utility it replaces had. The blocks render the same. Each now sets `data-slot` on its own parts (`mdx-stat-card-value`, `mdx-frame-item-body`, `mdx-compare-items`, ...), and `@atom63/ui-foundation` exports their contracts. Recipe expressions accept the `ch` unit.

- [#916](https://github.com/atom63/atom63-design-system/pull/916) [`9520b2a`](https://github.com/atom63/atom63-design-system/commit/9520b2a581ee37ecda5e703a9dbf3241d67161e9) Thanks [@atom63](https://github.com/atom63)! - ResourceList draws its look from the `mdx-resource-list` recipe in `packages/design`: the panel rows, favicon, name, arrow and note, with the row hover and focus-visible states. Rendered output is unchanged.

- [#914](https://github.com/atom63/atom63-design-system/pull/914) [`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a container step (`when.container`, the steps in `packages/design/policies/containers.json`, which match Tailwind's container queries) and print the rule inside that `@container` query; golden cells come again at each step (`…@cq-md`) and are checked inside a query container of that width. Steps, Timeline and the sequence they share now draw from the `mdx-steps`, `mdx-timeline` and `mdx-sequence` recipes instead of Tailwind utilities; nothing renders differently.

- [#908](https://github.com/atom63/atom63-design-system/pull/908) [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15) Thanks [@atom63](https://github.com/atom63)! - Draw Image's edge, UIProvider's scoped text, MediaLightbox's on-media chrome and the appearance panel's colour sliders from recipes (`packages/design/components/{image,ui-provider,media-lightbox,color-slider}`), and export their contracts from `@atom63/ui-foundation`. Image, UIProvider and MediaLightbox compute the same styles as before.
  
  The slider rail and knob take their corners from two new track tokens, `--a63-track-rail-radius` and `--a63-track-knob-radius`: a pill by default, the control radius in the retro and terminal themes. Slider and the colour sliders now share one shape per theme, where the colour sliders used to draw their own square corners in retro and terminal. The colour sliders' inline colours are now `--color-slider-track`, `--color-slider-track-rtl` and `--color-slider-thumb` (were `--a63-color-slider-*`). MediaLightbox's view transition reads `--a63-motion-ease-emphasized` without a literal fallback.

- [#909](https://github.com/atom63/atom63-design-system/pull/909) [`5611d2c`](https://github.com/atom63/atom63-design-system/commit/5611d2cd067e2824f06a88f7ebec320b7036a0c2) Thanks [@atom63](https://github.com/atom63)! - Draw every widget component from a recipe in `@atom63/design`: WidgetText, WidgetSurface, WidgetCard, WidgetAvatar, WidgetStateFeedback, the hosted shell, WidgetImage, the type and inset ramp, and WidgetGrid each have a component spec, a recipe and golden cells.
  
  - The components no longer write design values inline: type, insets and the chrome icon come from the ramp classes (`widgetTypeClass`, `widgetInsetClass`, the new `widgetChromeIconClass`), and the TypeScript ramps (`WIDGET_TYPE_RAMP`, `WIDGET_BODY_INSET`, `WIDGET_BODY_GAP`) are generated from the same recipe. Two designed values that the inline styles used to hide now draw: the compact state's title and description leading (1.25 and 1.375) and the error fallback's space-3 gap.
  - WidgetGrid draws its grid from `widget-grid.css`; its `columns` and `gap` props only override `--widget-cols` and `--widget-gap`.
  - `WidgetTextTone` is `neutral | muted`; `default` is a deprecated alias of `neutral`. The `displayCompact` ramp role is now `display-compact`; `displayCompact` is a deprecated alias (`widgetTypeRole`).
  - Recipes gain `axisEnvironments` (an axis value that sets a design-system environment on the root, such as WidgetStateFeedback's compact density, computes its cells in it) and `portalParts`.

### Patch Changes

- [#923](https://github.com/atom63/atom63-design-system/pull/923) [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de) Thanks [@atom63](https://github.com/atom63)! - The MDX editor surfaces (`MdxSourceView`, `MdxSourceEditor`, `MdxLivePreview`) draw from a recipe (`mdx-editor`). The source is set in the system's mono face on the panel surface at the quiet fill strength. Its block padding and line height are the recipe's `--mdx-editor-pad` and `--mdx-editor-line` slots, so the active-range band stays on its lines at any density. The band marks those lines the way the system marks highlighted code lines: the accent's tone fill with a 2px accent bar at the inline start. The editor rings inside its edge in the field focus ring while it has keyboard focus; before, it showed no focus at all. Its highlighting now follows the colour scheme, as CodeBlock's does; it used to be dark-only, which washed the source out in light mode.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - ExampleContainer and ExampleFrame draw from a recipe (`mdx-example`). The frame's larger padding now follows the example's own width (the lg container step) instead of the viewport, so an example in a narrow column keeps the compact padding; the embedded frame's dot grid reads the quiet fill strength token instead of a literal 40%.

- [#920](https://github.com/atom63/atom63-design-system/pull/920) [`735ead1`](https://github.com/atom63/atom63-design-system/commit/735ead1f5e72fb99b574e0049c9905183c76d075) Thanks [@atom63](https://github.com/atom63)! - ImageCompare draws from a recipe in `packages/design` (`mdx-image-compare`). Its labels and grip sit on the on-media plate (the on-media surface, hairline and foreground, frosted by `--a63-glass-backdrop`) and the handle is a line in the on-media foreground lifted by the on-media shadow, so they read the same on any picture in light and dark mode; the grip deepens to the strong on-media surface under a pointer or a press, and keyboard focus rings in the on-media ring.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - LayerStack draws from a recipe in `packages/design` (`mdx-layer-stack`): its header title and description, each layer's panel (padding, container-step spacing, hover wash), number badge, label, title, facets and facet names and text. The hover wash now eases with the control feedback motion and is static under reduced motion. Rendered styles are unchanged.

- [#923](https://github.com/atom63/atom63-design-system/pull/923) [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de) Thanks [@atom63](https://github.com/atom63)! - The MDX layout primitives draw from a recipe (`mdx-layout`): the Stack and Grid gaps (now carried in `data-gap`), StatGrid's gap, Bleed's viewport cap and Aside's type and margins. They render as before.

- [#922](https://github.com/atom63/atom63-design-system/pull/922) [`8ad684e`](https://github.com/atom63/atom63-design-system/commit/8ad684e2ada0cd183db894cfbb3bf16e417f661b) Thanks [@atom63](https://github.com/atom63)! - The MDX media foundation draws from a recipe (`mdx-media`): the media frame, the framed hairline (also on embedded videos and iframes), the picture's radius, the aside and the lightbox trigger. The trigger's zoom badge now rides an on-media plate (the on-media surface and hairline, frosted by the glass backdrop) instead of a page-coloured veil, shows on keyboard focus as well as hover, and always shows on a device that cannot hover; keyboard focus rings the picture inside its edge in the on-media ring, as ImageCompare does, instead of the browser's default ring. The badge icon is lucide's `Maximize2`.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - MermaidDiagram draws from a recipe in `packages/design` (`mdx-mermaid`): header, titles, zoom readout, stage, canvas, diagram box, parse error and rendering note. The zoom controls are muted ghost buttons (`tone="muted"`), resting in the secondary colour and reaching full contrast on hover and focus, as the system's secondary header actions do. The stage's focus ring takes the control ring width, and the canvas's zoom and pan transition uses the fast duration and the standard ease tokens. Two border-colour rules that never applied (the Frame's own rules win) are dropped.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - MdxPageSkeleton draws its line sizes, stacks and gaps from a recipe (`mdx-page-skeleton`) instead of Tailwind utilities; the page renders the same. LayerStack, MermaidDiagram and PageTableOfContents import their generated sheets into the components layer, so a caller's utilities still win over them.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - PageTableOfContents draws from a recipe in `packages/design` (`mdx-page-toc`): the rail's title and links, the floating panel's trigger, body, list and progress line, the dropdown menu and every link's layout, depth and hover, focus and current states. A link carries its layout in `data-layout`. Rail sub-headings now render at the extra-small step on a 16px line as intended (the 13px rail size used to outrank it), and the menu trigger's icon takes the Button's own small icon size. Links ease with the fast duration and standard ease tokens, static under reduced motion.

- [#925](https://github.com/atom63/atom63-design-system/pull/925) [`d9104b6`](https://github.com/atom63/atom63-design-system/commit/d9104b62dc06d85a4e38d4f2a76664310615403c) Thanks [@atom63](https://github.com/atom63)! - MDX prose draws from a recipe (`mdx-prose`): the headings, body text, lead and small print, links, inline elements, inline code, code blocks without highlighting, quotes, lists, the rule, keyboard keys and disclosures. `mdxStyles.headings`, `mdxStyles.text` and those `mdxStyles.content` entries are now class hooks (`mdx-h2`, `mdx-body mdx-p`, `mdx-link`, …) instead of Tailwind utilities, so the prose renders from `@atom63/mdx/styles` without a Tailwind scan of the package. The prose renders as before, except a link's resting underline, which now takes the `--a63-mix-ink-faint` ink (32%, was 30%) and eases only its colour on hover. `MDXContentProvider`'s root is the prose root (`data-slot="mdx"`). The recipe expression schema gains the keywords `italic`, `disc`, `decimal`, `sub`, `super`, `dotted` and `help`.

- [#900](https://github.com/atom63/atom63-design-system/pull/900) [`c0bbb76`](https://github.com/atom63/atom63-design-system/commit/c0bbb7694adbdea3fbc210200291026d872c0ac0) Thanks [@atom63](https://github.com/atom63)! - Sidebar is drawn from a recipe in `@atom63/design`. Its contract lists the hover, pressed, open, focus-visible, disabled and current states its rows draw, and its spec names the parts the recipe draws (the surface, the static column, the content plate beside an inset sidebar, group labels and actions, static rows, badges and nested lists). An outline row now shows its current, open and pressed states (they were hidden under the outline's page fill), and a current accent row keeps its accent wash while hovered.

## 0.2.0-beta.37

### Patch Changes

- [#897](https://github.com/atom63/atom63-design-system/pull/897) [`c83ab51`](https://github.com/atom63/atom63-design-system/commit/c83ab517d596aaa17bf7f5e067652c560091a913) Thanks [@atom63](https://github.com/atom63)! - Autocomplete and Combobox now draw their fields with Input's chrome. `AutocompleteInput`, `ComboboxInput` and `ComboboxChips` render an InputGroup (`.a63-InputGroup`, Input's text field and in-field buttons), so Input's recipe draws them in every size and state, and they take Input's `variant` (`default`, `filled`, `plain`; contracts gain `variants` and `defaultVariant`). The visible changes: the disabled field fades to Input's 0.56 (was 0.64), hover strengthens the border on any pointer as Input's does, and the clear and trigger buttons are InputGroupButtons (icon-xs ghost buttons, named by `data-trigger-slot`). The autocomplete and combobox list now fades and scales in and out (the transition sat on an element Base UI never marks), and a Combobox chip on a `filled` field takes the control fill so it stays visible. An InputGroupButton keeps its quiet in-field look when a caller gives it its own `data-slot` (SearchField's clear lost it). The Autocomplete recipe keeps only the list's copy; Combobox's keeps the chips row, its text box and the chips.

- [#899](https://github.com/atom63/atom63-design-system/pull/899) [`68746a1`](https://github.com/atom63/atom63-design-system/commit/68746a1529ccade04b812d95ae6dbf10fe53a8bb) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu is drawn from a recipe in `@atom63/design`. Its contract lists the hover and focus-visible states its titles and links draw, and its spec names the title's chevron as a part. The narrow-screen viewport rule now stops below the small step (40rem) instead of including it, so a 640px screen gets the same row as every wider one.

## 0.2.0-beta.36

### Patch Changes

- [#882](https://github.com/atom63/atom63-design-system/pull/882) [`cb9302f`](https://github.com/atom63/atom63-design-system/commit/cb9302fe709c675b26a83d90110b6fb749d33faa) Thanks [@atom63](https://github.com/atom63)! - Autocomplete's field is now drawn from a recipe. The recipe holds the field in each size and its
  hover, focus, invalid and disabled states, the placeholder, the start icon, the clear and trigger
  buttons, and the list's empty and status copy. The popup's plate and rows still come from Menu.
  The contract now lists the field's `focus-visible` state. Each part keeps the weight of one class,
  so a caller's class on a part still overrides it, and no computed style changes, in Autocomplete
  or in Combobox, which shares the field's buttons.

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

- [#881](https://github.com/atom63/atom63-design-system/pull/881) [`1d28a8d`](https://github.com/atom63/atom63-design-system/commit/1d28a8d8f0ed755fbf9dcb18361f440e43f36c5f) Thanks [@atom63](https://github.com/atom63)! - Prose is now drawn from a recipe. The recipe holds the type steps of each size, the reading colours,
  weights and leadings of each element, the link's underline and focus ring, the code chips and
  blocks, the list markers, and the line colours and radii. Its size steps are the private
  `--prose-*` properties: `--a63-prose-body-size`, `--a63-prose-h1-size` to `--a63-prose-h6-size`
  and `--a63-prose-gap` became `--prose-body-size`, `--prose-h1-size` to `--prose-h6-size` and
  `--prose-gap`, next to the existing `--prose-heading-gap`. The contract lists the link's `hover`
  and `focus-visible` states. Every element rule still has no specificity, and no computed style
  changes.

## 0.2.0-beta.35

### Minor Changes

- [#844](https://github.com/atom63/atom63-design-system/pull/844) [`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be) Thanks [@atom63](https://github.com/atom63)! - Add ChatApproval: asks the person to allow or deny one action an assistant wants to take (a tool call in `approval-requested`), then keeps their answer in the buttons' place, announced politely, with keyboard focus moved to it.

- [#844](https://github.com/atom63/atom63-design-system/pull/844) [`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be) Thanks [@atom63](https://github.com/atom63)! - Add ChatAttachments and ChatAttachment: a file sent with a message, or waiting in a composer, as a chip with a square preview (the picture for an image, the file's icon otherwise), its name and type, a remove button when the host can remove it, and a busy state while it uploads. ChatMessage takes `attachments`, drawn above the content and outside the bubble, on the turn's side.

- [#844](https://github.com/atom63/atom63-design-system/pull/844) [`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be) Thanks [@atom63](https://github.com/atom63)! - Add ChatSources and ChatSource: the pages and documents an assistant reply drew on, folded under a trigger that counts them, each with the host it came from under its title.

- [#854](https://github.com/atom63/atom63-design-system/pull/854) [`5c096ca`](https://github.com/atom63/atom63-design-system/commit/5c096cac4209e415900e0e9ef4e9c27c33a16876) Thanks [@atom63](https://github.com/atom63)! - Add `CheckboxGroup`: it holds the checked values of a set of checkboxes as one list and stacks them. A `Checkbox` with `parent` inside it checks or clears every value in `allValues` and shows the mixed state when only some are checked. The checkbox contract gains the `checkbox-group` slot, and its spec the group part and four outcomes.

- [#857](https://github.com/atom63/atom63-design-system/pull/857) [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb) Thanks [@atom63](https://github.com/atom63)! - Add `Combobox`: pick one value, or several with `multiple`, from a list that typing filters. `ComboboxInput` is the field for one value (text box, chevron trigger, optional clear); `ComboboxChips` with `ComboboxChip` and `ComboboxChipsInput` is the field for several, with each chosen value as a muted Badge and its remove button. Rows are menu rows with a check for chosen items, and the popup is the shared menu plate, as Autocomplete's is. `UILabels` gains `showOptions` and `removeValue`.

- [#859](https://github.com/atom63/atom63-design-system/pull/859) [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155) Thanks [@atom63](https://github.com/atom63)! - Add `DatePicker` to the `@atom63/ui-react/calendar` entry: a field that shows the chosen date, or a range with `mode="range"`, and opens a Calendar in a Popover. The field is Select's trigger, so it lines up with selects and inputs in a form (height, edge, focus ring, danger state); the date is written in the reader's locale or the one given (`locale`), the field is named by its label followed by the date it shows, and `name` submits it as ISO 8601. Choosing a day closes the calendar and returns focus to the field; a range closes after its second end. `UILabels` gains `pickDate` and `pickDates` for the placeholder.

- [#851](https://github.com/atom63/atom63-design-system/pull/851) [`857af1d`](https://github.com/atom63/atom63-design-system/commit/857af1dae6848378e8960f648d7b50af87fde0a3) Thanks [@atom63](https://github.com/atom63)! - Add Meter (Base UI Meter): a measured amount within a known range, such as storage used, a quota or a battery level. It composes Progress's look, with MeterLabel, MeterTrack, MeterIndicator and MeterValue parts and the same tone and value tone. The part-placement lint knows Meter's parts.

- [#852](https://github.com/atom63/atom63-design-system/pull/852) [`fd94745`](https://github.com/atom63/atom63-design-system/commit/fd94745d94981653cc22c6005629eda3f1ec4aee) Thanks [@atom63](https://github.com/atom63)! - Add Toolbar (Base UI Toolbar): the actions and controls that act on one view or selection, one Tab stop walked with the arrow keys. ToolbarButton is a muted ghost Button by default; ToolbarGroup and ToolbarSeparator group and divide them.

- [#868](https://github.com/atom63/atom63-design-system/pull/868) [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73) Thanks [@atom63](https://github.com/atom63)! - FramePanel takes `surface="none"`: a flat panel with no fill and no shadow, for a tray that holds a
  single panel, so the tray's fill and edge are the block's one boundary. The MDX Notice and Sequence
  blocks (Callout, KeyIdea, Steps, Timeline) use it instead of restyling the panel from
  `@atom63/mdx`'s stylesheet, which set `--a63-surface-shadow` by hand. They look the same.

- [#859](https://github.com/atom63/atom63-design-system/pull/859) [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155) Thanks [@atom63](https://github.com/atom63)! - `PopoverContent` takes `width`: `reading` (default, the fixed reading width) or `content`, where the panel hugs what it holds, such as a calendar. DatePicker uses it and composes Select's trigger recipe, so it has no stylesheet of its own.

- [#863](https://github.com/atom63/atom63-design-system/pull/863) [`77b2aa1`](https://github.com/atom63/atom63-design-system/commit/77b2aa1026d3774e8611a09e0ef283939ec9bfd7) Thanks [@atom63](https://github.com/atom63)! - Every theme states its signature. `policies/theme-levers.json` names the levers a theme can turn (paint, edges, depth, material, corners, type and focus) and which token names belong to each; each theme's `theme.json` says how it turns every lever its tokens touch and which one or two make it recognisable. `pnpm generate:design` fails when a theme sets a token no lever names, or when its signature leaves out a lever it turns or describes one it does not. `themeRegistry` in `@atom63/ui-foundation` carries each theme's `levers` (with how many of its tokens fall under each) and `defining`, and the new `themeLevers` export lists the levers.

- [#869](https://github.com/atom63/atom63-design-system/pull/869) [`1051173`](https://github.com/atom63/atom63-design-system/commit/1051173f813b948615f04c113adfa5aa77391df8) Thanks [@atom63](https://github.com/atom63)! - A toned toast (`toast.success`, `toast.error`, …) now keeps the overlay fill and border of a neutral one and shows its tone in its icon and status word. The status tint is opt-in: `richColors` on the Toaster tints every toned toast, and `{ richColors: true }` in a toast's options tints that one, as in Sonner. Toaster's contract gains the `tints` list (`none`, `status`) and its recipe the `tint` axis; a binding axis may now map a recipe value to the value a library writes (`values`).

### Patch Changes

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Checkbox draws from a recipe in `packages/design`, like Radio: `checkbox.css` is generated, with its layout, target, hidden indicator, hover lean and reduced-motion state in `checkbox.native.css`. Its contract lists the `focus-visible` state it shows. Computed styles are unchanged.

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - MediaTile draws its fill, radius, type, padding, pressed edge, focus ring, disabled and muted fades,
  check and corner from a recipe. Its contract now lists the `hover` and `focus-visible` states it
  always drew, and its spec gains a `picture` part (what a muted tile fades). The label's weight reads
  `--font-weight-medium` instead of a literal 500. No computed style changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Menubar draws its bar and titles from a recipe in `packages/design` and composes DropdownMenu for its menus. Its contract lists the `hover` and `focus-visible` states its titles show. `menubar.css` is generated; computed styles are unchanged.

- [#872](https://github.com/atom63/atom63-design-system/pull/872) [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62) Thanks [@atom63](https://github.com/atom63)! - Draw secondary text over media and on a weather face with `mix-blend-mode: plus-lighter` instead of a faded white. New tokens `--a63-on-media-muted-foreground` and `--a63-on-media-muted-blend`, and `--a63-weather-muted-blend` beside `--a63-weather-muted-foreground`; the utilities `text-on-media-muted` and `text-weather-muted` set each ink with its blend. Plus-lighter adds 60% white to the ground instead of mixing 70% white into it, so the line keeps the picture's or the sky's hue instead of turning a milky grey, and on every weather tone it reads no lower than before. Aqua, retro and terminal keep the normal blend (a dark text-shadow or an opaque ink), and forced colors turn both blends to `normal`.
  
  Consumers: `--a63-weather-muted-foreground` is now white at 60% in the default and modern themes. Draw it with `text-weather-muted` (or add `mix-blend-mode: var(--a63-weather-muted-blend)`) and put `isolate` on the weather face; without the blend the line is fainter than before.

## 0.2.0-beta.34

### Patch Changes

- [#836](https://github.com/atom63/atom63-design-system/pull/836) [`a4dee6c`](https://github.com/atom63/atom63-design-system/commit/a4dee6c87d7408ca8a90d7bc49b2ff631c941325) Thanks [@atom63](https://github.com/atom63)! - AlertDialog takes a `container`: the alert dialog renders into that element and covers only it, traps focus in the popup, and leaves the page scrolling and in reach (so the popup no longer claims `aria-modal`, and it does not stick to the bottom on a phone). A confirmation that belongs to one region, such as a chat panel, no longer needs a hand-built popup around the AlertDialog parts.
  
  A new `part-within-root` rule in `@atom63/eslint-plugin` reports a part placed outside the root its recipe styles it under, such as an `AlertDialogHeader` inside a hand-built `DialogPrimitive.Popup` or a `CardTitle` inside a `DialogPopup`. Since beta.45 the recipes style parts only inside their root's class, so such a part renders unstyled. It is on in `recommended`.

## 0.2.0-beta.33

### Minor Changes

- [#832](https://github.com/atom63/atom63-design-system/pull/832) [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346) Thanks [@atom63](https://github.com/atom63)! - Themes come from a registry of folders: each theme is `packages/design/tokens/themes/<id>/` (`theme.json` with its name, summary, default and mode split; `theme.resolver.json`; `theme.native.css`), and every list of themes is generated from those folders. `@atom63/ui-foundation` exports `themeRegistry`, `themeIds` and `defaultThemeId`, which set the `theme` personalization axis; `THEME_OPTIONS` in `@atom63/ui-react/theme` and the starter's theme picker read their labels from it. `@atom63/styles` generates `./themes` and the `./themes/<id>` exports from the folders; `./themes` now imports retro before terminal (the registry order). No theme's values change.

### Patch Changes

- [#827](https://github.com/atom63/atom63-design-system/pull/827) [`e15c181`](https://github.com/atom63/atom63-design-system/commit/e15c1811a6c675843b616d834f639f903b037226) Thanks [@atom63](https://github.com/atom63)! - The component contracts are now generated from the `contract` block of each component's spec in `packages/design`; the generated modules name that source. No API change.

## 0.2.0-beta.32

### Minor Changes

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Add the panel personalization axis: `data-a63-panel="solid"` (the default) or `"translucent"`. Translucent makes the panel and overlay fills 80% opaque and blurs what shows through them (`--a63-surface-opacity`, `--a63-panel-backdrop`); a theme with its own surface material (aqua, terminal) keeps it on either value. `applyPersonalization` stamps the attribute, `parsePersonalization` reads it, `PANEL_OPTIONS` lists the values and the appearance panel shows a Panels choice when the controller has `setPanel`. `PersonalizationState.panel` and `setPanel` are optional, so existing controllers keep type-checking. The token manifest now types backdrop tokens as `blur`, not `color`.

## 0.2.0-beta.31

### Minor Changes

- [#786](https://github.com/atom63/atom63-design-system/pull/786) [`818fca7`](https://github.com/atom63/atom63-design-system/commit/818fca7702d81599edf794643915618e740e95a7) Thanks [@atom63](https://github.com/atom63)! - Frame is now a well: the tray draws the one edge and its panels separate from it by fill. `Frame` `border` defaults to `off` (was `strong`), a `FramePanel` no longer inherits the tray's ring (it takes one only from its own `border`), and panels drop the outer surface shadow. This removes the nested outlines and stacked panel edges the runtime `one-boundary` and `nested-outline` checks found. Pass `border="subtle"` or `"strong"` to ring a tray or a panel explicitly.

## 0.2.0-beta.30

### Patch Changes

- [#768](https://github.com/atom63/atom63-design-system/pull/768) [`7dbf68f`](https://github.com/atom63/atom63-design-system/commit/7dbf68fc90e96443eb0e5213fb1c624d16896f43) Thanks [@atom63](https://github.com/atom63)! - Toaster's cross-renderer contract gains the shared outcome `dismissal-is-reported`: its close and
  cancel buttons report a dismissal, its action button reports the action and then dismisses the toast.
  The Toaster and Breadcrumb specs now write their behaviour as transitions, so every renderer runs them.

## 0.2.0-beta.29

### Minor Changes

- [#748](https://github.com/atom63/atom63-design-system/pull/748) [`8cc8ca5`](https://github.com/atom63/atom63-design-system/commit/8cc8ca5b68570a8a74651c2c8b6b05ac16d0e2bc) Thanks [@atom63](https://github.com/atom63)! - Add `edge` to Button and `variant="ghost"` to SelectTrigger.
  
  - `edge="start" | "end" | "both"` pulls a Button out by its own inline padding (for an icon size, the space around its icon), so a ghost or link button's ink meets its container's inset instead of its hover box. Consumers no longer hand-roll negative margins for it. The contract lists the values as `buttonEdges` (`ButtonEdge`).
  - `variant="ghost"` draws a SelectTrigger with no fill, edge or shadow at rest and a ghost button's fill on hover, for a trigger that stands in a title or a breadcrumb (`size="lg"` for a title). The contract lists `selectVariants` (`SelectVariant`), default `default`.
  
  Both are recipe rules, so the golden cells carry their values for every renderer.

### Patch Changes

- [#752](https://github.com/atom63/atom63-design-system/pull/752) [`25d405f`](https://github.com/atom63/atom63-design-system/commit/25d405f22d9841c4aea5e9e3fca5337f47f484cc) Thanks [@atom63](https://github.com/atom63)! - The stylesheets of ChatComposer, ChatConversation, ChatSteps, ChatSuggestions and ChatTypingIndicator are now generated from their recipes in `packages/design` (ADR 0010), which finishes moving every component with a recipe off hand-written CSS. They draw the same: no computed-style difference in any look, state or layout. The ChatSteps contract lists the trigger's `hover` and `focus-visible` states, and the ChatComposer contract lists `multiline`, the inline composer whose text has wrapped.

- [#745](https://github.com/atom63/atom63-design-system/pull/745) [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947) Thanks [@atom63](https://github.com/atom63)! - Three component motions that used hand-written durations now read motion tokens: `--a63-motion-disclosure-duration` (200ms, Accordion's panel and indicator), `--a63-motion-spinner-duration` (800ms, LoadMoreTrigger's spinner) and `--a63-motion-progress-sweep-duration` (1000ms, Progress's indeterminate sweep). The values are unchanged, and each drops to 0ms under reduced motion. The shadcn bridge defines them too. Accordion's and LoadMoreTrigger's contracts name the tokens.

- [#755](https://github.com/atom63/atom63-design-system/pull/755) [`0ad5e94`](https://github.com/atom63/atom63-design-system/commit/0ad5e94b7bcd880a61b1daf1a22428ef6cd24fab) Thanks [@atom63](https://github.com/atom63)! - Tabs select as the arrow keys move focus (automatic activation, the WAI-ARIA APG recommendation when panels show without delay). Pass `activateOnFocus={false}` to `TabsList` to keep manual activation, where Enter or Space selects the focused tab, for panels that are slow or expensive to show. The Tabs contract's accessibility option `activation` is now `automatic`.

## 0.2.0-beta.28

### Patch Changes

- [#714](https://github.com/atom63/atom63-design-system/pull/714) [`650a4cb`](https://github.com/atom63/atom63-design-system/commit/650a4cb154ff2417cc260f16cbdb89b6f3546bf0) Thanks [@atom63](https://github.com/atom63)! - Accordion's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). Its translucent trigger fills (hover and open, where a theme does not set its own) now mix with `transparent` in oklab instead of oklch, which removes Chromium's faint red cast in terminal dark; nothing else draws differently. Accordion's contract now lists `hover` among its states: a trigger takes the trigger hover fill under a pointer.
  
  Accordion now keeps its `a63-Accordion` root class when it is given a `className` (the MDX `Accordion` block passes one), so its recipe rules, which are scoped to the root, reach its triggers there too.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - AlertDialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. Its transparent mixes (the media chip's tint and hairline, the default footer's band) now mix in oklab instead of oklch, which keeps their hue in Chromium. AlertDialog's contract now lists `starting` and `ending` among its states: the popup and backdrop are transparent while they enter and leave.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Carousel's stylesheet is now generated from its design recipe (`packages/design/components/carousel/recipe.json`) and `carousel.native.css`, with no change to its computed styles. Carousel's contract lists a `current` state, the page dot of the slide that shows.

- [#739](https://github.com/atom63/atom63-design-system/pull/739) [`848963b`](https://github.com/atom63/atom63-design-system/commit/848963b0f2da5e23259fc1d9c1c0b4948f514a3a) Thanks [@atom63](https://github.com/atom63)! - The cross-renderer contracts of Accordion, AlertDialog, Badge, Calendar, Card, Carousel, Dialog, DropdownMenu, Input, Item, LoadMoreTrigger, PageTitle, Progress, Radio, SearchField, SegmentedControl, Select, Slider, Switch, TabBar, Tabs, Textarea and Toggle now describe their main motion (kind, duration, easing, direction and reduced motion), generated from the component specs in `packages/design` (ADR 0010 Phase 5). Toaster's motion now names what Sonner draws (400ms `ease`, rising into place, static under reduced motion) instead of a `motion-standard` token that does not exist.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Dialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. The default footer's muted band now mixes with `transparent` in oklab instead of oklch, which keeps the surface's hue in Chromium. Dialog's contract now lists `hover` and `pressed` among its states: the close button takes the control hover fill under a pointer and while pressed.

- [#736](https://github.com/atom63/atom63-design-system/pull/736) [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd) Thanks [@atom63](https://github.com/atom63)! - The shared menu stylesheet (DropdownMenu, ContextMenu, Menubar, Select's and Autocomplete's panels and rows) is now generated from DropdownMenu's recipe in `packages/design` (ADR 0010): the panel's overlay paint, the rows' geometry and type, the neutral and accent highlight, the destructive and disabled rows, the label, separator, shortcut, indicator and submenu arrow. The structure (layout, the popup's motion, inset rows, the keyboard focus ring, right-to-left chevrons, reduced motion and forced colours) stays hand-written in `menu.native.css`. The DropdownMenu contract now lists the `tones` its content takes (from the menu contract). Computed styles are unchanged.

- [#740](https://github.com/atom63/atom63-design-system/pull/740) [`bfd3639`](https://github.com/atom63/atom63-design-system/commit/bfd3639ab9135dcf76c5d99060c457b260550a76) Thanks [@atom63](https://github.com/atom63)! - Progress's fill and Tabs' panel entrance now read the public motion tokens `--a63-motion-duration-slow` and `--a63-motion-duration-normal` instead of the internal primitives `--duration-slow` and `--duration-normal`. The values are the same (500ms and 250ms), so nothing moves differently; a theme that retunes the public durations now reaches them too. Progress's contract names the public token.
  
  The shadcn bridge (`compat/a63-from-shadcn.css`) now defines `--a63-motion-duration-slow` (500ms, 0ms under reduced motion), which Progress reads.

## 0.2.0-beta.27

### Minor Changes

- [#713](https://github.com/atom63/atom63-design-system/pull/713) [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20) Thanks [@atom63](https://github.com/atom63)! - Add ChatConversation, the scrolling viewport of an assistant chat: it follows the newest turn as a reply streams in, stops following when the reader scrolls up, and then shows a jump-to-latest button. `useChatAutoScroll` gives the same behaviour to a scroll container of your own.

- [#713](https://github.com/atom63/atom63-design-system/pull/713) [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20) Thanks [@atom63](https://github.com/atom63)! - Add ChatSuggestions. ChatSuggestions offers a few prompts the reader can send with one press, usually in an empty conversation above the ChatComposer.

## 0.2.0-beta.26

### Patch Changes

- [#689](https://github.com/atom63/atom63-design-system/pull/689) [`427703c`](https://github.com/atom63/atom63-design-system/commit/427703cade9e2c206064323a79ef1646b02a9803) Thanks [@atom63](https://github.com/atom63)! - DestinationLink's and Amount's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). They draw the same: no computed-style difference in every variant, tone, size, fraction placement and state, in every look. DestinationLink's contract now lists the `hover` state its recipe draws (`destinationLinkStates` is `rest`, `hover`, `focus-visible`).

- [#705](https://github.com/atom63/atom63-design-system/pull/705) [`e6ed6cb`](https://github.com/atom63/atom63-design-system/commit/e6ed6cbe9e54fd78a6fee21842d6324b217ae353) Thanks [@atom63](https://github.com/atom63)! - Select's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same as before. Select's contract now lists `hover` among its states, as Input's does: the trigger's border strengthens under a pointer.

## 0.2.0-beta.25

### Patch Changes

- [#684](https://github.com/atom63/atom63-design-system/pull/684) [`5412c03`](https://github.com/atom63/atom63-design-system/commit/5412c03721b3c3934c899df0f8d526748cabd7b5) Thanks [@atom63](https://github.com/atom63)! - Avatar's cross-renderer contract lists `fallback-preserves-identity` once, as a shared outcome; it was also listed as an accessibility outcome.

- [#673](https://github.com/atom63/atom63-design-system/pull/673) [`649cd21`](https://github.com/atom63/atom63-design-system/commit/649cd219e1b9b1491e4b3bd7fa4ce0065d00f824) Thanks [@atom63](https://github.com/atom63)! - Button's cross-renderer contract is now generated from its spec in `packages/design` (ADR 0010, Phase 3). Its motion now names what the web draws: `easing` is `control-feedback-ease` (was `ease-out`) and `reducedMotion` is `static` (was `none`), since the press feedback stops under reduced motion.

## 0.2.0-beta.24

### Minor Changes

- [#650](https://github.com/atom63/atom63-design-system/pull/650) [`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0) Thanks [@atom63](https://github.com/atom63)! - The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.
  
  `withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.

## 0.2.0-beta.23

### Minor Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.

## 0.2.0-beta.22

### Patch Changes

- [#640](https://github.com/atom63/atom63-design-system/pull/640) [`e05bc72`](https://github.com/atom63/atom63-design-system/commit/e05bc72212a4f4a398a3e0c9096331be1c1f061d) Thanks [@atom63](https://github.com/atom63)! - Update development dependencies (eslint, vitest, playwright). No runtime change.

## 0.2.0-beta.21

### Minor Changes

- [#615](https://github.com/atom63/atom63-design-system/pull/615) [`29a9173`](https://github.com/atom63/atom63-design-system/commit/29a91739344a26cd9387fe99dc0a24584b141f3a) Thanks [@atom63](https://github.com/atom63)! - Component contracts describe the web renderer only. The iOS platform, the Swift fields of the cross-renderer contract (`catalogItem`, `swiftUIRenderer`, `swiftUIRendererByVariant`, `parity`, `platformAdaptations.swiftUI`), the `ContractParity` type and the `A11yIos*` types are removed. `atom63 component` describes the behavior contract instead of a web and iOS one.

## 0.2.0-beta.20

### Minor Changes

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Add FileDropzone: a zone that takes files dropped onto it or chosen with the system picker. The native file input covers the zone, so a click, Enter or Space opens the picker and screen readers announce a file button named by `label`, described by `description`. Drops are filtered by `accept` (MIME types, `type/*` and extensions) and reported through `onFilesChange` and `onFilesRejected`; without `multiple` only the first accepted file is taken. `orientation` is `vertical` (default, a centred block) or `horizontal` (a compact row); `busy`, `invalid` and `disabled` set the states, `draggingLabel` replaces the label during a drag, and `icon` replaces the upload icon or hides it with `null`.

- [#586](https://github.com/atom63/atom63-design-system/pull/586) [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616) Thanks [@atom63](https://github.com/atom63)! - Add PageTitle and PageTitleBack, the title of a phone screen. A sticky bar holds a back link at the start and actions at the end. Under it sits a large title, the page's h1, with an optional meta line. Once the large title scrolls under the bar, the bar shows a compact title and draws its edge. `display="inline"` keeps only the bar. This matches SwiftUI's `.navigationTitle` with `.navigationBarTitleDisplayMode(.large)`.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Add Prose: plain HTML from Markdown, a CMS or an agent (headings, paragraphs, links, lists and GFM task lists, quotes, code, tables, images and rules) set in the system's type ramp and reading colours. Wrap react-markdown output or stored HTML in it instead of styling each element. `size` is `sm` for a panel or window, `md` (default) for an article and `lg` for a long read; `render={<article />}` changes the element. Its rules have no specificity, so a class on an element inside wins. Prose table cells wrap and a wide table scrolls inside itself, and a task list shows its checkbox without a bullet. MDX documents keep using `@atom63/mdx`.

- [#588](https://github.com/atom63/atom63-design-system/pull/588) [`9be7715`](https://github.com/atom63/atom63-design-system/commit/9be77158657e3e90f59e1f8547f00fa48905e10b) Thanks [@atom63](https://github.com/atom63)! - Add Steps, where a task stands in a short, fixed sequence of steps. Pass `steps` as `{ label, state }` items, each `done`, `current` or `todo`. `variant="segments"` (the default) draws one equal bar per step, compact enough for a list row; `variant="labelled"` draws a numbered marker and a label per step, and fits five steps on a phone. It is neutral by default; `tone="accent"` uses the primary fill. It renders an ordered list with `aria-current="step"` on the current step, names its position ("Step 3 of 5") and marks done steps through the new `stepOf` and `stepDone` UIProvider labels. `doneIcon` replaces the check. SwiftUI gets `AtomSteps`.

- [#577](https://github.com/atom63/atom63-design-system/pull/577) [`862b0c2`](https://github.com/atom63/atom63-design-system/commit/862b0c26a709ecd57306db42d89e4d3e34be60d0) Thanks [@atom63](https://github.com/atom63)! - AppView gains `scroll="document"`: the page scrolls the document instead of the main region, so a phone web app gets the browser's own scroll (collapsing toolbars, scroll restoration, pull to refresh). The top bar, bottom bar, tab bar and side columns stay sticky, and AppView publishes their sizes as `--a63-app-view-top-bar-size`, `--a63-app-view-tab-bar-size` and `--a63-app-view-bottom-size`. A new `mainRef` prop reaches the main element, and `ref` now reaches the root.

- [#592](https://github.com/atom63/atom63-design-system/pull/592) [`fed7468`](https://github.com/atom63/atom63-design-system/commit/fed7468eead1b39653d52c40689f4aaf157aeb69) Thanks [@atom63](https://github.com/atom63)! - Amount becomes a cross-renderer contract: `Amount` in React and `AtomAmountText` in SwiftUI, strict parity, with conformance evidence on both sides. The badge cross-renderer required states use `primary` instead of `accent`, matching the iOS rename, and the badge intent lists `accent` as an alias of `primary` on iOS.

- [#576](https://github.com/atom63/atom63-design-system/pull/576) [`a5025d4`](https://github.com/atom63/atom63-design-system/commit/a5025d4ae622170a89ead06ba4efad07d1af9d0b) Thanks [@atom63](https://github.com/atom63)! - Media grids: picking pictures and video stills.
  
  - `MediaTile` gains `indicator="check"` (an on-media check over the picture's top-start corner, filled when pressed, icon replaceable with `checkIcon`), a `corner` slot over the top-end corner outside the button, a `muted` state for a tile set aside, and `tone` (`neutral` by default, `accent` for a selection that is one of the view's accent cues). The contract lists the new `indicators`, `tones`, `media-tile-check` and `media-tile-corner` slots and the `muted` state.
  - `VideoThumbnail` takes `poster`, `alt` and `playback` (`auto`, the default and today's behaviour; `hover`; `still`, which draws only the poster through `Image` and fetches no video). It reads the `<source type>` from the path without its query or fragment, or from `type`; `isVideoSrc` ignores the query too.
  - `Image` calls `onLoad` with the picture's natural size, `{ width, height }` (new `ImageNaturalSize` type). Callers that ignore the argument are unaffected.

- [#574](https://github.com/atom63/atom63-design-system/pull/574) [`58f59a7`](https://github.com/atom63/atom63-design-system/commit/58f59a792ff17fb154f981cee71c60af2b0b2448) Thanks [@atom63](https://github.com/atom63)! - Menus name their highlight tones `neutral` and `accent`, like every other contract. `DropdownMenuContent`, `DropdownMenuSubContent`, `ContextMenuContent`, `ContextMenuSubContent`, `SelectPopup` and `AutocompletePopup` take a typed `tone` prop (default `neutral`); a submenu opens in its parent's tone unless it sets its own. `primary` is kept as a deprecated alias of `accent` (`menuToneAliases`). The recipe now reads `[data-tone='accent']`: if you set `data-tone="primary"` on a menu popup by hand, pass `tone="accent"` instead.

- [#573](https://github.com/atom63/atom63-design-system/pull/573) [`45b5d6a`](https://github.com/atom63/atom63-design-system/commit/45b5d6afb8d8350053fb85ac1c7573b8c8a75b99) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** `Slider` and `Progress` default to `tone="neutral"` (the primary text colour) instead of the accent, as rule 5 asks: the accent is for one or two cues per view. Pass `tone="accent"` where the slider or bar is one of them.
  
  Contract names follow `check:contract-consistency`, which now also reads lists named `*Sizes` and `*Tones` and holds the resting tone to `neutral`:
  
  - `SidebarMenuButton` and `SidebarMenuRow` sizes are `sm`, `md`, `lg`; `size="default"` still works and renders `data-size="md"` (style `[data-size='md']` instead of `'default'`).
  - The Toaster contract's plain tone is `neutral` (`toasterTones`); `default` stays as a deprecated alias. Nothing renders differently: the tones map to `toast()` and its helpers, not to a prop.

- [#590](https://github.com/atom63/atom63-design-system/pull/590) [`1149f7e`](https://github.com/atom63/atom63-design-system/commit/1149f7e33b2c6b4fc9d7c8ad6f71d27faed25fe6) Thanks [@atom63](https://github.com/atom63)! - `page-title` gets a cross-renderer contract: `PageTitle` in React and `.atomPageTitle(_:display:)` in SwiftUI (a new modifier in Atom63UI over `.navigationTitle` and the large or inline title display), with `.atomPageGutter()` as the SwiftUI side of `Container`'s `--a63-page-gutter`. The page layout docs map page, container and section across the two renderers.

- [#593](https://github.com/atom63/atom63-design-system/pull/593) [`a0b50b6`](https://github.com/atom63/atom63-design-system/commit/a0b50b659d2a97d875bb46a1f7db4cc3eb55ea5f) Thanks [@atom63](https://github.com/atom63)! - `sheetContract` and `drawerContract` now bind to the `dialog-modal` accessibility pattern, so the Storybook `a11y` tests play the modal dialog keyboard map and structure checks against Sheet and Drawer from their contracts.

### Patch Changes

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

## 0.2.0-beta.19

### Minor Changes

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add MediaTile. Media Tile is a pressable picture with a caption: a preset's thumbnail, a poster in a contact sheet or a colour swatch, with a pressed state for the chosen one.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add NumberField. Number Field is a numeric input with step buttons, keyboard and wheel stepping, clamping and locale formatting.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add PropertyRow. Property Row lays out one setting in an inspector: its label, the current value, actions such as reset or keyframe, and the control.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - AppView: add `resizable`. People drag the edge of the side panel or the aside, or focus it and press the arrow keys (Shift for larger steps, Home and End for the bounds); a double click returns the default width. `panelMinWidth`, `panelMaxWidth`, `asideMinWidth` and `asideMaxWidth` set the bounds in CSS pixels, `resizeStorageKey` remembers the widths, and `onResize` reports them. The contract gains the `app-view-resize-handle` slot.

## 0.2.0-beta.18

### Minor Changes

- [#495](https://github.com/atom63/atom63-design-system/pull/495) [`66f461a`](https://github.com/atom63/atom63-design-system/commit/66f461a580dc18227a625ad4c1c9986970b6315d) Thanks [@atom63](https://github.com/atom63)! - `CardTitle` takes `size="lg"`, which sets the title in the heading face one type step up, for a card that is the page's subject, such as a sign-in card. The default `md` is unchanged. The contract lists it as `titleSizes`, and the auth-card block uses it in place of restyling the title with `className`.

- [#503](https://github.com/atom63/atom63-design-system/pull/503) [`e33421e`](https://github.com/atom63/atom63-design-system/commit/e33421e458c34df2bde6893c4be09edaf6044d1d) Thanks [@atom63](https://github.com/atom63)! - `ProgressValue` takes `tone="muted"`, which rests the value in the secondary text color, for a quiet count beside the bar. The default `neutral` is unchanged. The contract lists it as `valueTones`, and the getting-started-checklist block uses it in place of restyling the value with `className`.

- [#505](https://github.com/atom63/atom63-design-system/pull/505) [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` takes `variant="plain"`: no fill and no divider, so the column reads as part of the page it sits on, as a docs site's navigation does. In the icon rail it collapses to the same width as the default variant. The docs starter uses it in place of `className="bg-transparent"`.

### Patch Changes

- [#489](https://github.com/atom63/atom63-design-system/pull/489) [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178) Thanks [@atom63](https://github.com/atom63)! - `CardLabel` takes `tone="muted"`, which rests the label in the secondary text color for a kicker or meta line; the default `neutral` is unchanged. The card contract lists the tones (`cardLabelTones`). The site and portfolio starters use it instead of repainting the label with `text-muted-foreground`.

- [#487](https://github.com/atom63/atom63-design-system/pull/487) [`64dee3e`](https://github.com/atom63/atom63-design-system/commit/64dee3e67dc2e80430ffcbc4ae69935d7a506dcd) Thanks [@atom63](https://github.com/atom63)! - Contracts can declare `composition.requiredParts`: a part that must appear inside another, with the reason. Dialog, AlertDialog, Sheet, Drawer (title in the popup), Select (trigger and popup), Tabs (list and tabs), Accordion (trigger and content in an item) and DropdownMenu (content) declare theirs. `atom63 component` and the docs contract section list them, and the new `complete-composition` lint rule reports a composition that leaves one out.

- [#491](https://github.com/atom63/atom63-design-system/pull/491) [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970) Thanks [@atom63](https://github.com/atom63)! - `DestinationLink` takes `tone="muted"`: it rests in the secondary text color and comes to full contrast on hover, like a muted ghost Button, for footer and meta links beside muted text. The default `neutral` is unchanged. The contract lists the tones (`destinationLinkTones`). The portfolio starter's footer and resume links use it instead of raw anchors; the resume links now open in a new tab, as external destinations do.

- [#493](https://github.com/atom63/atom63-design-system/pull/493) [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b) Thanks [@atom63](https://github.com/atom63)! - Add `SidebarMenuRow`: a static row in a sidebar menu, laid out like `SidebarMenuButton` (with its `size`) but not interactive, for a signed-in user or a status line with no action. In the icon rail it collapses as the button does: only its icon or avatar shows and its text stays readable to assistive technology. The app-shell template's user row without a menu uses it instead of `in-data-[collapsible=icon]:` overrides, and now has the same height as the menu version.

- [#492](https://github.com/atom63/atom63-design-system/pull/492) [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.

## 0.2.0-beta.17

### Minor Changes

- [#449](https://github.com/atom63/atom63-design-system/pull/449) [`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855) Thanks [@atom63](https://github.com/atom63)! - AppView takes `barDividers="hidden"` to drop the hairlines that split a flush view's top bar and docked bar from the main region, for a screen whose bars sit on the page, such as onboarding. The default, `visible`, is unchanged.

- [#453](https://github.com/atom63/atom63-design-system/pull/453) [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc) Thanks [@atom63](https://github.com/atom63)! - TabBar destinations take a `badge`: a number or short string draws a count in the primary fill at the icon's top-end corner (capped at `99+`), `true` draws a dot, and `0` draws nothing. The badge is read after the label ("Board, 8"); `badgeLabel` sets the words. The tab-bar contract adds the `tab-bar-badge` slot and a cross-renderer contract that maps the bar to SwiftUI's `TabView` with `.badge(_:)`.

## 0.2.0-beta.16

### Minor Changes

- [#439](https://github.com/atom63/atom63-design-system/pull/439) [`cbb1046`](https://github.com/atom63/atom63-design-system/commit/cbb10468e9a4da216c7434782ff9948a9ab662ea) Thanks [@atom63](https://github.com/atom63)! - Add Spot, a small geometric illustration drawn from the category palette for onboarding steps, empty states and feature intros that have no artwork. It has three compositions (`orbit`, `stack`, `scatter`), a `square` or `wide` aspect, a `muted` or `none` plate, and up to three category `hues`. Children render as a centred mark on a raised tile. The shapes follow the theme and the mode and are hidden from assistive technology.

- [#442](https://github.com/atom63/atom63-design-system/pull/442) [`7f67c71`](https://github.com/atom63/atom63-design-system/commit/7f67c714b58a5ec7f763d0fff9bfb2f43cae4713) Thanks [@atom63](https://github.com/atom63)! - Avatar takes a `hue`, one of the 18 category hues, which tints its fallback with the hue's subtle fill and text: a workspace or app mark in a sidebar header, or initials told apart by colour. The default stays neutral, and an image is unaffected. The hue is web-only for now, like the square shape.
  
  The desktop Sidebar (`variant="sidebar"`) now paints its fill and inner divider on the in-flow gap as well, so the column runs the full height of a page taller than the viewport instead of stopping at the bottom of the fixed panel.

- [#435](https://github.com/atom63/atom63-design-system/pull/435) [`17fadda`](https://github.com/atom63/atom63-design-system/commit/17fadda05a0f1f470a0062ff10dfc22e42c328db) Thanks [@atom63](https://github.com/atom63)! - Item: `ItemMedia` takes a `hue` (one of the 18 category hues) that draws an `icon` media as a filled tile in that hue's subtle pair, the coloured icon of a settings row. New `ItemGroupLabel` and `ItemGroupDescription` are the caption above an inset `ItemGroup` and the note below it, in line with the row text.

- [#432](https://github.com/atom63/atom63-design-system/pull/432) [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a) Thanks [@atom63](https://github.com/atom63)! - Item takes `unread` for a row the reader has not opened yet, as in an inbox: its title takes the strong weight and its ItemMeta leads with an accent dot. ItemMeta is a new slot for a short value at the end of the title line (a time, a date or a count) in secondary text; the title truncates before it.

## 0.2.0-beta.15

### Minor Changes

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Add Stat, a key figure on a dashboard: a label, the value in the title-1 role in tabular figures, and an optional change with its comparison (`change={{ direction, text, tone }}`, `comparison`). Direction picks the arrow and tone the colour, separately, so a rising cost can read as bad news. It renders a description list and draws no surface: put it in a Card. The shadcn bridge now defines the title-1 and subhead line-height type tokens and `--a63-text-success` it reads.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Add TabBar, the bottom navigation of a phone app: four or five destinations, each an icon over a label, with the current one marked by `aria-current`. Pass it to AppView's `tabBar` slot; `renderLink` renders destinations through a router, and `tone="accent"` colours the current one in the accent.

- [#420](https://github.com/atom63/atom63-design-system/pull/420) [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f) Thanks [@atom63](https://github.com/atom63)! - `ChatMessage` has an error state: pass `error` (the reason, such as `message.error?.message` from `@atom63/agent`) and it shows under the reply in the danger text colour, with a replaceable `errorIcon`, sets `data-state="error"`, and hides the empty content of a reply that failed before any text arrived. Put the retry button in `actions`. The contract lists the `error` state and the `chat-message-error` slot.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Item takes `tone="destructive"` for a row that removes or signs out, drawing its title and icon in the danger text colour. On an AppView panel or rail and in a Sidebar, a selected Item now fills with the control hover surface, and its accent tone keeps text contrast, instead of matching the panel surface; a filled Input or SearchField there takes the same fill so it stays visible.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - TableCell takes `emphasis`: `strong` draws a row's key column (a name, a title) at the medium weight, and `muted` draws a secondary value (a date, an id) in secondary text, without type or colour utilities on the cell.

## 0.2.0-beta.14

### Minor Changes

- [#403](https://github.com/atom63/atom63-design-system/pull/403) [`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c) Thanks [@atom63](https://github.com/atom63)! - Contracts use the canonical state and slot names. Input, Textarea and SearchField name their keyboard focus state `focus-visible` (was `focus`), Field and LoadMoreTrigger name their resting state `rest` (was `default` and `idle`), and each keeps the earlier name as a deprecated alias (`inputStateAliases`, `fieldStateAliases`, `loadMoreTriggerStateAliases`, …). `LoadMoreTrigger` now sets `data-state="rest"` where it set `idle`, and still accepts `state="idle"`. SidebarNavTree's contract lists the `data-slot` values it renders as `slots` (`sidebarNavTreeSlots`), replacing the `parts` list (`sidebarNavTreeParts`). ToggleGroup's contract now lists the `sizes` and `tones` its props accept, with their defaults.

## 0.2.0-beta.13

### Minor Changes

- [#395](https://github.com/atom63/atom63-design-system/pull/395) [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504) Thanks [@atom63](https://github.com/atom63)! - Item fixes from the board review ([#390](https://github.com/ATOM63/atom63-design-system/issues/390), [#391](https://github.com/ATOM63/atom63-design-system/issues/391), [#392](https://github.com/ATOM63/atom63-design-system/issues/392), [#393](https://github.com/ATOM63/atom63-design-system/issues/393)).
  
  - Item titles and descriptions read the type roles: body for the title and subheadline for the description (15 and 13 at desktop, unchanged 17 and 15 on a phone), so a list no longer reads a step smaller than the prose around it. `xs` rows stay on the control ramp.
  - An `inset` ItemGroup draws a `--a63-border-subtle` hairline in light mode, where the panel fill sits within a hair of the page. Dark mode and `surface="muted"` are unchanged.
  - `ItemMedia` takes `aspect` (`square`, `portrait`, `landscape`; contract `mediaAspects`). A portrait image is 3:4 and one size step taller than a square (48×36 in an `md` row); landscape is 4:3.
  - `ItemTitle` takes `render`. Rendered as a link or button it becomes the row's primary action (a stretched link): the whole row is its hit area and draws the hover and focus ring, while buttons in ItemActions, ItemHeader and ItemFooter stay separate controls. Use it instead of `Item render={<a />}` when the row also has its own buttons.
  - The shadcn bridge defines `--a63-type-body-font-size` and `--a63-type-subhead-font-size`.

### Patch Changes

- [#377](https://github.com/atom63/atom63-design-system/pull/377) [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335) Thanks [@atom63](https://github.com/atom63)! - Sheet's default side is now `inline-end`: unchanged in left-to-right pages, and a sheet opens from the left in right-to-left pages. Pass `side="right"` to keep the physical right edge.
  
  SegmentedControl's track grows to the minimum touch target on a coarse pointer, because the scrolling track clips hit areas drawn outside it. In the terminal theme's dark mode the selected segment takes a phosphor-tinted plate and a brighter label than the resting segments.
  
  Toaster colours each toned toast's icon with its status colour and starts it with a visually hidden status word ("Error:", "Success:"), which the new `statusLabels` prop translates. Textarea has a RightToLeft story.

## 0.2.0-beta.12

### Minor Changes

- [#362](https://github.com/atom63/atom63-design-system/pull/362) [`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0) Thanks [@atom63](https://github.com/atom63)! - DestinationLink no longer draws an underline by default. Its default `plain` variant is for links behind cards, titles, icons and other surfaces that carry their own cue; set `variant="inline"` for an underlined text link in prose. The `card` variant added in the previous beta is renamed `plain`, since it is now the default.

## 0.2.0-beta.11

### Patch Changes

- [#360](https://github.com/atom63/atom63-design-system/pull/360) [`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18) Thanks [@atom63](https://github.com/atom63)! - Add a card variant to DestinationLink for card titles and linked cards. It removes the underline and keeps link semantics, destination indicators, and keyboard focus. Inline links retain their default underline.

## 0.2.0-beta.10

### Minor Changes

- [#351](https://github.com/atom63/atom63-design-system/pull/351) [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023) Thanks [@atom63](https://github.com/atom63)! - Form controls:
  
  - `Field` takes `invalid` and `disabled` props, and a rendered `FieldError` now sets `data-invalid` on the field, so the label tints without `data-invalid="true"`. Input and Textarea draw their danger edge when their field is `aria-invalid`.
  - `FormControl` no longer overwrites the wrapped control's `data-slot` (it adds `data-form-control`) and sets `aria-invalid` only on error; `form-control` leaves the Form contract's slots. `FormMessage` is `role="alert"` only while it shows an error, without `aria-live`.
  - `Textarea` takes `maxRows` (default 12); past it, the field scrolls instead of growing.
  - On a coarse pointer, Input and the Select trigger take a 44px tap through a hit strip, and Select options grow to the 44px row height.
  - Select options wrap instead of truncating, and the popup grows up to 20rem.
  - `SelectTrigger` opens the list on Home and End, at the first or last option; in `SelectPopup`, Tab and Alt + Up Arrow select the focused option. The four gaps leave the Select contract's `knownGaps`.
  - The CLI answers for Field, Form, Select and Textarea are written guides.

- [#357](https://github.com/atom63/atom63-design-system/pull/357) [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81) Thanks [@atom63](https://github.com/atom63)! - Form controls, round 7:
  
  - `Textarea` takes `variant` (`default`, `filled`, `plain`), the same field chrome as `Input`; the textarea contract lists the variants.
  - `SegmentedControl` scrolls the selected segment fully into view in a scrolling track, on mount and when the selection changes, and a pressed segment's content dips.
  - `FieldLabel`, `FieldLegend`, `FieldDescription`, `FieldError`, `FormDescription` and `FormMessage` wrap long words and unbroken URLs instead of widening the form.
  - Terminal light `--a63-text-tertiary` is lighter (90% of the action colour instead of 80%), so a placeholder reads clearly below the value while keeping 4.5:1.

- [#359](https://github.com/atom63/atom63-design-system/pull/359) [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038) Thanks [@atom63](https://github.com/atom63)! - Sheet takes `side="inline-start"` and `side="inline-end"`, which follow the text direction; `left` and `right` stay physical edges. The Sheet contract lists the `focus-visible` state. The Toaster's keyboard focus outline now draws on the toast and its action (it lost to Sonner's `outline: none`), and the default toast reads the overlay contract (border, gloss, texture, backdrop, shadow and radius) per theme. `DialogPanel`'s `scrollFade` now fades the panel's edge while it scrolls, in browsers with scroll-driven animations. A menu shortcut keeps its own direction, so `⌘C` stays `⌘C` in a right-to-left menu.

### Patch Changes

- [#353](https://github.com/atom63/atom63-design-system/pull/353) [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a) Thanks [@atom63](https://github.com/atom63)! - Data and feedback components get their missing states. Pagination draws a disabled Previous or Next faded, mirrors its chevrons under `dir="rtl"`, takes `children` to replace the Previous, Next and More pages text, and its contract `linkSizes` narrows to `xs`, `sm`, `md`, `icon-xs`, `icon-sm` and `icon`. Table rows take `selected`, cells and heads take `wrap`, head and cell padding follow the density scale, and an overflowing table scroller becomes a named, focusable region. Chart gains `layout` (`grouped` or `stacked`, in the contract; `stacked` is deprecated), an empty message (`labels.empty`), tap-to-read on touch, real values below zero in the tooltip and table with a console warning, index keys, a short plot name (`labels.plot`), and whole-number ticks when every value is zero. ItemGroup is a list and its Items are list items (a link or button row is wrapped in one); interactive rows floor at `--a63-row-min-size`, have a disabled look, clamp their title and description, keep long strings inside the row, and mark selection in forced colors. Interactive Cards draw a focus-visible ring and lift, gate the hover lift and media zoom to fine pointers, read type-scale font sizes, and the cursor label uses on-media tokens. FeedbackState forwards native attributes and `ref`, takes `labels.noResults`, mounts a fresh alert for an error, wraps long titles, and its contract states are its kinds (the `idle` alias is gone). EmptyErrorDetail takes `labels` and mirrors in RTL. Skeleton keeps an edge in forced colors and sweeps toward the inline end. ChatComposer adds `submitOnEnter` (off on touchscreens) and `enterKeyHint`. The user ChatMessage bubble keeps an edge in forced colors. The shadcn bridge defines `--a63-row-min-size` and `--a63-action-disabled-opacity`.

- [#352](https://github.com/atom63/atom63-design-system/pull/352) [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f) Thanks [@atom63](https://github.com/atom63)! - Menu rows (DropdownMenu, ContextMenu, Menubar, Select and Autocomplete) are at least 44px tall on touch, cap the popup at the available width and wrap long labels, and the submenu chevron mirrors in right-to-left. `DropdownMenuContent` and `DropdownMenuSubContent` honour `portalProps.container`. `PopoverAnchor` now positions the popup, `PopoverContent` takes `anchor`, `alignOffset` and `collisionPadding`, `PopoverPortal` falls back to `PortalContainerProvider`, and the popup scrolls and wraps long strings. The Dialog close button has a 44px touch target and a pressed state, and the Sheet header leaves room for its close button. Toaster stamps the `toast`, `toast-icon` and `toast-message` slots, takes its direction from the portal region, adds the safe-area insets to its offsets, draws an outline focus ring, gives its close and action buttons the touch floor, and mounts after hydration. The dropdown-menu and toaster contracts document `inset` and the tone functions.

- [#358](https://github.com/atom63/atom63-design-system/pull/358) [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2) Thanks [@atom63](https://github.com/atom63)! - Table, Pagination, Card and Chart reach readiness. The Table and Pagination scrollers pad their edges and take the padding back with a negative margin, so the 44px touch targets and focus rings of controls at the edge are no longer clipped. TableHead and TableCell take `align="end"`, which ends the column in tabular figures (the contract adds `aligns`); a selected row keeps the system selection colours in forced colors; an overflowing table without a caption or label stays focusable but no longer gets the English region name "Table". Previous and Next given `children` are named by them instead of an English `aria-label`, and their labels are visually hidden, not removed, on narrow screens. `CardMediaOverlayIconButton` is now a round overlay `Button` (it was a `span`), so it has a name, keyboard access and a touch target; `CardMediaOverlayTopEnd` is added and `CardMediaOverlayTopRight` is deprecated; interactive and overlay cards have a pressed state (`:active` or `data-pressed`). Chart removes the deprecated `stacked` boolean (use `layout="stacked"`), cuts long category labels with an ellipsis, and its contract lists the `chart-empty` slot and the `empty` state.

- [#354](https://github.com/atom63/atom63-design-system/pull/354) [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299) Thanks [@atom63](https://github.com/atom63)! - FeedbackState: `labels.titles` and `labels.descriptions` replace every built-in title and description per kind. With `state="error"` and an `Error`, the friendly description stays and `error.message` shows in a new `feedback-state-detail` line under it. The loading description no longer repeats its title. Empty: `EmptyTitle` takes a `level` prop, and long titles and descriptions wrap inside the box.

- [#350](https://github.com/atom63/atom63-design-system/pull/350) [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463) Thanks [@atom63](https://github.com/atom63)! - Sidebar's `side` is now logical: `left` is the inline start, so under `dir="rtl"` the desktop panel and its border sit on the right and the phone sheet opens from the right. The desktop panel pads its outer edge by the safe-area inset and reserves that width beside the content. Add `mobileTitle` and `mobileDescription` to `Sidebar` and `label` to `SidebarTrigger` for the built-in accessible names, and export `SidebarTriggerProps`.

## 0.2.0-beta.9

### Minor Changes

- [#336](https://github.com/atom63/atom63-design-system/pull/336) [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de) Thanks [@atom63](https://github.com/atom63)! - Add Chart on its own entry, `import { Chart } from '@atom63/ui-react/chart'`: a small SVG line, area or bar chart (grouped or stacked) of up to five series over a categorical axis. It draws gridlines and axis labels from tokens, follows the container's width, shows a tooltip on hover and on the arrow keys, has a legend, mirrors in right-to-left text, keeps series apart by dash pattern in forced colours, and carries a data table of the same numbers that is visually hidden or shown with a toggle. It uses no charting library. The contract adds `chartTypes`, `chartSizes`, `chartColors`, `chartStates` and `chartSlots`.

- [#335](https://github.com/atom63/atom63-design-system/pull/335) [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa) Thanks [@atom63](https://github.com/atom63)! - Add sortable table heads: `Table` takes a controlled `sort` and `onSortChange`, and a `TableHead` with a `sortKey` renders a sort button with a direction icon (replaceable through `sortIcon`) and carries `aria-sort` while its column is sorted. `PaginationLink`, `PaginationPrevious` and `PaginationNext` take `render` (such as a router link) and `disabled`, which drops the href and click handler, leaves the tab order and sets `aria-disabled`. Pagination's default name is now "Pagination". Autocomplete's clear button sits beside the trigger instead of on top of it. `FeedbackState` renders its title as a real `h1`–`h6`. `FormControl` lists the description id in `aria-describedby` only while a `FormDescription` renders. The table contract adds the `table-sort-button` slot and the `sort-ascending` and `sort-descending` states; the pagination contract adds the `disabled` state.

## 0.2.0-beta.8

### Minor Changes

- [#322](https://github.com/atom63/atom63-design-system/pull/322) [`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987) Thanks [@atom63](https://github.com/atom63)! - Add ArtPlate, a full-bleed picture that owns its crop and keeps a safe area for headline and product UI: art-directed phone source, focal point per breakpoint, `size` (viewport, band, card), `safeArea`, `tone`, `veil`, eager loading with `priority`, and a CSS scroll-driven `parallax` that is off under reduced motion. `Image` from `@atom63/ui-react/media` takes `srcSet`, `sizes` and art-directed `sources`, which render a native `<picture>` with native lazy loading, and `aspectRatio="fill"` for a box sized by its parent.

- [#325](https://github.com/atom63/atom63-design-system/pull/325) [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994) Thanks [@atom63](https://github.com/atom63)! - Add LayeredScene: a plate (`LayeredScenePlate`, an ArtPlate), the copy (`LayeredSceneContent`) and live product UI (`LayeredSceneStage`) in a two-row grid, with an optional inert foreground cut-out of the plate in front (`LayeredSceneForeground`, aria-hidden, no pointer events, hidden on phones unless `showOnPhone`). `placement` (center-bottom, end-bottom, start-bottom) and `width` (wide, half) place the stage. Layers use the in-context z band.

### Patch Changes

- [#314](https://github.com/atom63/atom63-design-system/pull/314) [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd) Thanks [@atom63](https://github.com/atom63)! - SegmentedControl is a radio group instead of a tab list: the root has `role="radiogroup"` and takes `aria-label` or `aria-labelledby`, each segment is a `radio`, Tab enters at the selected segment and the arrow keys move and select. The selected segment carries `data-checked` (it was `data-active`), and the indicator is placed by `--segment-indicator-*` (it was Base UI's `--active-tab-*`). `SegmentedControlProps` now extends Base UI's RadioGroup props instead of the Tabs root props. The look is unchanged. Use Tabs when the choices switch content panels.
  
  Rating draws on stars filled in `--a63-status-warning` and off stars as outlines in `--a63-border-input`, so the two differ by shape as well as colour and both reach 3:1 against the page and the panel in every theme and mode.

- [#310](https://github.com/atom63/atom63-design-system/pull/310) [`4b4c105`](https://github.com/atom63/atom63-design-system/commit/4b4c105e0b96f8040da19b067e6222142845be7d) Thanks [@atom63](https://github.com/atom63)! - Button's contract slots are now the `data-slot` values the React Button renders: `button`, `button-label`, `button-spinner` and `button-indicator` (they were `root`, `label`, `icon`, `spinner` and `indicator`; no `icon` slot is rendered). Search Field's input slot is `input` (it was `search-field-input`). `buttonSlots`, `searchFieldSlots` and their `ButtonSlot` and `SearchFieldSlot` types change with them, and `atom63 component button` lists the new names. Rendered `data-slot` values are unchanged.

## 0.2.0-beta.7

### Minor Changes

- [#307](https://github.com/atom63/atom63-design-system/pull/307) [`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32) Thanks [@atom63](https://github.com/atom63)! - Contracts now use one name per concept. The middle size is `md` on Alert Dialog, Autocomplete, Avatar, Button Group, Dialog, Item, Table and Tabs (it was `default`), so `size="md"` type-checks on every sized component. Alert Dialog's danger variant is `error` (it was `destructive`), as on Alert and the toast. State lists use `rest`, `focus-visible`, `hover` and `current` (Badge `resting`, Breadcrumb, Item, Toggle and Toggle Group `focus`, Feedback State, Resizable, Scroll Area and Scrollable List `idle`, Form and Frame `default`, Input OTP, Navigation Menu and Sidebar Nav Tree `active`, Scroll Area `hovering`, and Accordion and Button `focusVisible`).
  
  Props keep working: each component still accepts the old size or variant and draws it as the new one (`size="default"` renders `data-size="md"`, `variant="destructive"` renders `data-variant="error"`). The state lists are not props, but their union types (such as `ButtonState`) drop the old names. A recipe override that targets `[data-size='default']` or the Alert Dialog popup's `[data-variant='destructive']` must move to the new value. `@atom63/ui-foundation` exports each old name in a `<component><List>Aliases` map and a `@deprecated` `<Type>Alias` type (for example `tabsSizeAliases` and `TabsSizeAlias`); the React props accept `TabsSize | TabsSizeAlias`. The aliases go in the next breaking release. Button's and Badge's `intent.stateAliases` entries moved to these maps.
  
  Every cross-renderer component with web axes now has an `intent` block that maps each axis to its SwiftUI enum, or says that iOS has no such axis. The CLI and the docs list the deprecated aliases with the contract.
  
  `reactRendererConformance` is now read from the cross-renderer contracts instead of a copied table, which takes about 2.7 kB gzip off `@atom63/ui-react`. Its type is `readonly ReactRendererConformanceEvidence[]`, and `ReactVerifiedContractId` is `CrossRendererContractId`. The values are unchanged.

### Patch Changes

- [#313](https://github.com/atom63/atom63-design-system/pull/313) [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e) Thanks [@atom63](https://github.com/atom63)! - The root entries of `@atom63/ui-react` and `@atom63/ui-foundation` now tree-shake. Each module the root re-exports is built as its own file, and the root is a list of re-exports over them, so a bundler drops the components an app does not import. One import from `@atom63/ui-react` now costs a consumer bundle 8.6 kB gzip for `Kbd` (was 35.6 kB), 11.1 kB for `Button` (was 37.8 kB), 10.6 kB for `Separator` (was 107.2 kB) and 22.2 kB for `Dialog` (was 107.1 kB). `toast` is re-exported through the toaster module, so sonner is loaded only by apps that use the toaster or `toast`. The public exports and types are unchanged.

## 0.2.0-beta.6

### Minor Changes

- [#298](https://github.com/atom63/atom63-design-system/pull/298) [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582) Thanks [@atom63](https://github.com/atom63)! - Add the Progressive Blur contract (`progressiveBlurContract`, `progressiveBlurPositions`, `ProgressiveBlurPosition`), marked preview; `ProgressiveBlur` takes its defaults and position type from it. Map the iOS axes of Alert, Avatar, Button shape, Card, Carousel dots, Input, Item group surface, Message, Progress, Toaster and Toggle Group onto the contract intent; the contract check fails when a mapped Swift enum drifts. The catalog and the agent index now fail on a component without a contract maturity instead of calling it stable.

### Patch Changes

- [#295](https://github.com/atom63/atom63-design-system/pull/295) [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754) Thanks [@atom63](https://github.com/atom63)! - `SelectTrigger` and `AutocompleteInput` take an `invalid` prop and draw the same danger edge as `Input` when it or `aria-invalid` is set; the Autocomplete input gains a hover border. The Select contract lists an `invalid` state and the Autocomplete contract lists `hover` and `invalid`. The default `Toaster` now reads `--a63-surface-overlay`, `--a63-border-subtle`, `--a63-text-primary` and `--radius-lg` instead of the shadcn compat variables, so its toast has a fill with only `@atom63/ui-react/styles.css` installed.
  
  `SelectSeparator` and `AutocompleteSeparator` render with `role="none"`, so a separator between groups inside the open listbox no longer fails axe `aria-required-children`.

## 0.2.0-beta.5

### Minor Changes

- [#235](https://github.com/atom63/atom63-design-system/pull/235) [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9) Thanks [@atom63](https://github.com/atom63)! - Add Amount, the web counterpart of iOS `AtomAmountText`: a money amount in the display text role (`size="md"`, 40px) or display-large (`size="lg"`, 56px), formatted for the locale with `Intl.NumberFormat`, with the fraction at half size and raised, tabular figures, and one accessible label.

- [#258](https://github.com/atom63/atom63-design-system/pull/258) [`88bf796`](https://github.com/atom63/atom63-design-system/commit/88bf79612ed208ee8b1161334c17c2a1c0b95cb2) Thanks [@atom63](https://github.com/atom63)! - Add AppView to `@atom63/ui-react/layout`: the full-window frame of a product view, for a window or a phone screen. Only the main region scrolls, each safe-area inset has one owner, `chrome="flush"` runs a window's columns to its edges, and `overlay` floats content over the main region. Its contract (layouts, chromes, slots) ships from `@atom63/ui-foundation`.

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Add ChatComposer. ChatComposer is the message field of an assistant chat: a growing textarea with an attach slot and a send button that turns into stop while a reply streams.

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Add ChatMessage and ChatMessageList (a log region for the transcript). ChatMessage shows one turn of a conversation: the user's message in a tinted bubble on the trailing side, the assistant's as plain text or a bubble. The `from` prop takes the conversation role.

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Add ChatSteps and ChatStep. ChatSteps lists the tool calls and thinking steps behind an assistant reply in a collapsible group, each with a status icon.

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Add ChatTypingIndicator. ChatTypingIndicator shows three pulsing dots while an assistant is preparing its reply, and announces it politely.

- [#273](https://github.com/atom63/atom63-design-system/pull/273) [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d) Thanks [@atom63](https://github.com/atom63)! - Add Message, MessageList and MessageEvent for person-to-person threads, separate from ChatMessage (an AI assistant's turn): a directional bubble (`direction` incoming or outgoing), joined runs of consecutive messages (`position` single, first, middle, last) with the tail on the last, a meta row with the time and a named delivery status (`status` sending, sent, delivered, read, failed), and media above the text. MessageEvent is a centred row for calls, dates and joins. Avatar `ring` also takes `unseen` (the same as `true`) and `seen`, and the unseen ring reads `--a63-avatar-ring-fill`, so a product can draw a story ring as a gradient of the category palette.

- [#212](https://github.com/atom63/atom63-design-system/pull/212) [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2) Thanks [@atom63](https://github.com/atom63)! - Add Rating: a score out of `max` stars (5 by default). Without `onValueChange` it is read-only, one image named "4.5 out of 5" with half stars; with `onValueChange` it is a radio group with one radio per star. `icon` replaces the star.

- [#236](https://github.com/atom63/atom63-design-system/pull/236) [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65) Thanks [@atom63](https://github.com/atom63)! - Amount takes `fraction="raised" | "baseline"` (default `raised`): `baseline` keeps the half-size fraction on the baseline of the integer digits. The amount contract lists the values as `amountFractions`, and `@atom63/styles/tailwind` adds the `amount-fraction-baseline` utility. On iOS, `AtomAmountText` takes `fraction: .raised | .baseline` (`AtomAmountFraction`).

- [#271](https://github.com/atom63/atom63-design-system/pull/271) [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc) Thanks [@atom63](https://github.com/atom63)! - AppView takes a `rail` before the side panel, an `aside` after the main region (from `lg` up), and `topBarSpan="main"` to start the top bar after the rail and panel. The app-view contract adds the `topBarSpans` axis and the `app-view-rail`, `app-view-content` and `app-view-aside` slots.

- [#211](https://github.com/atom63/atom63-design-system/pull/211) [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493) Thanks [@atom63](https://github.com/atom63)! - Button takes `indicator` (`true` for an unread dot, or a count, shown as 99+ above 99) pinned to its top-end corner, with `indicatorLabel` for the text added to the accessible name. Avatar takes `shape` (`circle`, the default, or `square`) and `ring`, an accent ring set off by the page surface.

- [#208](https://github.com/atom63/atom63-design-system/pull/208) [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1) Thanks [@atom63](https://github.com/atom63)! - Button takes `shape` (`default` or `round`). `round` gives a full radius: a circle for icon sizes and a pill for labelled sizes. Web-only for now.

- [#212](https://github.com/atom63/atom63-design-system/pull/212) [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2) Thanks [@atom63](https://github.com/atom63)! - Add CarouselDots, one button per snap point with the current one marked `aria-current`. ItemGroup takes `variant` (`default` or `inset`): inset draws the group as a rounded card with hairline dividers, the grouped settings list.

- [#234](https://github.com/atom63/atom63-design-system/pull/234) [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9) Thanks [@atom63](https://github.com/atom63)! - CarouselDots takes `shape` (`dot` or `pill`) and `tone` (`neutral`, `accent` or `on-media`) from the new `dotShapes` and `dotTones` axes of the carousel contract. The default is now round dots that mark the current page by colour and sit 24px apart; pass `shape="pill"` for the previous look, where the current dot stretches into a pill. `tone="accent"` draws the current dot in the primary action colour, and `tone="on-media"` draws white dots from the `--a63-on-media-*` tokens for carousels of photos or video.

- [#233](https://github.com/atom63/atom63-design-system/pull/233) [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5) Thanks [@atom63](https://github.com/atom63)! - Add a `layout` axis to ChatComposer (`chatComposerLayouts`, `ChatComposerLayout`). The new default, `inline`, is one pill row: the attach slot, the field, then the actions and the send button. It grows into a block, with the controls in a row under the text, once the text wraps or has a line break. `layout="stacked"` keeps the previous two-row composer. The send and stop buttons are now neutral solid circles (`variant="default"`) instead of primary. A new `onVoice` prop (with `voiceIcon` and `voiceLabel`) shows a voice button in place of the send button while the field is empty.

- [#203](https://github.com/atom63/atom63-design-system/pull/203) [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89) Thanks [@atom63](https://github.com/atom63)! - Badge takes `dot` (`true` or a palette hue) for a leading category dot. ToggleGroup takes `variant` (`segmented`, the default, or `pills`) to draw its items as separate capsules for filter rows. Button gains a `dashed` variant, a pill-shaped outline with a dashed border, for add and filter affordances.

- [#187](https://github.com/atom63/atom63-design-system/pull/187) [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e) Thanks [@atom63](https://github.com/atom63)! - Components now accept the `variant` values their contracts list. `ResizableHandle` takes `variant="line" | "grip"` (`withHandle` is deprecated), `TextTicker` takes `variant="truncate" | "marquee"` (`animationType` is deprecated) and `AnimatedCheck` takes `variant="animated" | "static"` (`animate` is deprecated); each sets `data-variant`. The Table contract drops its `plain`/`framed` variants, because the framed look comes from sitting inside a `Frame`, so `tableVariants` and `TableVariant` are no longer exported from `@atom63/ui-foundation`. A test now fails when a contract lists `variants` that its React component does not accept.

- [#207](https://github.com/atom63/atom63-design-system/pull/207) [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5) Thanks [@atom63](https://github.com/atom63)! - Radio and Checkbox take `indicator` (`visible`, the default, or `hidden`): a hidden control stays focusable and announced but draws nothing, and its choice card shows a border and the focus ring. In a `size="sm"` Table, checkboxes and radios no longer add the layout margin that set the row height; their hit area is unchanged. SearchField takes `endAddon` for a control after the field. Avatar gains an `xs` size (20px).

- [#226](https://github.com/atom63/atom63-design-system/pull/226) [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3) Thanks [@atom63](https://github.com/atom63)! - Item and Carousel gain cross-renderer contracts: `ItemGroup variant="inset"` renders as `AtomListSection` in SwiftUI, and `CarouselDots` as `AtomPageDots` under a paged `TabView`. `reactRendererConformance` carries their React evidence. The Avatar contract notes the SwiftUI `AtomAvatar(badge:)` status dot and count.

- [#227](https://github.com/atom63/atom63-design-system/pull/227) [`daf7330`](https://github.com/atom63/atom63-design-system/commit/daf7330537bfc8a4f6a250282fb870ddf103546d) Thanks [@atom63](https://github.com/atom63)! - Cross-renderer contracts take an optional `swiftUIRendererByVariant`, the SwiftUI renderer for each variant. The Tabs contract maps `default` to `Picker(.segmented)` and `underline` and `attached` to the new Atom63UI `AtomTabRow`, a scrolling row of underline text tabs with an optional SF Symbol over each label.

- [#243](https://github.com/atom63/atom63-design-system/pull/243) [`d625ba1`](https://github.com/atom63/atom63-design-system/commit/d625ba141d74004dda3fe1f5d0659a8c616c0838) Thanks [@atom63](https://github.com/atom63)! - Extend the cross-renderer contracts for the new web treatments and add their SwiftUI counterparts. AtomTextField, AtomTextEditor and AtomFormField accept a filled variant; AtomCard accepts default, filled and elevated variants; AtomButton supports raised emphasis and muted ghost labels; AtomGhostToggleGroup renders quiet filter choices with native Button semantics; native Slider can take `atomSliderTone(_:)`; and AtomProgressView accepts the same accent or neutral track tone.

- [#242](https://github.com/atom63/atom63-design-system/pull/242) [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b) Thanks [@atom63](https://github.com/atom63)! - A nested mode scope now recolours what is inside it. The Sidebar declares its `--sidebar-*` aliases again on every `[data-a63-mode]` scope inside its wrapper, so `<UIProvider mode="dark"><Sidebar>` draws a dark sidebar, with dark-mode text and active items, on a light app; before, the aliases kept the wrapper's light values. `Atom63Theme` sets `color: var(--a63-text-primary)`, so inherited text follows a nested scope too. Toaster takes `variant` (`default` or `inverse`): `inverse` draws a compact pill in `--a63-action-neutral` with the status icon after the message, for a short status such as "Scheduling message…" with `toast.loading`. ToggleGroup takes `variant="ghost"`: plain text items with a small gap, only the selected one on `--a63-selected-background` (the accent wash with `tone="accent"`), for quiet toolbar filters. SwiftUI `AtomToast` takes `variant: .inverse`, the same pill in `actionNeutral` with the symbol after the message.

- [#230](https://github.com/atom63/atom63-design-system/pull/230) [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d) Thanks [@atom63](https://github.com/atom63)! - Selection is neutral by default. `--a63-selected-background` is now the muted surface and `--a63-selected-foreground` the primary text color; the previous primary wash and accent text move to the new `--a63-selected-accent-background` and `--a63-selected-accent-foreground` (Tailwind `selected-accent` and `selected-accent-foreground`). Item, Table (on the container, for selected rows), SidebarMenuButton, SidebarMenuSubButton and the SidebarNavTree items take `tone` (`neutral` by default, or `accent`). SidebarNavTree's active row is now a neutral plate with primary text; `tone="accent"` keeps the accent text. Slider and Progress take `tone` (`accent` by default, or `neutral` for a primary-text fill on the muted track). Progress exports `ProgressProps`.

- [#237](https://github.com/atom63/atom63-design-system/pull/237) [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives Switch the iOS 26 shape: a 1.375rem pill knob 1.6 times as wide as it is tall, on a track of about 63 by 28px. A new `--a63-switch-thumb-aspect` token (1 by default, a round knob) sets the knob's width over its height, and the Switch track is the knob plus one knob height of travel. `ItemGroup` gains `surface` (`card` | `muted`, default `card`, `data-surface`): `surface="muted"` fills an inset group with `--a63-surface-muted`, the grey card for a white page. SwiftUI `AtomListSection(surface: .muted)` mirrors it.

- [#240](https://github.com/atom63/atom63-design-system/pull/240) [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7) Thanks [@atom63](https://github.com/atom63)! - Button gains `tone="muted"` for ghost buttons: the glyph and label rest in the secondary text colour and go to full contrast on hover, keyboard focus, press and while a menu is open. The contract lists the tones `neutral` (default) and `muted`. Icon-only Button sizes and the Dialog close button draw their glyph from the new `--a63-control-icon-only-size-*` tokens, 24/14, 28/16, 32/18, 36/20 and 40/22, so web icon buttons get larger glyphs; labelled buttons and the iOS and phone scopes are unchanged.

- [#228](https://github.com/atom63/atom63-design-system/pull/228) [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb) Thanks [@atom63](https://github.com/atom63)! - Adds `--a63-surface-raised-shadow`, a soft lift for borderless raised surfaces; aqua, retro and terminal point it at their own surface shadow. Card takes `variant="filled"` (muted fill, no border) and `variant="elevated"` (panel fill, soft shadow, no border). Button takes `variant="raised"` (panel fill, primary text, soft shadow, no border); with `shape="round"` it is the floating button over a map or a light photo. Web-only for now. ToggleGroup pills are now drawn by their muted fill alone, without a border. The Button contract and docs say when to use `default` (neutral solid) and `primary` (the main action in the brand colour).

- [#202](https://github.com/atom63/atom63-design-system/pull/202) [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308) Thanks [@atom63](https://github.com/atom63)! - Table takes `size` (`default`, `sm`) and `variant` (`default`, `plain`), and `TableHead` and `TableCell` take `sticky` (`start`, `end`). `sm` reads its row padding from the density contract. Item styles a row with `aria-current` or `data-selected` as current or selected. Toggle gains a `subtle` tone that shows a pressed state in the accent color with no fill.

- [#229](https://github.com/atom63/atom63-design-system/pull/229) [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-text-tertiary`, a third text grey for placeholders, meta and timestamps that keeps WCAG AA 4.5:1 on the page, panel, field fill and muted fill in every theme and mode; every field placeholder now uses it. Add `variant="filled"` (a muted fill, no resting border) and `variant="plain"` (no border or fill, a separator below) to `Input`, `InputGroup` and `SearchField`, with `inputVariants` and `InputVariant` in the input contract.

### Patch Changes

- [#232](https://github.com/atom63/atom63-design-system/pull/232) [`8eb269e`](https://github.com/atom63/atom63-design-system/commit/8eb269e4da94737df3f9f981e8d8322e4d0105ff) Thanks [@atom63](https://github.com/atom63)! - The Button contract says to keep the accent where a product's main action or links are brand-coloured.

- [#270](https://github.com/atom63/atom63-design-system/pull/270) [`0f850f7`](https://github.com/atom63/atom63-design-system/commit/0f850f72ab621b62fd9d7bff2dce77ccfe9de37c) Thanks [@atom63](https://github.com/atom63)! - The app-view contract now says when iOS uses the native navigation bar and when it uses `AtomAppBar` for the top-bar slot.

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Size an icon inside AvatarFallback to the control icon size for the avatar's size step, so an icon fallback sits inside the filled circle.

- [#215](https://github.com/atom63/atom63-design-system/pull/215) [`eb96ebf`](https://github.com/atom63/atom63-design-system/commit/eb96ebf97f0a13dc545a41fe2ee2d296e7627f0b) Thanks [@atom63](https://github.com/atom63)! - The Button contract's round shape is no longer web-only: the SwiftUI renderer now takes it as a capsule.

- [#238](https://github.com/atom63/atom63-design-system/pull/238) [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives grouped lists the iOS 26 Settings proportions. Two new tokens are declared only in the phone scope: `--a63-inset-row-min-size` (52px) and `--a63-inset-group-radius` (`--radius-2xl`, 18px at defaults). `ItemGroup variant="inset"` reads them with fallbacks: its default and `sm` rows, static or interactive, are at least 52px tall on a phone, and the card takes the 18px corner; outside a phone the rows keep their control-height floor and the card keeps `--radius-lg`. SwiftUI `AtomListSection` rows are at least 52pt tall, scaled with Dynamic Type, on an 18pt continuous corner, and `AtomToggle` and `AtomSelectionRow` drop their own 44pt floor inside a section so every row is the same height.

- [#204](https://github.com/atom63/atom63-design-system/pull/204) [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160) Thanks [@atom63](https://github.com/atom63)! - SidebarNavGroup takes `collapsible` (with `defaultOpen`, or `open` and `onOpenChange`) so its label folds the group, and SidebarNavCollapsibleItem takes an `icon` for trigger-only sections. CommandInput takes `endAddon` for a shortcut hint or clear button, and `icon` to replace the built-in search icon.

- [#224](https://github.com/atom63/atom63-design-system/pull/224) [`475d77e`](https://github.com/atom63/atom63-design-system/commit/475d77e97879e49dda3f5082a357e453cdf9c869) Thanks [@atom63](https://github.com/atom63)! - The tabs contract's SwiftUI adaptations now say how a `TabView` tab keeps its last row above the floating iOS 26 tab bar: each tab's root is its `ScrollView` or `List`, with no bottom padding, overlay or bottom `ignoresSafeArea`, and extra bottom chrome in `safeAreaInset(edge: .bottom)`.

## 0.1.1-beta.4

### Patch Changes

- [#103](https://github.com/atom63/atom63-design-system/pull/103) [`51070ad`](https://github.com/atom63/atom63-design-system/commit/51070ad6fdff5cd0666ff960b652dbee3c04a411) Thanks [@atom63](https://github.com/atom63)! - Add `ios` sections to the accordion and modal dialog pattern contracts. The accordion checks its disabled header and that activation reveals and hides the content, since iOS does not report expanded state to XCUITest; the dialog checks that the sheet opens named by its title and closes back to the view that opened it.

- [#101](https://github.com/atom63/atom63-design-system/pull/101) [`31fbb11`](https://github.com/atom63/atom63-design-system/commit/31fbb1165725b5b02abb2fefdd425882fdd6feaf) Thanks [@atom63](https://github.com/atom63)! - Add an optional `ios` section to the APG pattern contracts, with the `A11yIos*` types: the XCUITest element type of each part, facts that hold when the pattern's catalog showcase opens, and tap interactions with their results. The switch, select-only combobox, menu button and alert dialog contracts now carry one.

- [#102](https://github.com/atom63/atom63-design-system/pull/102) [`3d8dde4`](https://github.com/atom63/atom63-design-system/commit/3d8dde4f4ff22f529e4df60869df05bef74b8287) Thanks [@atom63](https://github.com/atom63)! - Add `ios` sections to the radio and tabs pattern contracts. The tabs cross-renderer contract now names a segmented `Picker` with the selected content as its SwiftUI renderer for in-page sections, keeping `TabView` for app-level sections, and the radio contract says its inline `Picker` sits inside a `Form` or `List`.

## 0.1.1-beta.3

### Patch Changes

- [#81](https://github.com/atom63/atom63-design-system/pull/81) [`657033f`](https://github.com/atom63/atom63-design-system/commit/657033fbb6460378e319e860a4391cf1053aca04) Thanks [@atom63](https://github.com/atom63)! - `@atom63/ui-foundation` adds the WAI-ARIA APG select-only combobox, switch, checkbox, accordion
  and radio group patterns as accessibility pattern contracts (`comboboxSelectOnlyPattern`,
  `switchPattern`, `checkboxPattern`, `accordionPattern`, `radioPattern`). The Select, Switch,
  Checkbox, Accordion and Radio contracts gain an `accessibility` field that names the pattern, its
  option values and known gaps. `A11yPosition` accepts `checked`, and `A11yRole` and
  `A11yPatternId` list the new roles and patterns.

- [#76](https://github.com/atom63/atom63-design-system/pull/76) [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba) Thanks [@atom63](https://github.com/atom63)! - `@atom63/ui-foundation` exports accessibility pattern contracts: the WAI-ARIA APG dialog (modal),
  alert dialog, menu button and tabs patterns as data (`dialogModalPattern`, `alertDialogPattern`,
  `menuButtonPattern`, `tabsPattern`, `a11yPatterns`, `getA11yPattern`) with their types. The Dialog,
  AlertDialog, DropdownMenu and Tabs contracts gain an `accessibility` field that names the pattern
  the component implements, its option values and any known gaps.
  
  `AlertDialogPopup` in `@atom63/ui-react` sets `aria-modal="true"`, as the APG alert dialog pattern
  requires.

- [#83](https://github.com/atom63/atom63-design-system/pull/83) [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3) Thanks [@atom63](https://github.com/atom63)! - The Dialog and Accordion contracts drop the known gaps that `@atom63/ui-react` now closes:
  `dialog-is-modal` and `header-controls-panel`. The Select gap `combobox-active-descendant` now
  cites the APG Combobox pattern, and the Select keyboard gaps name the Base UI version and the
  upstream issue drafts.

## 0.1.1-beta.2

### Patch Changes

- [#2](https://github.com/atom63/atom63-design-system/pull/2) [`12509a2`](https://github.com/atom63/atom63-design-system/commit/12509a2ee3946a15b466d1c84180bd5c92189092) Thanks [@atom63](https://github.com/atom63)! - Include the MIT `LICENSE` file in the published package. The packages were already MIT-licensed
  through `package.json`; the tarball now carries the license text as well.

## 0.1.1-beta.1

### Patch Changes

- [`1477507`](https://github.com/atom63/atom63-design-system/commit/14775071c249baffb5d3781dcc1b4bca18b99d09) Thanks [@atom63](https://github.com/atom63)! - Fix `vite dev` consumers failing to resolve the packages. The `development` and `typescript` export conditions pointed at `src/*.ts` files that are not published; they are replaced by the repo-private `@atom63/source` condition, so consumers always resolve `dist`.

## 0.1.1-beta.0

### Patch Changes

- [`0b6b2ac`](https://github.com/atom63/atom63-design-system/commit/0b6b2ac97f618e6c42d2e9aef7f400b7e2aa85c8) Thanks [@atom63](https://github.com/atom63)! - Prepare the first-wave Atom63 design-system packages for a coordinated public
  beta. Expose the CSS foundation and renderer contracts, publish the React
  runtime with `lucide-react` defaults instead of a hard `@atom63/icons`
  dependency, and document the tiered support policy for the broad React root.

  This Changeset is release-preparation metadata only. Exact prerelease versions
  must be reviewed in a final Changesets dry-run before versioning, and the first
  publication must use the npm `beta` dist-tag.

## 0.1.0

### Minor Changes

- [#315](https://github.com/atom63/atom63-vite/pull/315) [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0) Thanks [@atom63](https://github.com/atom63)! - Add the native Atom63UI Swift Package, generated shared tokens, SwiftUI controls,
  form and validation patterns, action/feedback/content composition building
  blocks, resource/synchronization/pagination intents, and a runnable iOS reference
  consumer with paged URLSession loading, SwiftData cursor/cache coverage, and a
  searchable native component catalog with state matrices, generated cross-renderer
  contract metadata, motion environment controls, and an aligned Skeleton shimmer
  recipe. Add a repository-root SwiftPM distribution manifest, full 27-contract
  renderer evidence, a frozen public API manifest, an isolated consumer feature
  build, and dedicated macOS package/iOS app CI.

- [#315](https://github.com/atom63/atom63-vite/pull/315) [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0) Thanks [@atom63](https://github.com/atom63)! - Add the shared SearchField contract and React component with native search
  semantics, controlled and uncontrolled queries, clear behavior, form submission,
  disabled handling, Storybook coverage, and cross-renderer SwiftUI evidence.
  Complete renderer evidence for every canonical contract and expose EmptyTitle
  with native heading semantics.

### Patch Changes

- [#277](https://github.com/atom63/atom63-vite/pull/277) [`28dc06b`](https://github.com/atom63/atom63-vite/commit/28dc06ba57916dd8a3f18d7a44bc0c638445549c) Thanks [@atom63](https://github.com/atom63)! - Resolve UI foundation contracts from source in development so concurrent workspace builds cannot interrupt tests.

- [#308](https://github.com/atom63/atom63-vite/pull/308) [`b0f4a28`](https://github.com/atom63/atom63-vite/commit/b0f4a285854a92799673d0518799e49998d36fa0) Thanks [@atom63](https://github.com/atom63)! - Align Select and other control geometry with the shared environment axes, and key Resume pan/pinch behavior to pointer modality instead of viewport width.
