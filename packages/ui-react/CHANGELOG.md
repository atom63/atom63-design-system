# @atom63/ui-react

## 0.2.0-beta.85

### Minor Changes

- [#1168](https://github.com/atom63/atom63-design-system/pull/1168) [`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89) Thanks [@atom63](https://github.com/atom63)! - `Badge variant="overlay"`: a badge over a photo or video, such as a duration on a cover. It is dark with white text in light and dark mode, where the default badge turns light on a dark page. `glass` follows the mode, and its description no longer offers it for pictures.

### Patch Changes

- [#1172](https://github.com/atom63/atom63-design-system/pull/1172) [`3412d51`](https://github.com/atom63/atom63-design-system/commit/3412d511399a74cc5b63bc44c990081e0d3e64c0) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox`: after paging to another picture, closing puts the keyboard focus on the thumbnail the photo closed into, not on the one it opened from. The agent index has the new Lightbox docs page.

- [#1169](https://github.com/atom63/atom63-design-system/pull/1169) [`2e49aa7`](https://github.com/atom63/atom63-design-system/commit/2e49aa7ce7ac71877f85099070d10fa440cc2f09) Thanks [@atom63](https://github.com/atom63)! - Shared code for the icons of Autocomplete, Combobox, ContextMenu and DropdownMenu, and for the HSL conversion behind image colours. Nothing looks or behaves differently.

- [#1167](https://github.com/atom63/atom63-design-system/pull/1167) [`d742a49`](https://github.com/atom63/atom63-design-system/commit/d742a49892ccdb5ee100c27c0f88fedcb669359b) Thanks [@atom63](https://github.com/atom63)! - Six fixes:
  
  - `InformProvider` no longer breaks the page in a browser that blocks site data. Messages show as if none had been dismissed.
  - `Chart` no longer crashes, or shows an empty tooltip, when its data shrinks while a category is being read.
  - `DatePicker` in range mode starts a new range on the first press after opening, and reports it as `{ from, to: undefined }` until the second. An empty range submits an empty value instead of `/`.
  - `FileDropzone` with a `name` puts dropped files in its file input, so the form submits them.
  - `ScrollableList` with `draggable` lets the buttons and links inside be clicked.
  - `Carousel` leaves the arrow keys to a field, slider or other control inside a slide that uses them. An `onKeyDown` handler can call `preventDefault()` to keep a key from changing the slide.
- Updated dependencies [[`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89)]:
  - @atom63/styles@0.1.0-beta.66
  - @atom63/ui-foundation@0.2.0-beta.60

## 0.2.0-beta.84

### Minor Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **`MediaTile variant="plain"`** is the picture with its caption under it, with no fill and no padding, for a page of pictures. The hover shade and the pressed edge sit on the picture. A tile with its caption hidden keeps the height of its picture beside a taller tile.
  - **`Toaster variant="inverse"`** draws its action and cancel as words in the pill's own text, with no fill at rest, after the message and its status icon. Its description, cancel and close button take the pill's colours in place of Sonner's, so the description is readable and the × stays in view under the pointer.
  - **Hover plate.** On a touchscreen the plate shows while the finger is down and no longer stays on the row that was tapped last. The hover of `Button`, `ConnectedPanel`, `MediaTile` and the rows of `Sidebar` and `SidebarNavTree` needs a pointer that hovers too. `hover-plate` on an app's own row takes the fill of an accordion row (`--a63-surface-control-hover`), which is stronger than before. A `SidebarNavTree` row with a toggle keeps its plate for keyboard focus only, not after a click.

### Patch Changes

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - Calendar: today's dot on a selected day takes the colour of the day's number. It took the page colour, which was nearly invisible on the fill in dark mode.

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **No hover colour stays after a tap.** On a touchscreen a tap leaves `:hover` on what it touched, so a tapped control kept its hover colour until the next tap. The hover of every component now needs a pointer that can hover, as `Button` and the hover plate already did: `ButtonGroup`, `Calendar`, `Carousel`, `ChatSources`, `ChatSteps`, `ConnectedPanel`, `DestinationLink`, `Input`, `MediaLightbox`, `ScrollArea`, `Sidebar`, `SidebarNavTree`, `Switch`, `TabBar`, `Table`, `Textarea`, `Toast`, `Toggle`, `ToggleGroup`, MDX prose links and tables, and the Windows caption and taskbar buttons. `TextTicker` and `Marquee` still answer a tap, which is how a finger runs or pauses them. `Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle` and `ToggleGroup` show that colour while the finger is down. With a mouse nothing changes.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - On a page without Tailwind's reset, icons no longer sit low: the signs of a window's buttons (5px on Windows), the mark of a checked menu row and the arrow in `Combobox` and `Autocomplete`.

- [#1166](https://github.com/atom63/atom63-design-system/pull/1166) [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28) Thanks [@atom63](https://github.com/atom63)! - `Toaster variant="inverse"`: the action is a faint capsule inside the pill, 4px from its end, top and bottom, and the cancel the same
  shape with no fill. The letters, the icon and the buttons stand on one line. A mouse drag dismisses the toast, as a finger's does; before,
  it selected the words. The close button is on by default and shows only with keyboard focus (`closeButton={false}` leaves it out); an app in another language sets its name with `toastOptions.closeButtonAriaLabel`. The default
  variant keeps its visible close button.
  
  `atom63 optical`: the `label` rule also measures the words before an icon.

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - A Switch or Checkbox in a horizontal `PropertyRow` keeps its own size and sits at the row's end edge. It was stretched across the control column.

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.
- Updated dependencies [[`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022), [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022), [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28), [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181), [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b), [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41)]:
  - @atom63/styles@0.1.0-beta.65
  - @atom63/ui-foundation@0.2.0-beta.59

## 0.2.0-beta.83

### Patch Changes

- [#1153](https://github.com/atom63/atom63-design-system/pull/1153) [`87e6e43`](https://github.com/atom63/atom63-design-system/commit/87e6e43fa6c0d7c38a4d9ef9aee18d8affbbdcd8) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox`: a zoomed photo now moves under the fingers as an object does. A flick coasts, an edge stretches and springs back, a pinch can go a little below fit and returns, two fingers carry the photo while they zoom it, and the finger left after a pinch keeps panning. On a trackpad, scrolling with two fingers pans a zoomed photo. A double-tap on a photo whose largest zoom is below 2.5x lands on the spot that was tapped, and the pan limits follow the photo as it is fitted now. Reduced motion lands every release at once.

## 0.2.0-beta.82

### Minor Changes

- [#1146](https://github.com/atom63/atom63-design-system/pull/1146) [`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569) Thanks [@atom63](https://github.com/atom63)! - - **Hover plate.** What rests with no fill (a ghost `Button`, a linked or pressable `Item`, a sidebar row, an accordion trigger, the back link of `PageTitle`) draws its hover on one shared plate behind its content, which fades in and grows from just under its size. In a joined `ItemGroup` the plate keeps clear of the card's edge. An accordion trigger takes the plate in place of its underline. Themes drawn after a system keep the hover still, and reduced motion only fades. `hover-plate` gives an app's own row the same plate. The fill is now on `::after`: an app that overrides one with `hover:bg-*` writes `hover:after:bg-*`.
  - **`AccordionActions`** holds the controls of an accordion row, beside its trigger and outside the heading, so a button in the row does not open it.
  - **`MediaFrame`** holds one picture or video at its own ratio, as large as its width and a `maxHeight` allow, and has its size before the file has loaded.
  - **`Empty variant="plain"`** draws no frame, for a page or a panel that holds nothing else.
  - **`Toaster variant="inverse"`** stays between both screen edges on a phone and hugs its message there too.

### Patch Changes

- [#1151](https://github.com/atom63/atom63-design-system/pull/1151) [`cfd5d2b`](https://github.com/atom63/atom63-design-system/commit/cfd5d2b7c000d6cf65c61c066bf67a154e221d4b) Thanks [@atom63](https://github.com/atom63)! - An accordion at the edge of a scrolling container no longer scrolls it sideways in Firefox.
- Updated dependencies [[`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569)]:
  - @atom63/styles@0.1.0-beta.64
  - @atom63/ui-foundation@0.2.0-beta.58

## 0.2.0-beta.81

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).
- Updated dependencies [[`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062)]:
  - @atom63/styles@0.1.0-beta.63
  - @atom63/ui-foundation@0.2.0-beta.57

## 0.2.0-beta.80

### Patch Changes

- [#1136](https://github.com/atom63/atom63-design-system/pull/1136) [`8d3b820`](https://github.com/atom63/atom63-design-system/commit/8d3b82078116be7360d088ea0d87ecc768cdadb7) Thanks [@atom63](https://github.com/atom63)! - The system and the theme are two choices everywhere. The Theme section of `AppearancePanel` and `AppearanceMenu` offers `Match system`, the look of the chosen system, in place of macOS and Windows, and the System section now comes before it.
  
  - `PersonalizationState` takes `theme: 'system'` and `os: 'auto'` (the visitor's own computer: Windows on a Windows PC, macOS on everything else). `applyPersonalization` stamps the look and system they stand for.
  - New exports: `THEME_CHOICES`, `resolveTheme`, `resolveOs`, `themeChoice`, `isSystemLook`, `ThemeChoice` and `OsChoice`. `THEME_OPTIONS` still lists every theme by name.
  - A saved `macos` or `windows` theme keeps its look.
  - A name too long for its `VisualChoiceControl` card takes a second line instead of being cut.
  
  Breaking in types: `state.theme` is a `ThemeChoice` and `state.os` an `OsChoice`, and `setTheme` and `setOs` take them. Code that reads the theme's name calls `resolveTheme(state)`. To follow the visitor's computer, set `os: 'auto'` in your `defaultState`; the controller then reads a `macos` stored as the old default as `auto`.

## 0.2.0-beta.79

### Patch Changes

- Updated dependencies [[`c2a9113`](https://github.com/atom63/atom63-design-system/commit/c2a9113b01e92f33444356b91f05e056182ffaf9), [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537)]:
  - @atom63/styles@0.1.0-beta.62
  - @atom63/ui-foundation@0.2.0-beta.56

## 0.2.0-beta.78

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

- [#1126](https://github.com/atom63/atom63-design-system/pull/1126) [`36d3824`](https://github.com/atom63/atom63-design-system/commit/36d38249b26e4220aa791edab9ae3042bc064b3f) Thanks [@atom63](https://github.com/atom63)! - Fix what the optical pass found: an `AlertDialog` title of several lines has room between them, the label and the note of
  an `Item` group start where the words of its rows do, and the icon of `InformDialog` stands on the middle of its title.
  `atom63 optical` has two more rules: `leading`, lines of text too close to each other, and `placed`, a dialog off the
  middle of the app window it belongs to.
- Updated dependencies [[`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454)]:
  - @atom63/styles@0.1.0-beta.61
  - @atom63/ui-foundation@0.2.0-beta.55

## 0.2.0-beta.77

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
- Updated dependencies [[`622593d`](https://github.com/atom63/atom63-design-system/commit/622593dba99a49188d9f03048efbce75b2959f01), [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a)]:
  - @atom63/styles@0.1.0-beta.60
  - @atom63/ui-foundation@0.2.0-beta.54

## 0.2.0-beta.76

### Minor Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

### Patch Changes

- [#1106](https://github.com/atom63/atom63-design-system/pull/1106) [`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9) Thanks [@atom63](https://github.com/atom63)! - The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
  
  New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.
- Updated dependencies [[`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9), [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237)]:
  - @atom63/styles@0.1.0-beta.59
  - @atom63/ui-foundation@0.2.0-beta.53

## 0.2.0-beta.75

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
- Updated dependencies [[`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10), [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45), [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f), [`71b0a60`](https://github.com/atom63/atom63-design-system/commit/71b0a60fe0ba76cab93ea3743930c1dc1977b577), [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed)]:
  - @atom63/styles@0.1.0-beta.58
  - @atom63/ui-foundation@0.2.0-beta.52

## 0.2.0-beta.74

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.
- Updated dependencies [[`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6)]:
  - @atom63/styles@0.1.0-beta.57
  - @atom63/ui-foundation@0.2.0-beta.51

## 0.2.0-beta.73

### Minor Changes

- [#1094](https://github.com/atom63/atom63-design-system/pull/1094) [`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme, a filled `Input`, `SearchField` or `Textarea` on a sidebar is clear glass with light along its edge, as on a Mac. It was a grey well, darker than the selected row. A `SearchField` in that theme is a capsule. A theme can now draw a filled field its own way with `--a63-field-filled-background`, `--a63-field-filled-shadow` and `--a63-field-filled-border-width`, and round a search field with `--a63-field-search-radius`.

- [#1090](https://github.com/atom63/atom63-design-system/pull/1090) [`7c2f03b`](https://github.com/atom63/atom63-design-system/commit/7c2f03b01447d2585c15fe3f6b936b209c24f5a5) Thanks [@atom63](https://github.com/atom63)! - `DialogContent`, `SheetContent` and `CommandDialogPopup` draw no scrim under `modal={false}` and let the page behind take input, as `DrawerContent` already does. For a dialog that should dim the page and still leave it in use, put `DialogOverlay` in a `DialogPortal` of its own.

### Patch Changes

- Updated dependencies [[`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6), [`7c2f03b`](https://github.com/atom63/atom63-design-system/commit/7c2f03b01447d2585c15fe3f6b936b209c24f5a5)]:
  - @atom63/styles@0.1.0-beta.56
  - @atom63/ui-foundation@0.2.0-beta.50

## 0.2.0-beta.72

### Minor Changes

- [#1087](https://github.com/atom63/atom63-design-system/pull/1087) [`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1) Thanks [@atom63](https://github.com/atom63)! - `WindowTitleBar` takes a `sidebarTool`: the button that opens and closes a `WindowSidebar`. Over a sidebar that runs behind the bar, as on macOS, it sits at the sidebar's end; with the sidebar closed, or under the bar as on Windows, it is the first of the tools. It stays one element, so it keeps the keyboard focus.
  
  Under a toolbar the first section of a full-height sidebar starts right below the bar, and the macOS theme's sidebar is as grey as a Mac's. Its success and warning marks go a little deeper, so they keep 3:1 there.

### Patch Changes

- [#1086](https://github.com/atom63/atom63-design-system/pull/1086) [`7303fa5`](https://github.com/atom63/atom63-design-system/commit/7303fa5d370e650927a90e0b6cdd5fcca9e8985d) Thanks [@atom63](https://github.com/atom63)! - The `useAppUpdate` toast has a close button, whatever the Toaster's setting, so it can be put off from the keyboard. Closing it no longer ends the watch: `watchForUpdates` calls `onUpdate` once for each new deploy instead of once in all, so the next deploy is offered and the one the reader closed is not. `useAppUpdate` takes a `position` for this toast alone, for a page whose Toaster sits over its header.
- Updated dependencies [[`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1)]:
  - @atom63/styles@0.1.0-beta.55
  - @atom63/ui-foundation@0.2.0-beta.49

## 0.2.0-beta.71

### Patch Changes

- Updated dependencies [ea74aa3]
  - @atom63/ui-foundation@0.2.0-beta.48

## 0.2.0-beta.70

### Patch Changes

- [#1079](https://github.com/atom63/atom63-design-system/pull/1079) [`3e0570e`](https://github.com/atom63/atom63-design-system/commit/3e0570ef34a206c886edba058609872db56cc28d) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme an icon button is square at every size and density, and a group with one tool in a window's toolbar sits on a circle instead of an upright oval. The tools at the ends of a group follow its round ends whatever their size. `--a63-window-tools-padding-inline` is gone: the inset follows from `--a63-window-tools-height`.
- Updated dependencies [[`3e0570e`](https://github.com/atom63/atom63-design-system/commit/3e0570ef34a206c886edba058609872db56cc28d)]:
  - @atom63/styles@0.1.0-beta.54

## 0.2.0-beta.69

### Minor Changes

- [#1073](https://github.com/atom63/atom63-design-system/pull/1073) [`02336e1`](https://github.com/atom63/atom63-design-system/commit/02336e13a84a6d22d4befde27de26d97dbe3cb33) Thanks [@atom63](https://github.com/atom63)! - `AppMenubar` and `WindowMenubar` answer the keyboard from anywhere in the front app. On Windows, Alt or F10 goes to the bar, Alt and a letter opens a menu, a letter runs a command in it, and the letters are underlined while Alt or the menus are in use; on macOS, Control+F2 goes to the bar. Letters are picked from the labels, or set with `accessKey` on a menu or command. `WindowMenubar` follows its window's `active`; pages with several `AppMenubar`s set the new `active` on the one in front. `AppMenubar` no longer takes `orientation`: it is always a row. `InformDialog` puts its primary action first on Windows and last on macOS, and starts the focus on it.

- [#1075](https://github.com/atom63/atom63-design-system/pull/1075) [`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9) Thanks [@atom63](https://github.com/atom63)! - A fifth theme, `macos`, draws today's Mac: glass menus that let the desktop show through, wide soft window shadows, quiet grey controls 24px tall, the reader's own system face and the system blue as the accent. Aqua stays the early Mac OS X look, and the other themes do not change. The personalization axes win over it as they do elsewhere: another brand replaces the blue, and a phone keeps a phone's sizes. White on the system blue reads 3.4:1 in light mode and 3.1:1 in dark mode, as on a Mac; `prefers-contrast: more` takes a deeper blue and a solid focus ring. The Appearance panel's theme cards sit three in a row.

- [#1071](https://github.com/atom63/atom63-design-system/pull/1071) [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5) Thanks [@atom63](https://github.com/atom63)! - Lists with `useListSelection` select with a dragged box: the drag is on wherever the hook is used, so draw the new `SelectionBox` with the hook's `selectionBox`, last in the list, and give the list `relative`. Page Up and Page Down go to an item on Windows; on macOS they, Home and End scroll and leave the selection. An arrow past the edge scrolls just enough to show the item.

- [#1076](https://github.com/atom63/atom63-design-system/pull/1076) [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3) Thanks [@atom63](https://github.com/atom63)! - An app's tools can share the window's title bar. `WindowTitleBar variant="toolbar"` draws the taller bar with the title at the start, `leading` holds the tools before it, and each `ToolbarGroup` in it sits on a glass capsule in the `macos` theme. The new `WindowSidebar` runs the height of the window behind the title bar on macOS, with the controls over it, and sits under the title bar on Windows. `ToolbarButton` takes `pressed` for a tool that is on.

### Patch Changes

- Updated dependencies [[`02336e1`](https://github.com/atom63/atom63-design-system/commit/02336e13a84a6d22d4befde27de26d97dbe3cb33), [`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9), [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5), [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3)]:
  - @atom63/ui-foundation@0.2.0-beta.47
  - @atom63/styles@0.1.0-beta.53

## 0.2.0-beta.68

### Minor Changes

- [#1065](https://github.com/atom63/atom63-design-system/pull/1065) [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37) Thanks [@atom63](https://github.com/atom63)! - `useListSelection` in `@atom63/ui-react/desktop` selects several items of a list or a grid the way macOS or Windows does: ranges with Shift, single items with Command or Ctrl, the arrows, typing a name and opening. How the focus goes through a list is a new habit in `platformConventions`.

- [#1067](https://github.com/atom63/atom63-design-system/pull/1067) [`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736) Thanks [@atom63](https://github.com/atom63)! - Removes `ArtPlate`, `LayeredScene` and `Spot`, with their contracts, types and `recipes/*.css` files. No template or app used them, and a hero or an illustration is something each product designs for itself.
  
  Migration: for a picture with text on it, use `Image` (with `sources` for a phone crop) and your own text in one grid cell, or `Card` with `CardMediaOverlay`. For layers over it, add them to the same cell, with `aria-hidden` and `pointer-events-none` on a decorative foreground. For an empty or first-run screen, put your own picture in `EmptyMedia`; the `--a63-category-*` palette stays.

### Patch Changes

- [#1063](https://github.com/atom63/atom63-design-system/pull/1063) [`f68624c`](https://github.com/atom63/atom63-design-system/commit/f68624c9f3f6513e0a40c5887e87c5de7f9d4d68) Thanks [@atom63](https://github.com/atom63)! - Avatar initials stay centred when a class or a style resizes the frame. They were centred from the `size` step, so in a larger frame they sat too high.

- [#1065](https://github.com/atom63/atom63-design-system/pull/1065) [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37) Thanks [@atom63](https://github.com/atom63)! - In an app's menu, one command that can be checked gives every row the column for its mark, so the names line up.
- Updated dependencies [[`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37), [`56d04f6`](https://github.com/atom63/atom63-design-system/commit/56d04f601f5209376e36a60985913a2237ec1d7d), [`7a99a3b`](https://github.com/atom63/atom63-design-system/commit/7a99a3ba010f781368263f32051933d0deca3a37), [`5ef9515`](https://github.com/atom63/atom63-design-system/commit/5ef95156956fc803f695d0dd2dd47616ad6ab736)]:
  - @atom63/ui-foundation@0.2.0-beta.46
  - @atom63/styles@0.1.0-beta.52

## 0.2.0-beta.67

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

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - `cn` is public and knows the design system's own utilities. A plain `twMerge` reads `text-footnote` or `text-wu-14/12` as a colour, so merging it with `text-muted-foreground` dropped the size or the colour without a warning, and it kept both `p-4` and `p-inset`. This happened inside every component that merges a `className`. The type roles, the spacing steps, `rounded-pill`, the `z-*`, `shadow-elevation-*`, `duration-*` and `ease-*` utilities and the widget units now merge as what they are.
  
  In an app, replace a local `twMerge(clsx(inputs))` with `export { cn } from '@atom63/ui-react'`. New projects from `@atom63/create` do.
  
  The prebuilt `utilities.css` no longer carries classes only the package's own tests name (`px-4`, `text-secondary`, `bg-transparent` and three more).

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

- [#1047](https://github.com/atom63/atom63-design-system/pull/1047) [`2e721fe`](https://github.com/atom63/atom63-design-system/commit/2e721fe0d7173808ac33d127a3fff89dbcb28850) Thanks [@atom63](https://github.com/atom63)! - Components follow the habits of the system chosen with `os`, in any theme. `UIProvider` takes `os`, and the personalization controller passes on the one the person picked.
  
  - The actions in AlertDialog, Dialog and Sheet footers take the system's order: main action last on macOS, first on Windows. Tab order follows, and an alert dialog still starts focus on Cancel. Write footers with Cancel first.
  - `KbdGroup` and the menus' and command palette's shortcut parts take `keys` (`Mod+K`, or `platformCommands.rename`) and write them for the system and the keyboard. `useShortcut` answers the same keys.
  
  Without `os`, nothing changes. An app that uses the personalization controller already has an `os`: with `windows` chosen, its dialogs now lead with the main action.

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove every deprecated name before 1.0. Each has had a replacement for several betas. `atom63/no-deprecated-value` fixes the old sizes and values, but reads its list from the contracts, so it no longer knows them in this version: run `eslint --fix` with the version you have before you upgrade. The old names:
  
  - Sizes: `size="default"` is `size="md"` on AlertDialog, Autocomplete, Avatar, ButtonGroup, Dialog, Item, Sidebar's menu button and row, Table and Tabs. AlertDialog's `size` itself is no longer deprecated.
  - Values: AlertDialog `variant="destructive"` is `"error"`; a menu's `tone="primary"` is `"accent"`; LoadMoreTrigger `state="idle"` is `"rest"`; Avatar `ring={true}` is `ring="unseen"`; GridChrome `tone="default"` is `"neutral"`; SectionHeader `align="left"` and `"right"` are `"start"` and `"end"`.
  - Props: `asChild` on BreadcrumbLink, DrawerTrigger, DrawerClose and the Sidebar parts is `render`; Dialog `bottomStickOnMobile` is `mobilePlacement` (`"bottom"`, the default, or `"center"`); ResizableHandle `withHandle` is `variant="grip"`; AnimatedCheck `animate={false}` is `variant="static"`; TextTicker `animationType="marquee"` is `variant="marquee"`.
  - Exports: `CardMediaOverlayTopRight` is `CardMediaOverlayTopEnd`; `gridChromeStyle` is gone (GridChrome draws its own `tone` and `lineStyle`); the type `DrawerAsChildProps` is `DrawerRenderProps`; the `*Alias` types and alias maps of `@atom63/ui-foundation` are gone.

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove the deprecated names of the widgets, MDX and inform:
  
  - widgets: the style helpers give way to the class helpers and the widget-unit utilities. `widgetTypeStyle` is `widgetTypeClass`, `widgetInsetStyle` is `widgetInsetClass`, `widgetClampRelief` is `widgetClampReliefClass`, `widgetChromeIconStyle` is `widgetChromeIconClass`, and `wuStyle.gap(6)` is `gap-wu-6` from `@atom63/ui-react/widgets/tailwind.css`. `wuMerge`, `WIDGET_BODY_INSET_CLASS`, `widgetTypeRole` and the types `WidgetTypeRole`, `WidgetTypeRampRoleInput`, `WidgetTypeStyleOptions` and `WidgetTextToneInput` are gone. The ramp role `displayCompact` is `display-compact`, and WidgetText `tone="default"` is `"neutral"`.
  - mdx: `PhotoSwipeGallery`, `PhotoSwipeImage` and `usePhotoSwipe` give way to `FigureLightboxHost`, mounted once, and `FigureLightboxTrigger`. The type `PhotoSwipeImageData` stays.
  - inform: the severity `danger` is `error`; `informSeverity` and `InformSeverityInput` are gone.

### Patch Changes

- [#1036](https://github.com/atom63/atom63-design-system/pull/1036) [`29868cc`](https://github.com/atom63/atom63-design-system/commit/29868cc7640d3a42130609e9da6e7a4001dc7947) Thanks [@atom63](https://github.com/atom63)! - A card-sized ArtPlate grows with its text in Safari. The card's shape was an `aspect-ratio` on the clipped plate, which Safari
  does not let grow, so text longer than the shape was cut off at the bottom.
  
  In every browser the card now also fills a taller row, as other cards do. In a LayeredScene taller than the card's shape, the
  picture used to stop short of the scene's foot; it now reaches it.

- [#1049](https://github.com/atom63/atom63-design-system/pull/1049) [`48c71d1`](https://github.com/atom63/atom63-design-system/commit/48c71d1dfb2491c5207439eee2575170564e6e9d) Thanks [@atom63](https://github.com/atom63)! - ChatComposer: the Enter that picks a word in a Chinese, Japanese or Korean input method no longer sends in Safari, and pressing stop no longer sends the draft (or starts voice mode) when the host goes back to idle in the same press.

- [#1037](https://github.com/atom63/atom63-design-system/pull/1037) [`9a2237a`](https://github.com/atom63/atom63-design-system/commit/9a2237adab320163fbfd64b369c9dab6343e320f) Thanks [@atom63](https://github.com/atom63)! - The names in the appearance panel's Mode and Theme cards and the value in a Select show their descenders whole. Both were cut to
  a one-em line, so the tail of the g in "Light" was missing, most of all in the serif face. Nothing changes size.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu's chevron takes the small control icon size. No rule sized it, so it was drawn at the icon library's 24px beside 14px text.
- Updated dependencies [[`75555f7`](https://github.com/atom63/atom63-design-system/commit/75555f708ceebb36278285636442cab768d3a062), [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40), [`c12dae3`](https://github.com/atom63/atom63-design-system/commit/c12dae3c9c5370b38444a9330ff72b1180d5c4a5), [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0), [`4837e2b`](https://github.com/atom63/atom63-design-system/commit/4837e2bed371e14b431506fa115c143bd0834b4c), [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40), [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40), [`36c5ef5`](https://github.com/atom63/atom63-design-system/commit/36c5ef575b66341d3891e83e846483575f57dcb1), [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0), [`b9d5578`](https://github.com/atom63/atom63-design-system/commit/b9d55787da7ccfe81048677d9d4cffdd7f3e4193), [`f83a277`](https://github.com/atom63/atom63-design-system/commit/f83a277a1d74ceb013ce08b6c5be8ba5b6fa0bb1), [`2e721fe`](https://github.com/atom63/atom63-design-system/commit/2e721fe0d7173808ac33d127a3fff89dbcb28850), [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9), [`f375883`](https://github.com/atom63/atom63-design-system/commit/f37588304dede4e40b14bb0855649432eff7c5ea)]:
  - @atom63/ui-foundation@0.2.0-beta.45
  - @atom63/styles@0.1.0-beta.51

## 0.2.0-beta.66

### Minor Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `LoadingRegion` keeps a loading placeholder from flashing. Give it `loading`, a `fallback` (skeletons, a Spinner, or
  both) and the content: the fallback shows only once a load has taken 300ms, and then stays for at least 500ms. The
  region is `aria-busy` at once. The times are the tokens `--a63-motion-loading-delay` and `--a63-motion-loading-hold`.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `ToolbarLink` is a real link inside a `Toolbar`: it takes part in the toolbar's arrow-key focus and looks like a
  `ToolbarButton`, with the same `size`, `variant`, `tone`, `shape`, `edge` and `indicator`. Pass `href`, or a router's
  link as `render`.

### Patch Changes

- [#1026](https://github.com/atom63/atom63-design-system/pull/1026) [`d37507b`](https://github.com/atom63/atom63-design-system/commit/d37507b49b7af150eba34f80b1503f32e7615787) Thanks [@atom63](https://github.com/atom63)! - A disabled `NavigationMenuTrigger` is drawn at half strength and ignores the pointer: its stylesheet waited for an
  attribute the trigger never gets. A navigation list too narrow for its entries scrolls from the first one instead of
  cutting it off. The command palette opens by the height of the box it is mounted in (`--a63-viewport-height`), like
  Dialog and Sheet, not always by the window's.

- [#1027](https://github.com/atom63/atom63-design-system/pull/1027) [`545231c`](https://github.com/atom63/atom63-design-system/commit/545231cf3fafa827bb8246fc3de959852b8c22ac) Thanks [@atom63](https://github.com/atom63)! - Fixes found while drawing every component's states on its docs page. A size utility now sizes `Spinner` and
  `AnimatedCheck`, and a parent that sizes its icons sizes them too. An icon in a `CommandItem` is 16px
  unless a class sizes it; an icon's `size` prop does not. A press on a
  quiet `ButtonGroup` member shows the selected fill. `SegmentedControl`'s plate covers its segment under CSS `zoom` or a
  scale. `ChatComposer` opens as a block when its first value wraps. `InputOTP` takes `defaultValue` without a React
  error. `AvatarGroupCount` keeps its icon size with a `label`. An external `DestinationLink` ends its underline with the
  last word. `TextTicker` under reduced motion keeps its truncated text under the pointer. A `SidebarNavTree` section
  without a page keeps the row gap between its icon and label. `PageTitle` collapses inside a scroller of its own, not only when the page scrolls. A
  `SidebarMenuAction` stays on its row while the row's sub-list is open.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `AppearanceMenu` has its own entry, `@atom63/ui-react/theme/appearance-menu`, so an app can `lazy()`-load the panel and
  still apply stored choices at startup. The theme entry is now built one file per module: with the menu lazy, a Vite app
  that imports `createThemeProvider` and `applyPersonalization` pays about 2 kB gzip at startup instead of 45.
  `@atom63/ui-react/theme` still exports the menu.

- [#1030](https://github.com/atom63/atom63-design-system/pull/1030) [`bd1123a`](https://github.com/atom63/atom63-design-system/commit/bd1123a26a4d58b3f677b65ce467d99d067c9b12) Thanks [@atom63](https://github.com/atom63)! - MediaLightbox: in Firefox, a picture in a viewer with `actions`, and a `render` page, no longer stays partly under the dock after the dock grows by a caption.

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
- Updated dependencies [[`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288)]:
  - @atom63/ui-foundation@0.2.0-beta.44
  - @atom63/styles@0.1.0-beta.50

## 0.2.0-beta.65

### Patch Changes

- [#1009](https://github.com/atom63/atom63-design-system/pull/1009) [`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7) Thanks [@atom63](https://github.com/atom63)! - Components that kept a gap or a text size written as a literal now follow the density and type-scale
  axes: Badge, Card, Command, Item, Alert, Empty, ButtonGroup text, ScrollableList, Carousel, the toast
  button, inset menu items, and the MDX table of contents, frame eyebrow and media placeholder. Sizes at
  the default settings are the same. Mermaid diagrams are set in the page's monospace face, as
  intended, instead of the system font.
- Updated dependencies [[`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7), [`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6)]:
  - @atom63/styles@0.1.0-beta.49

## 0.2.0-beta.64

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

- [#996](https://github.com/atom63/atom63-design-system/pull/996) [`58f7870`](https://github.com/atom63/atom63-design-system/commit/58f7870ce54128a5433c28de1ba774e6ca497dda) Thanks [@atom63](https://github.com/atom63)! - Retro: the settings panel's controls show one edge. SegmentedControl, the appearance panel's trays of cards and swatches, PanelSettingButton and the Retro preview Button kept a bevel inside their own border, which read as a double frame. Other themes look the same.

- [#999](https://github.com/atom63/atom63-design-system/pull/999) [`129ac8a`](https://github.com/atom63/atom63-design-system/commit/129ac8a7737efa35ca04c43023f0038f780396b4) Thanks [@atom63](https://github.com/atom63)! - Retro and Terminal are redrawn from real references. Retro follows Windows 95 and 98: one grey face, pixel bevels, white sunken fields, caption bars on dialogs, embossed disabled labels, block progress and Tahoma where it is installed. Terminal follows a one-colour CRT: one mono face, the brand in a few intensities, reverse video for selections and highlights, and a glow only on lit blocks in dark. Controls in both follow the radius axis, so Switch, chat suggestions and the send button are square with them.
  
  Recipes read new optional theme hooks for border widths, round radii, the dialog caption bar and shadows. Modern and Aqua do not set them and look the same. A theme may now set `--a63-action-primary` itself: the per-brand step moved to `--a63-brand-fill` and `--a63-brand-fill-hover`, and nested themes start from it again.

- [#998](https://github.com/atom63/atom63-design-system/pull/998) [`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b) Thanks [@atom63](https://github.com/atom63)! - Dialog and AlertDialog: the footer's lower corners follow the popup's in every theme and at every width; on a phone they showed as square corners outside a centred popup. Message: a square bubble has no tail.
- Updated dependencies [[`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b), [`5dcea8c`](https://github.com/atom63/atom63-design-system/commit/5dcea8c6296efb4259dcb059ef6205e1350223fe), [`8233933`](https://github.com/atom63/atom63-design-system/commit/8233933f3f0a97f9f710c69b601532dcf19bf081), [`992ffb2`](https://github.com/atom63/atom63-design-system/commit/992ffb2194ab5ee48153a48c6b2da45497e8ae81), [`4e9b848`](https://github.com/atom63/atom63-design-system/commit/4e9b848aad7b06af986f89665d301d9ba5f788f8), [`e61cdca`](https://github.com/atom63/atom63-design-system/commit/e61cdca42c1c9e37134fdf3484fc470e90bbd76a), [`58f7870`](https://github.com/atom63/atom63-design-system/commit/58f7870ce54128a5433c28de1ba774e6ca497dda), [`129ac8a`](https://github.com/atom63/atom63-design-system/commit/129ac8a7737efa35ca04c43023f0038f780396b4), [`92b686f`](https://github.com/atom63/atom63-design-system/commit/92b686f90b06d70d2455b3cbb7532596f6c1b719)]:
  - @atom63/styles@0.1.0-beta.48
  - @atom63/ui-foundation@0.2.0-beta.43

## 0.2.0-beta.63

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

- [#986](https://github.com/atom63/atom63-design-system/pull/986) [`629d7a7`](https://github.com/atom63/atom63-design-system/commit/629d7a74b0350acb7677349c3a10f2501681f8ec) Thanks [@atom63](https://github.com/atom63)! - A small Button keeps its round shape: `shape="round"` and `variant="dashed"` are a circle or a pill at `xs`, `sm`, `icon-xs` and `icon-sm` again. The small sizes' own radius had overridden it since beta.62, so ChatComposer's send button was a rounded square and ChatSuggestions were not pills.
- Updated dependencies [[`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07)]:
  - @atom63/styles@0.1.0-beta.47
  - @atom63/ui-foundation@0.2.0-beta.42

## 0.2.0-beta.62

### Minor Changes

- [#978](https://github.com/atom63/atom63-design-system/pull/978) [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.

- [#981](https://github.com/atom63/atom63-design-system/pull/981) [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c) Thanks [@atom63](https://github.com/atom63)! - Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.

- [#982](https://github.com/atom63/atom63-design-system/pull/982) [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its form controls in the same early Mac OS X gel as its Buttons and Tabs: Checkbox and Radio beads with a dark mark, a Select with a blue end behind its arrow, a blue Slider bead in a groove, a gel Progress bar that rolls barber-pole stripes while its value is unknown, and blue ScrollArea thumbs. Text fields are nearly square. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-choice-*`, `--a63-select-*`, `--a63-slider-*`, `--a63-progress-*` and `--a63-scrollbar-*`.

- [#984](https://github.com/atom63/atom63-design-system/pull/984) [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its overlays as early Mac OS X did: square, pinstriped menus with a solid brand row that runs edge to edge, groups parted by a gap instead of a line, pinstriped Dialogs and Popovers without the glass sheen, and pale yellow Tooltips. The main Button in a Dialog or AlertDialog footer pulses three times when it opens, and stays still under `prefers-reduced-motion`. Carousel and ScrollableList arrows are round gel, and an inset Sheet takes `--a63-overlay-radius`. Other themes look as before. A theme can set these alone through optional hooks: `--a63-menu-item-margin-inline`, `--a63-menu-item-edge-inset`, `--a63-menu-separator-height`, `--a63-menu-highlight-accessory-color`, `--a63-tooltip-*`, `--a63-dialog-action-*` and, for floating round controls such as Carousel arrows, `--a63-overlay-control-*`.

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

- [#979](https://github.com/atom63/atom63-design-system/pull/979) [`db1e8df`](https://github.com/atom63/atom63-design-system/commit/db1e8dfaadb81fb09ca3c92b77dd2a5f59c74b18) Thanks [@atom63](https://github.com/atom63)! - `Card`: the space above the default `CardFooter` band now matches the space at the sides (16px at the default padding). It was short by the card's inset, 10px.

- [#970](https://github.com/atom63/atom63-design-system/pull/970) [`0215b5c`](https://github.com/atom63/atom63-design-system/commit/0215b5c1f674183dded1ae383235a1bb5ec03699) Thanks [@atom63](https://github.com/atom63)! - The Select and Autocomplete popups stay inside the screen when their trigger runs edge to edge: the popup is as wide as
  the trigger, but never wider than the room the viewport leaves it.

- [#972](https://github.com/atom63/atom63-design-system/pull/972) [`1676815`](https://github.com/atom63/atom63-design-system/commit/1676815b5c3cc2d989c59841dfca806ccce036f0) Thanks [@atom63](https://github.com/atom63)! - Text keeps its weight in every app font. Section titles, option labels, values, dialog titles, table
  headers, prose headings and the widget type ramp wrote their weight as a number, so with the pixel
  font (Retro) they stayed at 500 or 600, too thin to read beside text at 800. They now read
  `--font-weight-*`. Nothing changes in the sans, serif and mono fonts. `widgetTypeStyle` returns the
  weight as a `var()`, and each `WIDGET_TYPE_RAMP` role names its token in `weightVar`.
- Updated dependencies [[`7d963d6`](https://github.com/atom63/atom63-design-system/commit/7d963d673d91415310c23a158831755f1c0257de), [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970), [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c), [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4), [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a), [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c), [`a44be09`](https://github.com/atom63/atom63-design-system/commit/a44be092a45e41e15f86e6ea347fa416b1728485), [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4)]:
  - @atom63/styles@0.1.0-beta.46
  - @atom63/ui-foundation@0.2.0-beta.41

## 0.2.0-beta.61

### Minor Changes

- [#966](https://github.com/atom63/atom63-design-system/pull/966) [`9bdf164`](https://github.com/atom63/atom63-design-system/commit/9bdf1641b2d20c62b346484008c73359b784af92) Thanks [@atom63](https://github.com/atom63)! - Controls stay visible on the system's own muted containers. Frame, a filled Card, a muted inset ItemGroup, the Dialog, AlertDialog, Sheet and Drawer footers, Sidebar and the side columns of a flush AppView now set `data-a63-ground` themselves, so a secondary Button, a Tabs or segment track, a Slider or a Badge inside them draws its fill one step deeper; a FramePanel or Card nested in one goes back to the normal fill. A filled Input and Textarea, Kbd and the Avatar fallback follow the ground too. New ground value `sidebar`, for `--a63-surface-sidebar`.

### Patch Changes

- [#969](https://github.com/atom63/atom63-design-system/pull/969) [`ee69364`](https://github.com/atom63/atom63-design-system/commit/ee69364aaed951dc03fb689faaa66615d2cba3ef) Thanks [@atom63](https://github.com/atom63)! - Calendar no longer overflows a container narrower than seven full cells. On a 320px screen with iOS touch cells, the
  seven columns now narrow together to the width there is, and the dates stay square. At any wider size nothing changes.
  
  Pagination's list now holds its visually hidden labels, so a list that scrolls no longer widens the page with it.
- Updated dependencies [[`9bdf164`](https://github.com/atom63/atom63-design-system/commit/9bdf1641b2d20c62b346484008c73359b784af92), [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087), [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3)]:
  - @atom63/styles@0.1.0-beta.45

## 0.2.0-beta.60

### Minor Changes

- [#962](https://github.com/atom63/atom63-design-system/pull/962) [`1fd68a3`](https://github.com/atom63/atom63-design-system/commit/1fd68a38e6d9d49f3939a558397fd56238c8f108) Thanks [@atom63](https://github.com/atom63)! - A Card inside a Dialog, Sheet, Drawer, Popover or FramePanel draws a tighter corner, so it is never rounder than the surface around it. In a rounded panel you draw yourself, pass the new `nested` prop. The compact `settings-section` does. Corners that nest are now an agent rule and part of the craft rubric's Alignment criterion.

- [#954](https://github.com/atom63/atom63-design-system/pull/954) [`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea) Thanks [@atom63](https://github.com/atom63)! - Controls no longer vanish on a muted container. Put `data-a63-ground="muted"` on a container painted with `--a63-surface-muted` and the tracks and quiet fills inside it (SegmentedControl, Slider, Progress, the Tabs track, ToggleGroup, ButtonGroup, a secondary Button, a muted Badge, the appearance panel's choice tracks) sit one step below it in light and dark; `data-a63-ground="base"` on a page or panel surface nested in it switches back. These recipes now read the new `--a63-control-well-background`, which is the muted surface by default, so nothing changes without the attribute. The modern and aqua themes no longer set `--a63-segment-background` and `--a63-segment-track-background`: they repeated the recipes' own default.

- [#955](https://github.com/atom63/atom63-design-system/pull/955) [`5eba67a`](https://github.com/atom63/atom63-design-system/commit/5eba67af94fc16e7ec1a5c0223bced246957214d) Thanks [@atom63](https://github.com/atom63)! - The layout, media and theme recipes have their own `./recipes/<name>.css` exports, like the component recipes: `page-layout`, `section-header`, `page-skeleton`, `grid-chrome`, `image`, `video`, `video-dialog`, `video-modal`, `color-slider-control`, `visual-choice-control`, `swatch-token-control`, `appearance-panel` and `appearance-menu`. An app that imports a subset of the recipes needs the ones its components draw from.

- [#964](https://github.com/atom63/atom63-design-system/pull/964) [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de) Thanks [@atom63](https://github.com/atom63)! - Text in Terminal and in the pixel font reads in the right order and at a readable strength.
  
  - **Terminal:** primary text now has more contrast than secondary text, in light and dark mode and on every brand. It had less.
  - **Font axis:** controls and labels follow `data-a63-font`, where they stayed in the sans font. Terminal keeps its mono controls through the new `--a63-control-font-face`.
  - **Pixel font:** `data-a63-font="pixel"` raises normal weight to 800 and the heavier weights to 900, and the text roles follow. `UIProvider` applies the app font and its normal weight. An app that sets `font-family: var(--a63-font-app)` on its own root should add `font-weight: var(--font-weight-normal)` beside it.

### Patch Changes

- Updated dependencies [[`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea), [`6d17f83`](https://github.com/atom63/atom63-design-system/commit/6d17f831d67173eddf245e6f2fb6520495767a54), [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de)]:
  - @atom63/styles@0.1.0-beta.44
  - @atom63/ui-foundation@0.2.0-beta.40

## 0.2.0-beta.59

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

- [#936](https://github.com/atom63/atom63-design-system/pull/936) [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2) Thanks [@atom63](https://github.com/atom63)! - Page, Container, Section and ReaderLayout draw their padding, gaps and max-width frames from the new `page-layout` recipe. `containerMaxWidthStyles` now maps to `a63-MaxWidth-*` class hooks. Fixes: `maxWidth="widest"` caps at the new `--container-8xl` (1408px) (it generated no rule before, so it never capped), and a flush Section (the default) no longer gains top padding between the sm and md viewports.

- [#940](https://github.com/atom63/atom63-design-system/pull/940) [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49) Thanks [@atom63](https://github.com/atom63)! - SectionHeader draws its six variants, its alignment and the index-page hero hooks from the new `section-header` recipe. `pageIndexHeroTitleClassName` and `pageIndexHeroDescriptionClassName` are now class hooks (`a63-PageIndexHero-title`, `a63-PageIndexHero-description`) that win over the variant they sit in; pass them as `titleClassName` and `descriptionClassName`. Titles set in `--a63-font-display` (the headline font role, the app font unless a page sets it): an app that drew the hero in its own serif through `font-secondary` sets `--a63-font-display` to that serif instead. The title and description carry `data-slot="section-header-title"` and `"section-header-description"`.
- Updated dependencies [[`dc3e971`](https://github.com/atom63/atom63-design-system/commit/dc3e971d74ffafaf756cf28298a231a30817826b), [`3c5cb0f`](https://github.com/atom63/atom63-design-system/commit/3c5cb0f66c0452a7f897d5d51c0525a51cd5b6f0), [`68513fb`](https://github.com/atom63/atom63-design-system/commit/68513fbd4651536f3e9e04394608c34768b73257), [`dc4705e`](https://github.com/atom63/atom63-design-system/commit/dc4705e2345d305fbccf02d986b3bf28d73342e6), [`7ec54ae`](https://github.com/atom63/atom63-design-system/commit/7ec54aeebe3a6d58b4452c3466ad791dd2d28f46), [`e2c1b0d`](https://github.com/atom63/atom63-design-system/commit/e2c1b0d87e7251e1f214f97b9493a53045aab5fb), [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2), [`d56a290`](https://github.com/atom63/atom63-design-system/commit/d56a290c4a64bf0459567225bbad56128a4d3b3d), [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49), [`ecfb7c6`](https://github.com/atom63/atom63-design-system/commit/ecfb7c6d9b5c15d5a47a1fdc8f0af494b37ebf9e)]:
  - @atom63/ui-foundation@0.2.0-beta.39
  - @atom63/styles@0.1.0-beta.43

## 0.2.0-beta.58

### Minor Changes

- [#908](https://github.com/atom63/atom63-design-system/pull/908) [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15) Thanks [@atom63](https://github.com/atom63)! - Draw Image's edge, UIProvider's scoped text, MediaLightbox's on-media chrome and the appearance panel's colour sliders from recipes (`packages/design/components/{image,ui-provider,media-lightbox,color-slider}`), and export their contracts from `@atom63/ui-foundation`. Image, UIProvider and MediaLightbox compute the same styles as before.
  
  The slider rail and knob take their corners from two new track tokens, `--a63-track-rail-radius` and `--a63-track-knob-radius`: a pill by default, the control radius in the retro and terminal themes. Slider and the colour sliders now share one shape per theme, where the colour sliders used to draw their own square corners in retro and terminal. The colour sliders' inline colours are now `--color-slider-track`, `--color-slider-track-rtl` and `--color-slider-thumb` (were `--a63-color-slider-*`). MediaLightbox's view transition reads `--a63-motion-ease-emphasized` without a literal fallback.

### Patch Changes

- [#904](https://github.com/atom63/atom63-design-system/pull/904) [`a047c7b`](https://github.com/atom63/atom63-design-system/commit/a047c7b9b7204c440a1321c0c72182627fdaa9bc) Thanks [@atom63](https://github.com/atom63)! - Marquee is drawn from a recipe. Under reduced motion its tracks now stop and the strip scrolls on its own axis: before, the tracks kept animating and a horizontal strip clipped the content it was meant to let people scroll to.

- [#928](https://github.com/atom63/atom63-design-system/pull/928) [`8b99a97`](https://github.com/atom63/atom63-design-system/commit/8b99a977bbc403e95eeb641537f509b56c205459) Thanks [@atom63](https://github.com/atom63)! - Sidebar's `--sidebar-*` aliases (the fill, text, plate, edge and ring a caller may set) now have their defaults in the Sidebar recipe (`aliases`), and the generated sidebar.css declares them on the scopes the binding names: the wrapper, each UIProvider or Atom63Theme scope inside it, and the phone sheet. These are the same declarations as before, so Sidebar renders the same. Its golden cells now carry its colours, so a native renderer can draw them.

- [#900](https://github.com/atom63/atom63-design-system/pull/900) [`c0bbb76`](https://github.com/atom63/atom63-design-system/commit/c0bbb7694adbdea3fbc210200291026d872c0ac0) Thanks [@atom63](https://github.com/atom63)! - Sidebar is drawn from a recipe in `@atom63/design`. Its contract lists the hover, pressed, open, focus-visible, disabled and current states its rows draw, and its spec names the parts the recipe draws (the surface, the static column, the content plate beside an inset sidebar, group labels and actions, static rows, badges and nested lists). An outline row now shows its current, open and pressed states (they were hidden under the outline's page fill), and a current accent row keeps its accent wash while hovered.

- [#905](https://github.com/atom63/atom63-design-system/pull/905) [`73b43bc`](https://github.com/atom63/atom63-design-system/commit/73b43bc5d2275067150da0f49d800849eaae06d9) Thanks [@atom63](https://github.com/atom63)! - TextTicker's marquee variant is drawn from a recipe: which copy shows while the line scrolls, the edge fade and reduced motion. No computed style changes.
- Updated dependencies [[`2797376`](https://github.com/atom63/atom63-design-system/commit/2797376c8521708dac8dd11b5563aef726b369b7), [`1e99ed5`](https://github.com/atom63/atom63-design-system/commit/1e99ed52af9a3954e1b2b023a0b1f348e7329cc7), [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de), [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec), [`735ead1`](https://github.com/atom63/atom63-design-system/commit/735ead1f5e72fb99b574e0049c9905183c76d075), [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec), [`50b39f9`](https://github.com/atom63/atom63-design-system/commit/50b39f9f1e3172f3e733da8426fe3eb8e24cf6de), [`8ad684e`](https://github.com/atom63/atom63-design-system/commit/8ad684e2ada0cd183db894cfbb3bf16e417f661b), [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec), [`fcffbe4`](https://github.com/atom63/atom63-design-system/commit/fcffbe47f2b4f17643ecb6c5c76f972ad6096fb9), [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec), [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec), [`d9104b6`](https://github.com/atom63/atom63-design-system/commit/d9104b62dc06d85a4e38d4f2a76664310615403c), [`f0f1238`](https://github.com/atom63/atom63-design-system/commit/f0f1238899b3a4ae99db5ab8668da4fa9220a436), [`9520b2a`](https://github.com/atom63/atom63-design-system/commit/9520b2a581ee37ecda5e703a9dbf3241d67161e9), [`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614), [`c0bbb76`](https://github.com/atom63/atom63-design-system/commit/c0bbb7694adbdea3fbc210200291026d872c0ac0), [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15), [`5611d2c`](https://github.com/atom63/atom63-design-system/commit/5611d2cd067e2824f06a88f7ebec320b7036a0c2)]:
  - @atom63/ui-foundation@0.2.0-beta.38
  - @atom63/styles@0.1.0-beta.42

## 0.2.0-beta.57

### Patch Changes

- [#897](https://github.com/atom63/atom63-design-system/pull/897) [`c83ab51`](https://github.com/atom63/atom63-design-system/commit/c83ab517d596aaa17bf7f5e067652c560091a913) Thanks [@atom63](https://github.com/atom63)! - Autocomplete and Combobox now draw their fields with Input's chrome. `AutocompleteInput`, `ComboboxInput` and `ComboboxChips` render an InputGroup (`.a63-InputGroup`, Input's text field and in-field buttons), so Input's recipe draws them in every size and state, and they take Input's `variant` (`default`, `filled`, `plain`; contracts gain `variants` and `defaultVariant`). The visible changes: the disabled field fades to Input's 0.56 (was 0.64), hover strengthens the border on any pointer as Input's does, and the clear and trigger buttons are InputGroupButtons (icon-xs ghost buttons, named by `data-trigger-slot`). The autocomplete and combobox list now fades and scales in and out (the transition sat on an element Base UI never marks), and a Combobox chip on a `filled` field takes the control fill so it stays visible. An InputGroupButton keeps its quiet in-field look when a caller gives it its own `data-slot` (SearchField's clear lost it). The Autocomplete recipe keeps only the list's copy; Combobox's keeps the chips row, its text box and the chips.

- [#896](https://github.com/atom63/atom63-design-system/pull/896) [`18ff59b`](https://github.com/atom63/atom63-design-system/commit/18ff59bd7c349ead6185fe57108ef334cd6efcb7) Thanks [@atom63](https://github.com/atom63)! - Drawer is drawn from a recipe: the panel's surface, edge, frost, shadow and corners, the side
  drawer's width, the scrim, the grab handle, the header, body, footer, title and description. The
  header of a top or bottom drawer now sets at the start from the medium viewport up, as a side
  drawer's and a dialog's do; the rule that meant to do so never applied, because it weighed less
  than the centring rule. A cell at a viewport step reads the tokens at that width, so the golden
  cells hold the type scale's larger steps there.

- [#899](https://github.com/atom63/atom63-design-system/pull/899) [`68746a1`](https://github.com/atom63/atom63-design-system/commit/68746a1529ccade04b812d95ae6dbf10fe53a8bb) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu is drawn from a recipe in `@atom63/design`. Its contract lists the hover and focus-visible states its titles and links draw, and its spec names the title's chevron as a part. The narrow-screen viewport rule now stops below the small step (40rem) instead of including it, so a 640px screen gets the same row as every wider one.

- [#893](https://github.com/atom63/atom63-design-system/pull/893) [`adf0cab`](https://github.com/atom63/atom63-design-system/commit/adf0cabd2a244365f012fed70b27a2847bfafed9) Thanks [@atom63](https://github.com/atom63)! - The tarballs no longer carry files only the source tree uses. `@atom63/ui-react` stops packing the 83 `*.native.css` files (342 kB) whose rules are already generated into each component's stylesheet, and `@atom63/styles` stops packing its 107 browser tests and their helpers (395 kB). Nothing a consumer imports changes.

- [#891](https://github.com/atom63/atom63-design-system/pull/891) [`ee3523e`](https://github.com/atom63/atom63-design-system/commit/ee3523e6645f56e869f7cb0baed4db96dc87880b) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a viewport step: a rule's `when.viewport` holds from that width up, with the steps
  (`sm` 40rem, `md` 48rem, `lg`, `xl`, `2xl`) in `policies/viewports.json`, the widths the type scale
  and Tailwind already break at. Golden cells draw every cell again at each step a recipe names.
  LayeredScene is drawn from a recipe: its copy's spacing and its stage's width, margins, radius and
  shadow, wider from the medium viewport up. Its layout breakpoints now read the same 48rem step.

- [#895](https://github.com/atom63/atom63-design-system/pull/895) [`89892ce`](https://github.com/atom63/atom63-design-system/commit/89892ce6a678a978e4c4998e533df8b912cd92e7) Thanks [@atom63](https://github.com/atom63)! - ScrollableList: dragging no longer throws when the pointer cannot be captured (a pointer that has already lifted, or one a script dispatched); the drag still follows it, and the capture is released only when it was taken.

- [#898](https://github.com/atom63/atom63-design-system/pull/898) [`6c482d2`](https://github.com/atom63/atom63-design-system/commit/6c482d262115dfca1470f8aa57d090d6354a646f) Thanks [@atom63](https://github.com/atom63)! - Sheet is drawn from a recipe: the panel's overlay surface, frost, shadow and the hairline on the
  edge that faces the page, a side sheet's width, the inset card from the small viewport up, the
  scrim, the fade in and out, and the header, title, description, panel and footer. On a phone an
  inset sheet's default footer no longer rounds its lower corners: the card is square there, so the
  footer's veil left the panel's colour showing in its corners.
- Updated dependencies [[`c83ab51`](https://github.com/atom63/atom63-design-system/commit/c83ab517d596aaa17bf7f5e067652c560091a913), [`68746a1`](https://github.com/atom63/atom63-design-system/commit/68746a1529ccade04b812d95ae6dbf10fe53a8bb), [`adf0cab`](https://github.com/atom63/atom63-design-system/commit/adf0cabd2a244365f012fed70b27a2847bfafed9)]:
  - @atom63/ui-foundation@0.2.0-beta.37
  - @atom63/styles@0.1.0-beta.41

## 0.2.0-beta.56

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
- Updated dependencies [[`cb9302f`](https://github.com/atom63/atom63-design-system/commit/cb9302fe709c675b26a83d90110b6fb749d33faa), [`6aa9bc2`](https://github.com/atom63/atom63-design-system/commit/6aa9bc202ef955f261ad8d07fd4a9d7b3626b2b6), [`8a9f045`](https://github.com/atom63/atom63-design-system/commit/8a9f0455833704d56f398b229f2e03b9d6942abd), [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64), [`1d28a8d`](https://github.com/atom63/atom63-design-system/commit/1d28a8d8f0ed755fbf9dcb18361f440e43f36c5f)]:
  - @atom63/ui-foundation@0.2.0-beta.36
  - @atom63/styles@0.1.0-beta.40

## 0.2.0-beta.55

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

- [#869](https://github.com/atom63/atom63-design-system/pull/869) [`1051173`](https://github.com/atom63/atom63-design-system/commit/1051173f813b948615f04c113adfa5aa77391df8) Thanks [@atom63](https://github.com/atom63)! - A toned toast (`toast.success`, `toast.error`, …) now keeps the overlay fill and border of a neutral one and shows its tone in its icon and status word. The status tint is opt-in: `richColors` on the Toaster tints every toned toast, and `{ richColors: true }` in a toast's options tints that one, as in Sonner. Toaster's contract gains the `tints` list (`none`, `status`) and its recipe the `tint` axis; a binding axis may now map a recipe value to the value a library writes (`values`).

### Patch Changes

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - ArtPlate draws its surface, text, card radius, veil colour and strength, and content padding from a
  recipe. Its private `--a63-art-plate-veil-*` custom properties become the slots `--art-plate-veil`,
  `--art-plate-veil-color` and `--art-plate-veil-strength`, which clears four component values from
  the public `--a63-*` namespace. `--a63-art-plate-focus` and `--a63-art-plate-focus-mobile` are
  unchanged. No computed style changes.

- [#857](https://github.com/atom63/atom63-design-system/pull/857) [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb) Thanks [@atom63](https://github.com/atom63)! - A disabled Autocomplete or Combobox field's trigger and clear buttons no longer brighten under the pointer.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - ChatApproval draws its request, rows, icons and answer colour from a recipe; the spec names the header and
  the result icon, and the allowed state is drawn by the recipe. No computed style changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - ChatAttachment draws its chip, preview, name and type from a recipe; the spec names the list and the
  removable state. No computed style changes.

- [#866](https://github.com/atom63/atom63-design-system/pull/866) [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a) Thanks [@atom63](https://github.com/atom63)! - ChatSources draws its type, colours, trigger, row spacing, icon size and focus ring from a recipe.
  Its spec gains a `trigger-icon` part (the trigger's icon and fold indicator). No computed style
  changes.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Checkbox draws from a recipe in `packages/design`, like Radio: `checkbox.css` is generated, with its layout, target, hidden indicator, hover lean and reduced-motion state in `checkbox.native.css`. Its contract lists the `focus-visible` state it shows. Computed styles are unchanged.

- [#856](https://github.com/atom63/atom63-design-system/pull/856) [`5bb6438`](https://github.com/atom63/atom63-design-system/commit/5bb6438102a0fef5f6f3f84fa2035cda93b71f66) Thanks [@atom63](https://github.com/atom63)! - The springs and tweens components run in JavaScript (the media lightbox, Image, CopyButton, ConnectedPanel, Carousel, CreditsBlock, ImageCompare, PageTableOfContents and the hosted widget shell) are now design data in `@atom63/design`'s `motion/component-motion.json`, printed into each package as one generated module per component. Values that a motion token already held (the scrim and standard curves, the fast and normal durations) read the token. Every value is unchanged.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - A component that composes another may now carry a recipe of its own for what the composed one does not draw. Toolbar (its gaps), NumberField (its tabular figures and alignment, with a new external `stepless` state) and CopyButton (the success check, its stroke delay and the glyph scale) now draw from recipes; their stylesheets are generated. CopyButton's glyph now shrinks while pressed under a fine pointer, as its spec's state precedence says: before, the hover scale won over the press scale.

- [#868](https://github.com/atom63/atom63-design-system/pull/868) [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73) Thanks [@atom63](https://github.com/atom63)! - Drawer's `--a63-drawer-viewport-gutter` alias reads `--a63-drawer-gutter` with no fallback of its
  own: `@atom63/styles` always declares the gutter (6rem), so the value is unchanged.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - FeedbackState draws its spacing, sizes, icon tile and type from a recipe; the loading and error tiles are
  drawn by the recipe. Its private `--feedback-*` custom properties become the slots
  `--feedback-state-accent`, `--feedback-state-gap` and `--feedback-state-padding`. No computed style
  changes.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - FileDropzone draws its edge, padding, radius, type and every state from a recipe. No computed style
  changes.

- [#848](https://github.com/atom63/atom63-design-system/pull/848) [`18c0093`](https://github.com/atom63/atom63-design-system/commit/18c0093a07006b67e3d5758b94b013db5b8aa31d) Thanks [@atom63](https://github.com/atom63)! - Selected items in forced-colors mode now keep their text readable. Button, Command, Menu, NavigationMenu, PanelSettingButton, SegmentedControl, Steps, Table, Tabs, Toggle and ToggleGroup paint a selection as `Highlight` with `HighlightText`, and now set `forced-color-adjust: none` on it, so the browser no longer draws a Canvas backplate behind the text that hid it.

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

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Pagination spaces its row, pads previous and next, and sizes the ellipsis from a recipe. Its links stay
  Buttons, so the spec now says it composes Button. No computed style changes.

- [#865](https://github.com/atom63/atom63-design-system/pull/865) [`08bc10f`](https://github.com/atom63/atom63-design-system/commit/08bc10fe2b743b0ee2a1a29fbb42176edb968926) Thanks [@atom63](https://github.com/atom63)! - PanelSettingButton sets its outline Button's slots and its tile size from a recipe; the spec composes
  Button. No computed style changes.

- [#862](https://github.com/atom63/atom63-design-system/pull/862) [`1392272`](https://github.com/atom63/atom63-design-system/commit/13922724fdc9aa1e51a7f56e4affe2b31b14736b) Thanks [@atom63](https://github.com/atom63)! - Popover and Tooltip draw from recipes in `packages/design`: `popover.css` and `tooltip.css` are now generated, with their layout, handle behaviour and motion in `*.native.css`. The expression schema accepts the `start` and `padding-box` keywords. Tooltip's `instant` state is marked as drawn by structure (it only stops the transitions). Computed styles are unchanged in every theme and mode.

- [#867](https://github.com/atom63/atom63-design-system/pull/867) [`f460cfa`](https://github.com/atom63/atom63-design-system/commit/f460cfaf44d128dea465ad728c1b1e26b0a54331) Thanks [@atom63](https://github.com/atom63)! - Component-private custom properties no longer use the public `--a63-*` namespace: AppView's
  `--a63-app-view-inset-*`, PageTitle's `--a63-page-title-inset-top`, Toaster's
  `--a63-toast-icon-inset` and `--a63-toast-line-offset`, Prose's `--a63-prose-heading-gap`,
  TextTicker's `--a63-text-ticker-*` and Dialog's `--a63-dialog-panel-fade-*` drop the `a63-` prefix
  (Toaster's take its slot prefix, `--toaster-`). No consumer reads them and no computed style
  changes.
  Drawer's `--a63-drawer-closed-transform` and `--a63-drawer-translate-*` become
  `--drawer-content-closed-transform` and `--drawer-content-translate-*`.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Rating draws its stars from a recipe. The hover preview now shows only where a pointer can hover, so a
  tap on a touch screen no longer leaves a previewed score behind; computed styles are otherwise unchanged.

- [#864](https://github.com/atom63/atom63-design-system/pull/864) [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec) Thanks [@atom63](https://github.com/atom63)! - Resizable draws its handle from a recipe. A dragged handle now shows the primary hairline (it read the
  library's old `data-resize-handle-active` attribute, which react-resizable-panels 4 no longer sets), and a
  disabled handle keeps its subtle hairline and shows a not-allowed cursor on hover instead of lighting up.

- [#862](https://github.com/atom63/atom63-design-system/pull/862) [`1392272`](https://github.com/atom63/atom63-design-system/commit/13922724fdc9aa1e51a7f56e4affe2b31b14736b) Thanks [@atom63](https://github.com/atom63)! - Separator and Form draw from recipes in `packages/design` (`separator/recipe.json`, `form/recipe.json`): `separator.css` and `form.css` are now generated with their layout in `separator.native.css` and `form.native.css`. Computed styles are unchanged in every theme and mode.

- [#855](https://github.com/atom63/atom63-design-system/pull/855) [`d6dac94`](https://github.com/atom63/atom63-design-system/commit/d6dac941ed631db1e65c64f61788673718d8a11f) Thanks [@atom63](https://github.com/atom63)! - `ATOM63_OVERLAY_MOTION_EASE` and `ATOM63_OVERLAY_MOTION_DURATION_MS` now read the public overlay motion tokens (`MOTION_EASE.overlay`, `MOTION_DURATION_MS.overlay` from `@atom63/styles/motion`) instead of repeating their values. The values are unchanged.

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
- Updated dependencies [[`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be), [`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be), [`427ea4b`](https://github.com/atom63/atom63-design-system/commit/427ea4b5b0da030095bd4be7374a0a68af1e37be), [`5c096ca`](https://github.com/atom63/atom63-design-system/commit/5c096cac4209e415900e0e9ef4e9c27c33a16876), [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb), [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155), [`857af1d`](https://github.com/atom63/atom63-design-system/commit/857af1dae6848378e8960f648d7b50af87fde0a3), [`fd94745`](https://github.com/atom63/atom63-design-system/commit/fd94745d94981653cc22c6005629eda3f1ec4aee), [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73), [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec), [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73), [`26fe3ed`](https://github.com/atom63/atom63-design-system/commit/26fe3edfc03967c94ee6b41c18388ffdf8abcb7a), [`476a11c`](https://github.com/atom63/atom63-design-system/commit/476a11cb745ace3f90b339cf1a3066e30a5663ec), [`5bd6096`](https://github.com/atom63/atom63-design-system/commit/5bd6096a8eb229d523404b1f0dc19801f3af00ea), [`73bbc1a`](https://github.com/atom63/atom63-design-system/commit/73bbc1ae2b5c73f01bdc6bb6eaa913cdcaaaf155), [`0dd24eb`](https://github.com/atom63/atom63-design-system/commit/0dd24eb2c0e958be498437e6f324728452940df3), [`2b26126`](https://github.com/atom63/atom63-design-system/commit/2b261260b08c516cbbcffb986fa53f129990cbf9), [`77b2aa1`](https://github.com/atom63/atom63-design-system/commit/77b2aa1026d3774e8611a09e0ef283939ec9bfd7), [`1051173`](https://github.com/atom63/atom63-design-system/commit/1051173f813b948615f04c113adfa5aa77391df8), [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62), [`0374597`](https://github.com/atom63/atom63-design-system/commit/037459787c5068749a1eff386095475a3ed31a8c)]:
  - @atom63/ui-foundation@0.2.0-beta.35
  - @atom63/styles@0.1.0-beta.39

## 0.2.0-beta.54

### Patch Changes

- [#836](https://github.com/atom63/atom63-design-system/pull/836) [`a4dee6c`](https://github.com/atom63/atom63-design-system/commit/a4dee6c87d7408ca8a90d7bc49b2ff631c941325) Thanks [@atom63](https://github.com/atom63)! - AlertDialog takes a `container`: the alert dialog renders into that element and covers only it, traps focus in the popup, and leaves the page scrolling and in reach (so the popup no longer claims `aria-modal`, and it does not stick to the bottom on a phone). A confirmation that belongs to one region, such as a chat panel, no longer needs a hand-built popup around the AlertDialog parts.
  
  A new `part-within-root` rule in `@atom63/eslint-plugin` reports a part placed outside the root its recipe styles it under, such as an `AlertDialogHeader` inside a hand-built `DialogPrimitive.Popup` or a `CardTitle` inside a `DialogPopup`. Since beta.45 the recipes style parts only inside their root's class, so such a part renders unstyled. It is on in `recommended`.
- Updated dependencies [[`a4dee6c`](https://github.com/atom63/atom63-design-system/commit/a4dee6c87d7408ca8a90d7bc49b2ff631c941325)]:
  - @atom63/ui-foundation@0.2.0-beta.34

## 0.2.0-beta.53

### Patch Changes

- [#835](https://github.com/atom63/atom63-design-system/pull/835) [`d80ff86`](https://github.com/atom63/atom63-design-system/commit/d80ff868951bcb1cdd09c5238abc4f9279d7f654) Thanks [@atom63](https://github.com/atom63)! - `Image` shows the system `Skeleton` (its own fill and shimmer, with the container's corner) while a picture loads, in place of a `bg-muted` pulse that could not be seen on a muted card. The `MediaLightbox` thumbnail strip pads its scroll box so the active thumbnail's ring and the focus outline are no longer clipped at the strip's edges.

- [#823](https://github.com/atom63/atom63-design-system/pull/823) [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c) Thanks [@atom63](https://github.com/atom63)! - Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.

- [#826](https://github.com/atom63/atom63-design-system/pull/826) [`6b40e80`](https://github.com/atom63/atom63-design-system/commit/6b40e800f328866d47e60417bd3c2ee36c4b2765) Thanks [@atom63](https://github.com/atom63)! - NavigationMenu reads the public motion tokens `--a63-motion-duration-normal` and `--a63-motion-duration-fast` instead of the primitive `--duration-*` values they alias (same values). Ten overlay components (Popover, Tooltip, HoverCard, PreviewCard, Menu, ContextMenu, Menubar, NavigationMenu, Sheet, Drawer) now have a design spec, with new tests for HoverCard, PreviewCard, Sheet and Drawer opening, focus and dismissal.

- [#826](https://github.com/atom63/atom63-design-system/pull/826) [`6b40e80`](https://github.com/atom63/atom63-design-system/commit/6b40e800f328866d47e60417bd3c2ee36c4b2765) Thanks [@atom63](https://github.com/atom63)! - ArtPlate sets its drift animation's duration to `auto` explicitly, so the scroll timeline drives it in every engine; new outcome tests cover Checkbox, Rating, MediaTile, ConnectedPanel, PanelSettingButton and Resizable.

- [#829](https://github.com/atom63/atom63-design-system/pull/829) [`eb92974`](https://github.com/atom63/atom63-design-system/commit/eb929746f46f7fb3c149582abb452a40f61e30cb) Thanks [@atom63](https://github.com/atom63)! - ScrollArea's thumb keeps its 8px width on a touch screen. Touch used to widen the thumb it draws to 12px; it now widens only where the thumb answers a drag, with a clear 2px band past each long edge, following the 2026-12-14 decision that the input adds hit area and never visual size.

- [#832](https://github.com/atom63/atom63-design-system/pull/832) [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346) Thanks [@atom63](https://github.com/atom63)! - Themes come from a registry of folders: each theme is `packages/design/tokens/themes/<id>/` (`theme.json` with its name, summary, default and mode split; `theme.resolver.json`; `theme.native.css`), and every list of themes is generated from those folders. `@atom63/ui-foundation` exports `themeRegistry`, `themeIds` and `defaultThemeId`, which set the `theme` personalization axis; `THEME_OPTIONS` in `@atom63/ui-react/theme` and the starter's theme picker read their labels from it. `@atom63/styles` generates `./themes` and the `./themes/<id>` exports from the folders; `./themes` now imports retro before terminal (the registry order). No theme's values change.

- [#833](https://github.com/atom63/atom63-design-system/pull/833) [`7854f2a`](https://github.com/atom63/atom63-design-system/commit/7854f2a3b7fa6385db624b7c73ce40e901f85546) Thanks [@atom63](https://github.com/atom63)! - Every control answers a 44 × 44 press on touch while drawing at its design-language size: Tabs,
  Menubar, NavigationMenu, Calendar, Carousel, ChatSteps, PageTitle's back link, HoverCard's trigger,
  Sidebar rows and the OTP field gain a touch hit area; ButtonGroup members, Marquee and Sidebar rows
  clip only along their run; Collapsible clips only while its height animates; InputGroup and
  Autocomplete move focus to the field from a press on their box. Tabs and Menubar now scroll in a
  wrapper (`data-slot="tabs-scroller"`, `"menubar-scroller"`) so the bar itself does not clip, which
  also shows the Tabs underline bar at its full 2px.
- Updated dependencies [[`eb92974`](https://github.com/atom63/atom63-design-system/commit/eb929746f46f7fb3c149582abb452a40f61e30cb), [`e15c181`](https://github.com/atom63/atom63-design-system/commit/e15c1811a6c675843b616d834f639f903b037226), [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c), [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346), [`a599a84`](https://github.com/atom63/atom63-design-system/commit/a599a84033188d062bd8a2d612f4c12c9d64f9ba)]:
  - @atom63/styles@0.1.0-beta.38
  - @atom63/ui-foundation@0.2.0-beta.33

## 0.2.0-beta.52

### Minor Changes

- [#819](https://github.com/atom63/atom63-design-system/pull/819) [`6c3ab29`](https://github.com/atom63/atom63-design-system/commit/6c3ab2980d17e51dcf2e234045bdae996a37d409) Thanks [@atom63](https://github.com/atom63)! - `PopoverContent` and `DropdownMenuContent` take `collisionAvoidance`, passed to the Base UI positioner:
  `{ side: 'none' }` keeps the side you set instead of flipping it when the popup nears the viewport edge.

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Add the panel personalization axis: `data-a63-panel="solid"` (the default) or `"translucent"`. Translucent makes the panel and overlay fills 80% opaque and blurs what shows through them (`--a63-surface-opacity`, `--a63-panel-backdrop`); a theme with its own surface material (aqua, terminal) keeps it on either value. `applyPersonalization` stamps the attribute, `parsePersonalization` reads it, `PANEL_OPTIONS` lists the values and the appearance panel shows a Panels choice when the controller has `setPanel`. `PersonalizationState.panel` and `setPanel` are optional, so existing controllers keep type-checking. The token manifest now types backdrop tokens as `blur`, not `color`.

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

### Patch Changes

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Headings balance their lines and running text avoids one-word last lines by default (`text-wrap: balance` on `h1`–`h6`, `pretty` on paragraphs, list items, definitions, quotes and captions, at zero specificity), and `Table` sets tabular figures ([#811](https://github.com/ATOM63/atom63-design-system/issues/811)).

- [#808](https://github.com/atom63/atom63-design-system/pull/808) [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756) Thanks [@atom63](https://github.com/atom63)! - Text roles carry tracking and a medium weight. Every role has `--a63-type-<role>-letter-spacing` (0 for labels and running text, −0.01em at `headline` to −0.03em at `large-title`, after the Geist type system) and `--a63-type-<role>-font-weight-medium` (500); the `text-<role>` utilities now set tracking with the size, and `text-<role>-medium` sets the medium weight ([#809](https://github.com/ATOM63/atom63-design-system/issues/809), [#810](https://github.com/ATOM63/atom63-design-system/issues/810)). Components that drew labels at a literal 500 read `--font-weight-medium` instead; nothing renders differently.
- Updated dependencies [[`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`df02413`](https://github.com/atom63/atom63-design-system/commit/df024139fe0b23ca6eab66d8af4106bb5503edb0), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756)]:
  - @atom63/styles@0.1.0-beta.37
  - @atom63/ui-foundation@0.2.0-beta.32

## 0.2.0-beta.51

### Minor Changes

- [#786](https://github.com/atom63/atom63-design-system/pull/786) [`818fca7`](https://github.com/atom63/atom63-design-system/commit/818fca7702d81599edf794643915618e740e95a7) Thanks [@atom63](https://github.com/atom63)! - Frame is now a well: the tray draws the one edge and its panels separate from it by fill. `Frame` `border` defaults to `off` (was `strong`), a `FramePanel` no longer inherits the tray's ring (it takes one only from its own `border`), and panels drop the outer surface shadow. This removes the nested outlines and stacked panel edges the runtime `one-boundary` and `nested-outline` checks found. Pass `border="subtle"` or `"strong"` to ring a tray or a panel explicitly.

### Patch Changes

- Updated dependencies [[`818fca7`](https://github.com/atom63/atom63-design-system/commit/818fca7702d81599edf794643915618e740e95a7), [`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11), [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775), [`7d3c65e`](https://github.com/atom63/atom63-design-system/commit/7d3c65e18b433092a718c9eff92e8a6808b02030), [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed)]:
  - @atom63/ui-foundation@0.2.0-beta.31
  - @atom63/styles@0.1.0-beta.36

## 0.2.0-beta.50

### Patch Changes

- [#774](https://github.com/atom63/atom63-design-system/pull/774) [`60e3aa9`](https://github.com/atom63/atom63-design-system/commit/60e3aa9be257c975effc95e869ef1a5217fd9f42) Thanks [@atom63](https://github.com/atom63)! - Command's look (the palette, its scrim, field, result tray, rows, group labels, separators, shortcuts and footer) now comes from a recipe in the design source, with golden cells for every look. Nothing renders differently.
- Updated dependencies [[`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd)]:
  - @atom63/styles@0.1.0-beta.35

## 0.2.0-beta.49

### Patch Changes

- [#771](https://github.com/atom63/atom63-design-system/pull/771) [`a6535b1`](https://github.com/atom63/atom63-design-system/commit/a6535b17358def2720ce655129a496b7f5ab2d2d) Thanks [@atom63](https://github.com/atom63)! - Select's option geometry (row height, gap, end padding and check column) and a default toast's frame (subhead size, padding, item-step gap) and message weight now come from their recipes in the design source. Nothing renders differently.

## 0.2.0-beta.48

### Patch Changes

- Updated dependencies [[`7dbf68f`](https://github.com/atom63/atom63-design-system/commit/7dbf68fc90e96443eb0e5213fb1c624d16896f43)]:
  - @atom63/ui-foundation@0.2.0-beta.30

## 0.2.0-beta.47

### Minor Changes

- [#765](https://github.com/atom63/atom63-design-system/pull/765) [`16fa569`](https://github.com/atom63/atom63-design-system/commit/16fa5692dc0d117615b0ae0528fd74e5872f7473) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-status-edge` (35%), how much of a status colour a status surface mixes into its subtle border. A success, error, warning or info toast and its close button now use it, so their border carries the status colour.

### Patch Changes

- [#764](https://github.com/atom63/atom63-design-system/pull/764) [`483f00b`](https://github.com/atom63/atom63-design-system/commit/483f00be95d977b1371414753d05b0b1df2e7aa5) Thanks [@atom63](https://github.com/atom63)! - `Select` and `DropdownMenu` report each open change once. A press outside an open select or menu reported its close twice in a browser (`outside-press`, then `focus-out`); `onOpenChange` now hears it once. `Select` is now a component of its own around Base UI's root, with the same props.
- Updated dependencies [[`16fa569`](https://github.com/atom63/atom63-design-system/commit/16fa5692dc0d117615b0ae0528fd74e5872f7473)]:
  - @atom63/styles@0.1.0-beta.34

## 0.2.0-beta.46

### Minor Changes

- [#748](https://github.com/atom63/atom63-design-system/pull/748) [`8cc8ca5`](https://github.com/atom63/atom63-design-system/commit/8cc8ca5b68570a8a74651c2c8b6b05ac16d0e2bc) Thanks [@atom63](https://github.com/atom63)! - Add `edge` to Button and `variant="ghost"` to SelectTrigger.
  
  - `edge="start" | "end" | "both"` pulls a Button out by its own inline padding (for an icon size, the space around its icon), so a ghost or link button's ink meets its container's inset instead of its hover box. Consumers no longer hand-roll negative margins for it. The contract lists the values as `buttonEdges` (`ButtonEdge`).
  - `variant="ghost"` draws a SelectTrigger with no fill, edge or shadow at rest and a ghost button's fill on hover, for a trigger that stands in a title or a breadcrumb (`size="lg"` for a title). The contract lists `selectVariants` (`SelectVariant`), default `default`.
  
  Both are recipe rules, so the golden cells carry their values for every renderer.

- [#759](https://github.com/atom63/atom63-design-system/pull/759) [`ef2e0cd`](https://github.com/atom63/atom63-design-system/commit/ef2e0cd6c326e7b2381e94b6efe849ca3919accc) Thanks [@atom63](https://github.com/atom63)! - Toast: a success, error, warning or info toast now lays its status colour over the overlay fill, and so does its close button; a neutral or loading toast keeps the overlay fill. The amount is the new `--a63-status-tint` token (10%), the same in every mode, for any status surface laid over a fill.

### Patch Changes

- [#752](https://github.com/atom63/atom63-design-system/pull/752) [`25d405f`](https://github.com/atom63/atom63-design-system/commit/25d405f22d9841c4aea5e9e3fca5337f47f484cc) Thanks [@atom63](https://github.com/atom63)! - The stylesheets of ChatComposer, ChatConversation, ChatSteps, ChatSuggestions and ChatTypingIndicator are now generated from their recipes in `packages/design` (ADR 0010), which finishes moving every component with a recipe off hand-written CSS. They draw the same: no computed-style difference in any look, state or layout. The ChatSteps contract lists the trigger's `hover` and `focus-visible` states, and the ChatComposer contract lists `multiline`, the inline composer whose text has wrapped.

- [#761](https://github.com/atom63/atom63-design-system/pull/761) [`f9032e0`](https://github.com/atom63/atom63-design-system/commit/f9032e0ebfd972ae34e0b9bfebe53f21ebcf20d7) Thanks [@atom63](https://github.com/atom63)! - Label, Kbd, Breadcrumb, PropertyRow, ScrollArea, AppView and Collapsible now draw from recipes in `packages/design`, with golden cells for every look. Their computed styles are unchanged.

- [#745](https://github.com/atom63/atom63-design-system/pull/745) [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947) Thanks [@atom63](https://github.com/atom63)! - Three component motions that used hand-written durations now read motion tokens: `--a63-motion-disclosure-duration` (200ms, Accordion's panel and indicator), `--a63-motion-spinner-duration` (800ms, LoadMoreTrigger's spinner) and `--a63-motion-progress-sweep-duration` (1000ms, Progress's indeterminate sweep). The values are unchanged, and each drops to 0ms under reduced motion. The shadcn bridge defines them too. Accordion's and LoadMoreTrigger's contracts name the tokens.

- [#748](https://github.com/atom63/atom63-design-system/pull/748) [`8cc8ca5`](https://github.com/atom63/atom63-design-system/commit/8cc8ca5b68570a8a74651c2c8b6b05ac16d0e2bc) Thanks [@atom63](https://github.com/atom63)! - Button, Toggle and Item take their control face and weight from their recipes, and Slider's and Switch's thumb paint (fill, edge and shadow) moved from their native stylesheets into their recipes, so the golden cells carry them. No computed style changes.

- [#755](https://github.com/atom63/atom63-design-system/pull/755) [`0ad5e94`](https://github.com/atom63/atom63-design-system/commit/0ad5e94b7bcd880a61b1daf1a22428ef6cd24fab) Thanks [@atom63](https://github.com/atom63)! - Tabs select as the arrow keys move focus (automatic activation, the WAI-ARIA APG recommendation when panels show without delay). Pass `activateOnFocus={false}` to `TabsList` to keep manual activation, where Enter or Space selects the focused tab, for panels that are slow or expensive to show. The Tabs contract's accessibility option `activation` is now `automatic`.

- [#749](https://github.com/atom63/atom63-design-system/pull/749) [`2f75c9d`](https://github.com/atom63/atom63-design-system/commit/2f75c9d53873f3bb977e9f00e4a0822d54ecb311) Thanks [@atom63](https://github.com/atom63)! - Toast: the icon, the text and a button beside it are now spaced by `--a63-spacing-item` (8px), as in Alert. They were 10px from the icon and 6px to the button, Sonner's defaults.

- [#745](https://github.com/atom63/atom63-design-system/pull/745) [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947) Thanks [@atom63](https://github.com/atom63)! - Note for 0.2.0-beta.45, whose changelog left this out: `UILabels` gained two required fields, `jumpToLatest` (ChatConversation's button that scrolls back to the newest turn) and `suggestions` (the ChatSuggestions group). `UIProvider labels` takes a partial set, so passing labels there needs no change; code that builds a complete `UILabels` object of its own (a translation typed as `UILabels`) must add both, or spread `defaultUILabels` first.
- Updated dependencies [[`25d405f`](https://github.com/atom63/atom63-design-system/commit/25d405f22d9841c4aea5e9e3fca5337f47f484cc), [`8cc8ca5`](https://github.com/atom63/atom63-design-system/commit/8cc8ca5b68570a8a74651c2c8b6b05ac16d0e2bc), [`aadc555`](https://github.com/atom63/atom63-design-system/commit/aadc555b2444cc5d14d7bf1ac12d87f122ccc60c), [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947), [`ef2e0cd`](https://github.com/atom63/atom63-design-system/commit/ef2e0cd6c326e7b2381e94b6efe849ca3919accc), [`0ad5e94`](https://github.com/atom63/atom63-design-system/commit/0ad5e94b7bcd880a61b1daf1a22428ef6cd24fab)]:
  - @atom63/ui-foundation@0.2.0-beta.29
  - @atom63/styles@0.1.0-beta.33

## 0.2.0-beta.45

### Patch Changes

- [#714](https://github.com/atom63/atom63-design-system/pull/714) [`650a4cb`](https://github.com/atom63/atom63-design-system/commit/650a4cb154ff2417cc260f16cbdb89b6f3546bf0) Thanks [@atom63](https://github.com/atom63)! - Accordion's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). Its translucent trigger fills (hover and open, where a theme does not set its own) now mix with `transparent` in oklab instead of oklch, which removes Chromium's faint red cast in terminal dark; nothing else draws differently. Accordion's contract now lists `hover` among its states: a trigger takes the trigger hover fill under a pointer.
  
  Accordion now keeps its `a63-Accordion` root class when it is given a `className` (the MDX `Accordion` block passes one), so its recipe rules, which are scoped to the root, reach its triggers there too.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - AlertDialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. Its transparent mixes (the media chip's tint and hairline, the default footer's band) now mix in oklab instead of oklch, which keeps their hue in Chromium. AlertDialog's contract now lists `starting` and `ending` among its states: the popup and backdrop are transparent while they enter and leave.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Avatar's stylesheet is now generated from its design recipe (`packages/design/components/avatar/recipe.json`) and `avatar.native.css`. Its computed styles are unchanged, except that a hue fallback's background is one layer on the page surface colour where it used to be two (the second an empty layer), which paints the same.

- [#736](https://github.com/atom63/atom63-design-system/pull/736) [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd) Thanks [@atom63](https://github.com/atom63)! - Calendar's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the cell size, caption, nav buttons, caption dropdown, weekdays and each date in every state (hover, focus, today, selected, the range ends and middle, outside, disabled). The structure (the month layout, the caption row and nav, the cell grid, the native select, the day button's box, the today dot's box, motion) stays hand-written in `calendar.native.css`. The private `--cell-size` property is renamed `--calendar-cell-size`; computed styles are unchanged.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Card's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the surface per variant and padding, the lifted edge and shadow on hover and focus, the ghost wash, the header, label, media frame, scrim, content, title, description, tags, footer, cursor label and link wrapper. The structure (layout, the lift's translation and stacking, the wash's scale, overlay positions, line clamps, the padding a wide card steps up to, the media zoom and reduced motion) stays hand-written in `card.native.css`. Its private custom properties are renamed `--card-radius` and `--card-pad`; computed styles are unchanged.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Carousel's stylesheet is now generated from its design recipe (`packages/design/components/carousel/recipe.json`) and `carousel.native.css`, with no change to its computed styles. Carousel's contract lists a `current` state, the page dot of the slide that shows.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Dialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. The default footer's muted band now mixes with `transparent` in oklab instead of oklch, which keeps the surface's hue in Chromium. Dialog's contract now lists `hover` and `pressed` among its states: the close button takes the control hover fill under a pointer and while pressed.

- [#736](https://github.com/atom63/atom63-design-system/pull/736) [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd) Thanks [@atom63](https://github.com/atom63)! - The shared menu stylesheet (DropdownMenu, ContextMenu, Menubar, Select's and Autocomplete's panels and rows) is now generated from DropdownMenu's recipe in `packages/design` (ADR 0010): the panel's overlay paint, the rows' geometry and type, the neutral and accent highlight, the destructive and disabled rows, the label, separator, shortcut, indicator and submenu arrow. The structure (layout, the popup's motion, inset rows, the keyboard focus ring, right-to-left chevrons, reduced motion and forced colours) stays hand-written in `menu.native.css`. The DropdownMenu contract now lists the `tones` its content takes (from the menu contract). Computed styles are unchanged.

- [#736](https://github.com/atom63/atom63-design-system/pull/736) [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd) Thanks [@atom63](https://github.com/atom63)! - Input's and InputGroup's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the shared recessed-field box per variant and size, in every state, and the group's addons and text. The structure (layout, the tap floor, the text field, placeholder, autofill and type polish, the unstyled form, the group's addon and block layout, the in-field button, side surfaces and reduced motion) stays hand-written in `input.native.css`. Its private custom properties are renamed `--input-*`; a composing component still sets the radius with `--field-radius` (ChatComposer does). Computed styles are unchanged, except that a filled Input marked invalid on its text field (`aria-invalid`) now takes the danger focus border while focused, as one marked on its box does.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Item's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the row's chrome per variant, size, tone and state, its media, title, meta, description and bands, and the inset group's card, caption and note. The structure (layout, the inset group's joined rows and dividers, row heights, the stretched title link, the unread mark, side-surface and menu rows, forced colours) stays hand-written in `item.native.css`. Its computed styles are unchanged except where a row's title is a stretched link: its hover and focus now weigh the same as a row's own, so a selected row keeps its selected fill under the pointer, and a focused one draws the same ring as a focused row (the half-strength outline; the variant keeps its edge colour).

- [#740](https://github.com/atom63/atom63-design-system/pull/740) [`bfd3639`](https://github.com/atom63/atom63-design-system/commit/bfd3639ab9135dcf76c5d99060c457b260550a76) Thanks [@atom63](https://github.com/atom63)! - Progress's fill and Tabs' panel entrance now read the public motion tokens `--a63-motion-duration-slow` and `--a63-motion-duration-normal` instead of the internal primitives `--duration-slow` and `--duration-normal`. The values are the same (500ms and 250ms), so nothing moves differently; a theme that retunes the public durations now reaches them too. Progress's contract names the public token.
  
  The shadcn bridge (`compat/a63-from-shadcn.css`) now defines `--a63-motion-duration-slow` (500ms, 0ms under reduced motion), which Progress reads.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - Textarea's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. Its private custom properties are renamed from `--field-*` to `--textarea-*` (`--textarea-background`, `--textarea-border`, `--textarea-radius`, …), the prefix every recipe slot takes.

- [#736](https://github.com/atom63/atom63-design-system/pull/736) [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd) Thanks [@atom63](https://github.com/atom63)! - Toaster's look is now generated from its recipe in `packages/design` (ADR 0010). Each toast carries `a63-Toast a63-Toast--<variant>`; its fill, edge, text colour and corner are `--toaster-*` slots in `toaster.css` that feed Sonner's `--normal-*` and `--border-radius` on the toast (no longer inline on the host); the status icon colours, the description, cancel, close button and action are recipe rules (with `!important` where Sonner's unlayered sheet paints them); and the toast's overlay contract or pill geometry at rest comes from the generated `toaster-style.ts` as its inline style, as before. The app font moves from the host to each toast. `toastOptions.style` still overrides the inline style.

- [#733](https://github.com/atom63/atom63-design-system/pull/733) [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0) Thanks [@atom63](https://github.com/atom63)! - ToggleGroup's stylesheet is now generated from its design recipe (`packages/design/components/toggle-group/recipe.json`) and `toggle-group.native.css`, with no change to its computed styles. The welded corners and seams of a segmented bar now apply only to the `segmented` variant, which the pills and ghost variants used to undo.
- Updated dependencies [[`650a4cb`](https://github.com/atom63/atom63-design-system/commit/650a4cb154ff2417cc260f16cbdb89b6f3546bf0), [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0), [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0), [`848963b`](https://github.com/atom63/atom63-design-system/commit/848963b0f2da5e23259fc1d9c1c0b4948f514a3a), [`51b8c71`](https://github.com/atom63/atom63-design-system/commit/51b8c712e776ccc3bdf8c8baad3a2d3cdb797d5a), [`7e60e9b`](https://github.com/atom63/atom63-design-system/commit/7e60e9b8c3d23b0638ddc81e8758fedc906561c0), [`e6f682e`](https://github.com/atom63/atom63-design-system/commit/e6f682e3a8dd0b8c25e9bab7b58754db2010d6cd), [`bfd3639`](https://github.com/atom63/atom63-design-system/commit/bfd3639ab9135dcf76c5d99060c457b260550a76)]:
  - @atom63/ui-foundation@0.2.0-beta.28
  - @atom63/styles@0.1.0-beta.32

## 0.2.0-beta.44

### Minor Changes

- [#713](https://github.com/atom63/atom63-design-system/pull/713) [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20) Thanks [@atom63](https://github.com/atom63)! - Add ChatConversation, the scrolling viewport of an assistant chat: it follows the newest turn as a reply streams in, stops following when the reader scrolls up, and then shows a jump-to-latest button. `useChatAutoScroll` gives the same behaviour to a scroll container of your own.

- [#713](https://github.com/atom63/atom63-design-system/pull/713) [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20) Thanks [@atom63](https://github.com/atom63)! - Add ChatSuggestions. ChatSuggestions offers a few prompts the reader can send with one press, usually in an empty conversation above the ChatComposer.

- [#713](https://github.com/atom63/atom63-design-system/pull/713) [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20) Thanks [@atom63](https://github.com/atom63)! - ChatComposer stops a submitted or streaming reply on Escape, and takes `recallValue`: Up arrow in an empty field brings it back (usually the reader's last message) to edit and send again. `UIProvider labels` gains `jumpToLatest` and `suggestions`, the words ChatConversation and ChatSuggestions add.

### Patch Changes

- [#727](https://github.com/atom63/atom63-design-system/pull/727) [`beb5162`](https://github.com/atom63/atom63-design-system/commit/beb51628cc1eef2ebc6db88e8ae453efa9316763) Thanks [@atom63](https://github.com/atom63)! - ChatMessage's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference across every role and appearance, with and without an avatar and an error, in every look. The duplicate error and actions rules the hand-written stylesheet carried are gone.
- Updated dependencies [[`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20), [`8b12fb5`](https://github.com/atom63/atom63-design-system/commit/8b12fb50ae5c6b50d3c9a99b99d50aaba0db3a20), [`207a06b`](https://github.com/atom63/atom63-design-system/commit/207a06be3ce7907a2bbb54942fd6912a71c168d5)]:
  - @atom63/ui-foundation@0.2.0-beta.27
  - @atom63/styles@0.1.0-beta.31

## 0.2.0-beta.43

### Patch Changes

- [#717](https://github.com/atom63/atom63-design-system/pull/717) [`b17c797`](https://github.com/atom63/atom63-design-system/commit/b17c797fc5c5d606643b4d4a3860fa5579e7d367) Thanks [@atom63](https://github.com/atom63)! - Toaster: a toast's action and cancel buttons take the control radius in place of Sonner's fixed 4px, so square themes square them too.
- Updated dependencies [[`4dc19b9`](https://github.com/atom63/atom63-design-system/commit/4dc19b9531ac9434622b91256952e8cce26196b4)]:
  - @atom63/styles@0.1.0-beta.30

## 0.2.0-beta.42

### Patch Changes

- [#689](https://github.com/atom63/atom63-design-system/pull/689) [`427703c`](https://github.com/atom63/atom63-design-system/commit/427703cade9e2c206064323a79ef1646b02a9803) Thanks [@atom63](https://github.com/atom63)! - Badge's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference across every variant, size and state in every look.

- [#689](https://github.com/atom63/atom63-design-system/pull/689) [`427703c`](https://github.com/atom63/atom63-design-system/commit/427703cade9e2c206064323a79ef1646b02a9803) Thanks [@atom63](https://github.com/atom63)! - DestinationLink's and Amount's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). They draw the same: no computed-style difference in every variant, tone, size, fraction placement and state, in every look. DestinationLink's contract now lists the `hover` state its recipe draws (`destinationLinkStates` is `rest`, `hover`, `focus-visible`).

- [#695](https://github.com/atom63/atom63-design-system/pull/695) [`1bc343b`](https://github.com/atom63/atom63-design-system/commit/1bc343b2b267da26158d799a23ea82e665435539) Thanks [@atom63](https://github.com/atom63)! - Empty's and Alert's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). Their translucent fills now mix with `transparent` in oklab instead of oklch. Chromium dropped the hue of a nested mix in oklch and painted it with hue 0, which gave a faint red cast. Where the fill came out reddish, it now keeps the surface's own hue: Empty's block in the aqua and terminal-dark themes, and Alert's hovered action in terminal dark. Nothing else draws differently.

- [#700](https://github.com/atom63/atom63-design-system/pull/700) [`8a2f09b`](https://github.com/atom63/atom63-design-system/commit/8a2f09b2e3870bd7c43d765dca9c5c276d8f1306) Thanks [@atom63](https://github.com/atom63)! - Field's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same as before.

- [#693](https://github.com/atom63/atom63-design-system/pull/693) [`63b8c02`](https://github.com/atom63/atom63-design-system/commit/63b8c02a6b50cf3268f5188ffabb5f809149687c) Thanks [@atom63](https://github.com/atom63)! - Message's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference across every direction and position in every look.

- [#691](https://github.com/atom63/atom63-design-system/pull/691) [`38c2699`](https://github.com/atom63/atom63-design-system/commit/38c26999af51bf94306c7789177193784c1f0ace) Thanks [@atom63](https://github.com/atom63)! - PageTitle's, LoadMoreTrigger's and TabBar's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). They draw the same: no computed-style difference in every display, variant, tone and state, in every look. LoadMoreTrigger's accent custom property is now `--load-more-trigger-accent` (was `--load-more-accent`), and its colour follows the row's `data-state`.

- [#689](https://github.com/atom63/atom63-design-system/pull/689) [`427703c`](https://github.com/atom63/atom63-design-system/commit/427703cade9e2c206064323a79ef1646b02a9803) Thanks [@atom63](https://github.com/atom63)! - Progress's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference in every tone, value tone and state, under reduced motion and forced colours, in every look.

- [#694](https://github.com/atom63/atom63-design-system/pull/694) [`50b6232`](https://github.com/atom63/atom63-design-system/commit/50b62326f267f0d835aae0cd92ab30f326da147e) Thanks [@atom63](https://github.com/atom63)! - SegmentedControl's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It looks the same in every size, variant, tone and state in every look, with one fix: under forced colours, a hovered selected segment now keeps the system selection text colour on its plate. Before, its text turned to the hover colour. The private custom properties `--segment-*` are now `--segmented-control-*`. The plate's measured `--segment-indicator-*` keep their names.

- [#705](https://github.com/atom63/atom63-design-system/pull/705) [`e6ed6cb`](https://github.com/atom63/atom63-design-system/commit/e6ed6cbe9e54fd78a6fee21842d6324b217ae353) Thanks [@atom63](https://github.com/atom63)! - Select's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same as before. Select's contract now lists `hover` among its states, as Input's does: the trigger's border strengthens under a pointer.

- [#688](https://github.com/atom63/atom63-design-system/pull/688) [`b42db6f`](https://github.com/atom63/atom63-design-system/commit/b42db6fd45eb5ab82928a1d7568c6dc316e0f86d) Thanks [@atom63](https://github.com/atom63)! - Slider's and Skeleton's stylesheets are now generated from their recipes in `packages/design` (ADR 0010, Phase 4): `slider.css` and `skeleton.css` are printed from `components/<name>/recipe.json`, the web binding `<name>.binding.json` and the native structure `<name>.native.css`. Computed styles are unchanged for every tone, orientation, shape and state, and for the appearance panel's colour sliders.

- [#692](https://github.com/atom63/atom63-design-system/pull/692) [`4c60a27`](https://github.com/atom63/atom63-design-system/commit/4c60a27d6a2257b979c33b37aea5f5af5d013690) Thanks [@atom63](https://github.com/atom63)! - Steps' stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference in every variant and tone, for done, current and to-do steps, under forced colours, in every look.

- [#703](https://github.com/atom63/atom63-design-system/pull/703) [`0c1b737`](https://github.com/atom63/atom63-design-system/commit/0c1b7379a936457cb754b15da01a1983d26b9cd7) Thanks [@atom63](https://github.com/atom63)! - Tabs' stylesheet is now generated from its recipe in `packages/design` (ADR 0010). The hover fill of an attached tab now mixes the panel and muted surfaces in oklab instead of oklch. Chromium dropped the hue of that mix where both surfaces are near grey and painted it with hue 0, a faint red cast in the aqua theme and in terminal dark; it now keeps the surfaces' own hue. Nothing else draws differently.

- [#706](https://github.com/atom63/atom63-design-system/pull/706) [`44c86a5`](https://github.com/atom63/atom63-design-system/commit/44c86a51731a345f3238dc2d5a460725f0af5439) Thanks [@atom63](https://github.com/atom63)! - Toaster: on a default toast with buttons, the first text line and the icon centre on the action, so a one-line toast's text no longer sits above the button. An action whose label needs more than 40% of the row wraps below the text at the end edge, and a cancel with an action always sits below the text as one row.

- [#707](https://github.com/atom63/atom63-design-system/pull/707) [`de29c48`](https://github.com/atom63/atom63-design-system/commit/de29c487b59f6ac0c013429bda6b1f8e469404d3) Thanks [@atom63](https://github.com/atom63)! - Toaster: a default toast paints its description, cancel button and close button from tokens (`--a63-text-secondary`, `--a63-surface-muted`, the toast's own fill and text), so they stay legible in dark mode when the host has no `theme` prop.
- Updated dependencies [[`427703c`](https://github.com/atom63/atom63-design-system/commit/427703cade9e2c206064323a79ef1646b02a9803), [`e6ed6cb`](https://github.com/atom63/atom63-design-system/commit/e6ed6cbe9e54fd78a6fee21842d6324b217ae353)]:
  - @atom63/ui-foundation@0.2.0-beta.26

## 0.2.0-beta.41

### Patch Changes

- [#672](https://github.com/atom63/atom63-design-system/pull/672) [`905a47b`](https://github.com/atom63/atom63-design-system/commit/905a47b79936fd1f7ec0febb91cf638961796a17) Thanks [@atom63](https://github.com/atom63)! - Button's stylesheet is now generated from its recipe in `packages/design` (ADR 0010, Phase 3): `button.css` is printed from `components/button/recipe.json`, the web binding `button.binding.json` and the native structure `button.native.css`. Computed styles are unchanged for every variant, size, shape, tone and state.

- [#687](https://github.com/atom63/atom63-design-system/pull/687) [`fc43e9a`](https://github.com/atom63/atom63-design-system/commit/fc43e9a479b7b181a57176988823dbf9fbc2be8b) Thanks [@atom63](https://github.com/atom63)! - Radio's and Toggle's stylesheets are now generated from their recipes in `packages/design` (ADR 0010, Phase 4): `radio.css` and `toggle.css` are printed from `components/<name>/recipe.json`, the web binding `<name>.binding.json` and the native structure `<name>.native.css`. Computed styles are unchanged for every size, tone and state, and for Toggle inside each ToggleGroup variant. Radio's dot size is now the internal custom property `--radio-dot-size`.

- [#686](https://github.com/atom63/atom63-design-system/pull/686) [`da6d87c`](https://github.com/atom63/atom63-design-system/commit/da6d87c111aa90deaa259175141ede5892557a41) Thanks [@atom63](https://github.com/atom63)! - Switch's stylesheet is now generated from its recipe in `packages/design` (ADR 0010, Phase 4): `switch.css` is printed from `components/switch/recipe.json`, the web binding `switch.binding.json` and the native structure `switch.native.css`. Computed styles are unchanged at every size, on and off, in every state and in both directions. The thumb's internal custom properties are now `--switch-thumb-x` and `--switch-thumb-sx`; the documented overrides (`--switch-track`, `--switch-accent`, `--switch-border`, `--switch-focus-ring`, `--switch-thumb-bg`, `--switch-thumb-fg`) are unchanged.

- [#659](https://github.com/atom63/atom63-design-system/pull/659) [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the Tailwind theme (`@atom63/styles/tailwind`) exposes semantic colour roles only, and the default entry no longer loads the Tailwind palette.
  
  Removed:
  
  - Tailwind's default colours: `bg-red-500`, `text-white`, `bg-black/50` and every other `<hue>-<stop>`, `white` and `black` utility.
  - The Atom63 primitive ramps as utilities: `bg-brand-<hue>-<stop>`, `bg-surface-<family>-light|dark-<step>`, `bg-success|warning|info|danger-<stop>` and the `white-<n>` / `black-<n>` alpha steps.
  - `tokens/foundation/palette.css` (`--color-<hue>-<stop>`) from `@atom63/styles` and `@atom63/styles/tokens/foundation`. The `--a63-category-*` and weather tokens that read it now carry its values, so they render the same. Overriding a palette variable (`--color-blue-500`) no longer restyles the category and weather tokens; override the `--a63-category-*` token instead.
  
  Migrate to the semantic role: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-success` / `bg-success-subtle`, `text-success-text`, `bg-category-<hue>` (with `-subtle` and `-subtle-foreground`), `text-on-media-foreground` and `bg-media-stage` over pictures.
  
  Escape hatch: a prototype that needs the primitives imports `@atom63/styles/tailwind/open` instead of `@atom63/styles/tailwind`. It loads the full palette and restores all of the colour utilities above, including Tailwind 4.3's `mauve`, `olive`, `mist` and `taupe`, which the palette now carries too. It replaces the locked entry: never import both, since an `@atom63/styles/tailwind` imported after it resets the colours and drops the primitives again.
  
  `@atom63/ui-react`'s prebuilt `utilities.css`, the lint rule data and the CLI index are regenerated against the locked theme.
- Updated dependencies [[`806cf9e`](https://github.com/atom63/atom63-design-system/commit/806cf9ef426f6533e442dfd5c6b14ff321d5ae2f), [`5412c03`](https://github.com/atom63/atom63-design-system/commit/5412c03721b3c3934c899df0f8d526748cabd7b5), [`649cd21`](https://github.com/atom63/atom63-design-system/commit/649cd219e1b9b1491e4b3bd7fa4ce0065d00f824), [`96b4f89`](https://github.com/atom63/atom63-design-system/commit/96b4f891443fda21a21b722ce7342f02a975f1a3), [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda), [`cac8642`](https://github.com/atom63/atom63-design-system/commit/cac86424b63efdd49da6a06a2dfc6dcfd3a449e3)]:
  - @atom63/styles@0.1.0-beta.29
  - @atom63/ui-foundation@0.2.0-beta.25

## 0.2.0-beta.40

### Patch Changes

- Updated dependencies [[`5705527`](https://github.com/atom63/atom63-design-system/commit/5705527345b053c10cefc2e6b08530b8cc26ada7)]:
  - @atom63/styles@0.1.0-beta.28

## 0.2.0-beta.39

### Minor Changes

- [#650](https://github.com/atom63/atom63-design-system/pull/650) [`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0) Thanks [@atom63](https://github.com/atom63)! - The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.
  
  `withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.

### Patch Changes

- Updated dependencies [[`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0)]:
  - @atom63/styles@0.1.0-beta.27
  - @atom63/ui-foundation@0.2.0-beta.24

## 0.2.0-beta.38

### Minor Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.

### Patch Changes

- Updated dependencies [[`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886)]:
  - @atom63/styles@0.1.0-beta.26
  - @atom63/ui-foundation@0.2.0-beta.23

## 0.2.0-beta.37

### Patch Changes

- Updated dependencies [[`e05bc72`](https://github.com/atom63/atom63-design-system/commit/e05bc72212a4f4a398a3e0c9096331be1c1f061d)]:
  - @atom63/styles@0.1.0-beta.25
  - @atom63/ui-foundation@0.2.0-beta.22

## 0.2.0-beta.36

### Patch Changes

- [#618](https://github.com/atom63/atom63-design-system/pull/618) [`6406a2a`](https://github.com/atom63/atom63-design-system/commit/6406a2ab3368bd9f232bfa354aa0c2eae59383b6) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update runtime dependencies: `lucide-react` 1.87, `react-resizable-panels` 4.27 and `tailwind-merge` 3.7.3.

## 0.2.0-beta.35

### Patch Changes

- Updated dependencies [[`ce9395e`](https://github.com/atom63/atom63-design-system/commit/ce9395e6e1a0723db0babc423e63587f4811651f), [`ec76cd7`](https://github.com/atom63/atom63-design-system/commit/ec76cd707644a3919d9deee968b2082d1b78340d)]:
  - @atom63/styles@0.1.0-beta.24

## 0.2.0-beta.34

### Minor Changes

- [#610](https://github.com/atom63/atom63-design-system/pull/610) [`598b148`](https://github.com/atom63/atom63-design-system/commit/598b1480b7cfa246724a0f4081782ec9f89cc0a4) Thanks [@atom63](https://github.com/atom63)! - - `ContextMenuContent` takes `anchor="trigger"` to open against the trigger element instead of at the pointer, with `align`, for a dock item or toolbar button whose menu should sit beside it. The default stays `pointer`.
  - `MediaTile` takes `onActivate`: the picture and caption become a plain action button with no pressed state, for a tile that opens, applies or inserts something (a swatch, a template, a sticker).

- [#611](https://github.com/atom63/atom63-design-system/pull/611) [`3f936e1`](https://github.com/atom63/atom63-design-system/commit/3f936e19ced3781b3b5a2a862bc3ff3f17fb5757) Thanks [@atom63](https://github.com/atom63)! - `@atom63/ui-react/theme` exports `PERSONALIZATION_AXES`, every value each personalization axis accepts, and `parsePersonalization(input, defaults)`, which keeps only valid values from untrusted input (stored JSON, a cookie, a query) and takes the rest from `defaults`. The personalization controller now reads its stored state through it, so a stale or unknown value no longer reaches `applyPersonalization`.

### Patch Changes

- Updated dependencies [[`29a9173`](https://github.com/atom63/atom63-design-system/commit/29a91739344a26cd9387fe99dc0a24584b141f3a), [`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7), [`2d6e0fb`](https://github.com/atom63/atom63-design-system/commit/2d6e0fbcf2fa5d415a83c817ee7baf42ac99328d), [`d8ba794`](https://github.com/atom63/atom63-design-system/commit/d8ba7949b99c469bf27c31e9f39e2a3a5b4a31db)]:
  - @atom63/ui-foundation@0.2.0-beta.21
  - @atom63/styles@0.1.0-beta.23

## 0.2.0-beta.33

### Minor Changes

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Add FileDropzone: a zone that takes files dropped onto it or chosen with the system picker. The native file input covers the zone, so a click, Enter or Space opens the picker and screen readers announce a file button named by `label`, described by `description`. Drops are filtered by `accept` (MIME types, `type/*` and extensions) and reported through `onFilesChange` and `onFilesRejected`; without `multiple` only the first accepted file is taken. `orientation` is `vertical` (default, a centred block) or `horizontal` (a compact row); `busy`, `invalid` and `disabled` set the states, `draggingLabel` replaces the label during a drag, and `icon` replaces the upload icon or hides it with `null`.

- [#586](https://github.com/atom63/atom63-design-system/pull/586) [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616) Thanks [@atom63](https://github.com/atom63)! - Add PageTitle and PageTitleBack, the title of a phone screen. A sticky bar holds a back link at the start and actions at the end. Under it sits a large title, the page's h1, with an optional meta line. Once the large title scrolls under the bar, the bar shows a compact title and draws its edge. `display="inline"` keeps only the bar. This matches SwiftUI's `.navigationTitle` with `.navigationBarTitleDisplayMode(.large)`.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Add Prose: plain HTML from Markdown, a CMS or an agent (headings, paragraphs, links, lists and GFM task lists, quotes, code, tables, images and rules) set in the system's type ramp and reading colours. Wrap react-markdown output or stored HTML in it instead of styling each element. `size` is `sm` for a panel or window, `md` (default) for an article and `lg` for a long read; `render={<article />}` changes the element. Its rules have no specificity, so a class on an element inside wins. Prose table cells wrap and a wide table scrolls inside itself, and a task list shows its checkbox without a bullet. MDX documents keep using `@atom63/mdx`.

- [#588](https://github.com/atom63/atom63-design-system/pull/588) [`9be7715`](https://github.com/atom63/atom63-design-system/commit/9be77158657e3e90f59e1f8547f00fa48905e10b) Thanks [@atom63](https://github.com/atom63)! - Add Steps, where a task stands in a short, fixed sequence of steps. Pass `steps` as `{ label, state }` items, each `done`, `current` or `todo`. `variant="segments"` (the default) draws one equal bar per step, compact enough for a list row; `variant="labelled"` draws a numbered marker and a label per step, and fits five steps on a phone. It is neutral by default; `tone="accent"` uses the primary fill. It renders an ordered list with `aria-current="step"` on the current step, names its position ("Step 3 of 5") and marks done steps through the new `stepOf` and `stepDone` UIProvider labels. `doneIcon` replaces the check. SwiftUI gets `AtomSteps`.

- [#577](https://github.com/atom63/atom63-design-system/pull/577) [`862b0c2`](https://github.com/atom63/atom63-design-system/commit/862b0c26a709ecd57306db42d89e4d3e34be60d0) Thanks [@atom63](https://github.com/atom63)! - AppView gains `scroll="document"`: the page scrolls the document instead of the main region, so a phone web app gets the browser's own scroll (collapsing toolbars, scroll restoration, pull to refresh). The top bar, bottom bar, tab bar and side columns stay sticky, and AppView publishes their sizes as `--a63-app-view-top-bar-size`, `--a63-app-view-tab-bar-size` and `--a63-app-view-bottom-size`. A new `mainRef` prop reaches the main element, and `ref` now reaches the root.

- [#576](https://github.com/atom63/atom63-design-system/pull/576) [`a5025d4`](https://github.com/atom63/atom63-design-system/commit/a5025d4ae622170a89ead06ba4efad07d1af9d0b) Thanks [@atom63](https://github.com/atom63)! - Media grids: picking pictures and video stills.
  
  - `MediaTile` gains `indicator="check"` (an on-media check over the picture's top-start corner, filled when pressed, icon replaceable with `checkIcon`), a `corner` slot over the top-end corner outside the button, a `muted` state for a tile set aside, and `tone` (`neutral` by default, `accent` for a selection that is one of the view's accent cues). The contract lists the new `indicators`, `tones`, `media-tile-check` and `media-tile-corner` slots and the `muted` state.
  - `VideoThumbnail` takes `poster`, `alt` and `playback` (`auto`, the default and today's behaviour; `hover`; `still`, which draws only the poster through `Image` and fetches no video). It reads the `<source type>` from the path without its query or fragment, or from `type`; `isVideoSrc` ignores the query too.
  - `Image` calls `onLoad` with the picture's natural size, `{ width, height }` (new `ImageNaturalSize` type). Callers that ignore the argument are unaffected.

- [#574](https://github.com/atom63/atom63-design-system/pull/574) [`58f59a7`](https://github.com/atom63/atom63-design-system/commit/58f59a792ff17fb154f981cee71c60af2b0b2448) Thanks [@atom63](https://github.com/atom63)! - Menus name their highlight tones `neutral` and `accent`, like every other contract. `DropdownMenuContent`, `DropdownMenuSubContent`, `ContextMenuContent`, `ContextMenuSubContent`, `SelectPopup` and `AutocompletePopup` take a typed `tone` prop (default `neutral`); a submenu opens in its parent's tone unless it sets its own. `primary` is kept as a deprecated alias of `accent` (`menuToneAliases`). The recipe now reads `[data-tone='accent']`: if you set `data-tone="primary"` on a menu popup by hand, pass `tone="accent"` instead.

- [#573](https://github.com/atom63/atom63-design-system/pull/573) [`45b5d6a`](https://github.com/atom63/atom63-design-system/commit/45b5d6afb8d8350053fb85ac1c7573b8c8a75b99) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** `Slider` and `Progress` default to `tone="neutral"` (the primary text colour) instead of the accent, as rule 5 asks: the accent is for one or two cues per view. Pass `tone="accent"` where the slider or bar is one of them.
  
  Contract names follow `check:contract-consistency`, which now also reads lists named `*Sizes` and `*Tones` and holds the resting tone to `neutral`:
  
  - `SidebarMenuButton` and `SidebarMenuRow` sizes are `sm`, `md`, `lg`; `size="default"` still works and renders `data-size="md"` (style `[data-size='md']` instead of `'default'`).
  - The Toaster contract's plain tone is `neutral` (`toasterTones`); `default` stays as a deprecated alias. Nothing renders differently: the tones map to `toast()` and its helpers, not to a prop.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Overlays can leave room for persistent bottom chrome. A new public token, `--a63-overlay-inset-bottom` (0 by default), is the room a dock or player bar takes from the bottom of the viewport while overlays are open. Set it once on `:root`: Dialog and AlertDialog end above it, and Sheet and Drawer pad their content past it where they reach the bottom edge. `--a63-drawer-gutter` (6rem) is now a public token too, so a host can read the drawer's gutter instead of the recipe's internal `--a63-drawer-viewport-gutter`, which keeps working.

- [#586](https://github.com/atom63/atom63-design-system/pull/586) [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-page-gutter`: the inline padding between page content and the screen edge, 24px and 16px on a phone screen (`[data-a63-form-factor='phone']`, which `AppView layout="phone"` stamps). `Container` pads inline by it, so a phone page gets the iOS layout margin; nothing changes outside a phone. SwiftUI reads the same value as `AtomTokens.Layout.pageGutter`.

- [#580](https://github.com/atom63/atom63-design-system/pull/580) [`83ef1da`](https://github.com/atom63/atom63-design-system/commit/83ef1dad8efaf071c489a7b06b47bf0d7c22d893) Thanks [@atom63](https://github.com/atom63)! - Every built-in icon in Select, DropdownMenu, ContextMenu, Menubar, Pagination, Carousel and CopyButton can now be replaced. A part that draws one icon takes `icon` (`SelectTrigger`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`, `CarouselPrevious`, `CarouselNext`, the menu `SubTrigger`s, `CopyButton`); the check on a selected or checked item is `indicatorIcon` (`SelectItem`, the menu `CheckboxItem` and `RadioItem`s); `SelectPopup` takes `scrollUpIcon` and `scrollDownIcon`. New prop types: `SelectItemProps`, `CarouselPreviousProps`, `CarouselNextProps`, and `CheckboxItemProps` and `RadioItemProps` for DropdownMenu and ContextMenu.

- [#583](https://github.com/atom63/atom63-design-system/pull/583) [`a35595e`](https://github.com/atom63/atom63-design-system/commit/a35595e02c8f109d16e8f0d845a91e6f585b8bc0) Thanks [@atom63](https://github.com/atom63)! - `UIProvider` takes `labels` to translate the words components add on their own: the close button of Dialog and Sheet, the Autocomplete and SearchField buttons, the Spinner, Pagination, Carousel arrows and dots, CopyButton, CommandInput and the Sidebar toggle. A nested provider merges over its parent, and a component's own `label`, `aria-label` or `children` still wins. `useUILabels`, `defaultUILabels` and the `UILabels` type are exported.

### Patch Changes

- [#581](https://github.com/atom63/atom63-design-system/pull/581) [`3771b6a`](https://github.com/atom63/atom63-design-system/commit/3771b6a16f91867796c4a98b3818dba5d6307f0a) Thanks [@atom63](https://github.com/atom63)! - `asChild` on Drawer's Trigger and Close and on the Sidebar parts (`SidebarGroupLabel`, `SidebarGroupAction`, `SidebarMenuButton`, `SidebarMenuAction`, `SidebarMenuSubButton`) is now marked `@deprecated`: pass the element as `render` instead, as every other component takes it. It still works. SidebarNavTree uses `render` internally.

- [#582](https://github.com/atom63/atom63-design-system/pull/582) [`7a0877b`](https://github.com/atom63/atom63-design-system/commit/7a0877b80ff8b305a82e0de8a873a018b6f3e178) Thanks [@atom63](https://github.com/atom63)! - Button warns in the console when an icon-only size (`icon-xs` to `icon-xl`) renders without an accessible name: no `aria-label`, `aria-labelledby`, `title` or text inside it.

- [#557](https://github.com/atom63/atom63-design-system/pull/557) [`d5cd09b`](https://github.com/atom63/atom63-design-system/commit/d5cd09bbacd5e410837aa903504c16409d54234e) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox` fixes found through the creative board ([#544](https://github.com/ATOM63/atom63-design-system/issues/544), [#514](https://github.com/ATOM63/atom63-design-system/issues/514), [#406](https://github.com/ATOM63/atom63-design-system/issues/406)).
  
  - Horizontal swipes on a `render` slide page again: its box gives the browser only the axes its content actually scrolls on, instead of every touch.
  - The previous and next buttons show at every width, not only from `md` up, and not at all for a single item.
  - Keys typed into a layer opened over the lightbox (a Drawer, Dialog or menu) no longer page, close it or trap focus in it.
  - The counter sits on the on-media glass, so it stays readable over a white photo or page.
  - A video is capped at the slide height less the chrome insets, so a portrait video no longer runs off a laptop screen, and videos have no zoom controls unless `zoomable: true`.
  - A photo that fails to load shows a message and a Retry button, keeps its thumbnail when that loaded, and holds the chrome up. New labels: `imageError` and `retry`.

- [#567](https://github.com/atom63/atom63-design-system/pull/567) [`67fe35d`](https://github.com/atom63/atom63-design-system/commit/67fe35d2a49809a8897d5c3e2b4e4dabaf904092) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles/motion` exports the public motion tokens for JavaScript animation: `MOTION_DURATION_MS` (instant, fast, normal, slow, overlay), `MOTION_EASE` (standard, emphasized and overlay as cubic-bezier points) and `MOTION_CSS` (the same tokens as `var()` strings). They are generated from the DTCG sources. The `compat/mdx` bridge now reads the public `--a63-motion-*` tokens, so MDX motion stops under reduced motion. The Sidebar, CopyButton, ConnectedPanel and MediaLightbox recipes take their timings from the motion tokens instead of literal milliseconds; the Sidebar now slides on the standard curve at the normal duration and stops under reduced motion.

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#560](https://github.com/atom63/atom63-design-system/pull/560) [`8276719`](https://github.com/atom63/atom63-design-system/commit/8276719899344bd4bc0fbc12df33a9c923ee56c4) Thanks [@atom63](https://github.com/atom63)! - Keep the label weight of the active Tabs tab in the `attached` variant. It was drawn at 600 while
  the others stayed at 500, so selecting a tab widened its label and pushed the tabs after it. The
  fill already marks the selection, so the label now keeps its weight.

- [#587](https://github.com/atom63/atom63-design-system/pull/587) [`fd69704`](https://github.com/atom63/atom63-design-system/commit/fd6970425b3aa126d068abcb0a59dc8293ab75ef) Thanks [@atom63](https://github.com/atom63)! - The z-index fallbacks in the component recipes now equal their tokens (popover 970, menu 960, tooltip 980, base 10), so a host without the token layer stacks menus, popovers and tooltips in the same order as an Atom63 app. A recipe test keeps every fallback equal to its token.
- Updated dependencies [[`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886), [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616), [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886), [`9be7715`](https://github.com/atom63/atom63-design-system/commit/9be77158657e3e90f59e1f8547f00fa48905e10b), [`862b0c2`](https://github.com/atom63/atom63-design-system/commit/862b0c26a709ecd57306db42d89e4d3e34be60d0), [`fed7468`](https://github.com/atom63/atom63-design-system/commit/fed7468eead1b39653d52c40689f4aaf157aeb69), [`a5025d4`](https://github.com/atom63/atom63-design-system/commit/a5025d4ae622170a89ead06ba4efad07d1af9d0b), [`58f59a7`](https://github.com/atom63/atom63-design-system/commit/58f59a792ff17fb154f981cee71c60af2b0b2448), [`67fe35d`](https://github.com/atom63/atom63-design-system/commit/67fe35d2a49809a8897d5c3e2b4e4dabaf904092), [`45b5d6a`](https://github.com/atom63/atom63-design-system/commit/45b5d6afb8d8350053fb85ac1c7573b8c8a75b99), [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d), [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886), [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568), [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616), [`1149f7e`](https://github.com/atom63/atom63-design-system/commit/1149f7e33b2c6b4fc9d7c8ad6f71d27faed25fe6), [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616), [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba), [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16), [`a0b50b6`](https://github.com/atom63/atom63-design-system/commit/a0b50b659d2a97d875bb46a1f7db4cc3eb55ea5f), [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f)]:
  - @atom63/ui-foundation@0.2.0-beta.20
  - @atom63/styles@0.1.0-beta.22

## 0.2.0-beta.32

### Minor Changes

- [#549](https://github.com/atom63/atom63-design-system/pull/549) [`7efa219`](https://github.com/atom63/atom63-design-system/commit/7efa21999aa283674c9383cbab0aea05131ccb3c) Thanks [@atom63](https://github.com/atom63)! - ScrollArea takes the `orientation` its contract already listed (`'vertical' | 'horizontal' | 'both'`, default `'both'`). A vertical area keeps its content as wide as the viewport, so prose wraps and a wide child scrolls inside its own box instead of widening every line, and it shows only the vertical scrollbar. CommandPanel, the Sheet body, the Autocomplete list and the appearance menu now scroll vertically, so long items truncate on a phone instead of pushing the panel wider than the screen.

### Patch Changes

- [#556](https://github.com/atom63/atom63-design-system/pull/556) [`cc199b0`](https://github.com/atom63/atom63-design-system/commit/cc199b0512891cfdc9a8db3259331e8ec2feacac) Thanks [@atom63](https://github.com/atom63)! - Centre the pointer hit area of small controls right to left. Button, Checkbox, Radio, Switch,
  Toggle, the Slider thumb, Badge, LoadMoreTrigger, the Dialog close button, toast buttons and the
  Carousel dots grew their target with `inset: 50%` and a minimum width; right to left the browser
  dropped `left`, so the target slid off the control (an icon button answered beside itself) and the
  Carousel dot was drawn off centre. They now centre from `inset: 50% auto auto 50%`.
  
  The `hit-area` utility in `@atom63/styles` centres its target the same way.

- [#548](https://github.com/atom63/atom63-design-system/pull/548) [`f681bdf`](https://github.com/atom63/atom63-design-system/commit/f681bdfef6e8cbf9bf9331894a92e89df6fe6e16) Thanks [@atom63](https://github.com/atom63)! - VideoModal's full-screen trigger no longer nests a button inside a button, and shows itself with a focus ring to keyboard users instead of only on hover. Sheet and Command fall back to the same stacking values as Dialog and Drawer when the foundation is missing, and the appearance menu now stacks at the popover layer, above modals.
- Updated dependencies [[`bb42e4c`](https://github.com/atom63/atom63-design-system/commit/bb42e4cb888062f7a47fb091f3c3bee650324fc2), [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34), [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039), [`cc199b0`](https://github.com/atom63/atom63-design-system/commit/cc199b0512891cfdc9a8db3259331e8ec2feacac)]:
  - @atom63/styles@0.1.0-beta.21

## 0.2.0-beta.31

### Minor Changes

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add MediaTile. Media Tile is a pressable picture with a caption: a preset's thumbnail, a poster in a contact sheet or a colour swatch, with a pressed state for the chosen one.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add NumberField. Number Field is a numeric input with step buttons, keyboard and wheel stepping, clamping and locale formatting.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - Add PropertyRow. Property Row lays out one setting in an inspector: its label, the current value, actions such as reset or keyframe, and the control.

- [#529](https://github.com/atom63/atom63-design-system/pull/529) [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b) Thanks [@atom63](https://github.com/atom63)! - AppView: add `resizable`. People drag the edge of the side panel or the aside, or focus it and press the arrow keys (Shift for larger steps, Home and End for the bounds); a double click returns the default width. `panelMinWidth`, `panelMaxWidth`, `asideMinWidth` and `asideMaxWidth` set the bounds in CSS pixels, `resizeStorageKey` remembers the widths, and `onResize` reports them. The contract gains the `app-view-resize-handle` slot.

- [#530](https://github.com/atom63/atom63-design-system/pull/530) [`e2c0991`](https://github.com/atom63/atom63-design-system/commit/e2c0991dbbc3d0df8553ffb050196d1d5460844b) Thanks [@atom63](https://github.com/atom63)! - The appearance panel picks Primary on a colour slider: the system Slider with a track painted in the options' colours and a thumb filled with the chosen one, snapping from option to option. Surface tint is a slider whose track runs from the surface to the primary. Surface stays a row of colour dots, now ordered cool to warm, each split between the page tinted by that neutral and its solid step. Retro and Terminal draw the thumb square. New exports from `@atom63/ui-react/theme`: `ColorSliderControl` and `ColorRangeControl`. `Slider` takes `getThumbAriaValueText`, for a value a number alone does not name.

### Patch Changes

- [#536](https://github.com/atom63/atom63-design-system/pull/536) [`f860416`](https://github.com/atom63/atom63-design-system/commit/f8604166a6b856826b2d275a612e7b4961484c55) Thanks [@atom63](https://github.com/atom63)! - `MediaTile` and `PropertyRow` hold their single column to the container (`minmax(0, 1fr)`), so a long label or a wide control cannot widen them.

- [#530](https://github.com/atom63/atom63-design-system/pull/530) [`e2c0991`](https://github.com/atom63/atom63-design-system/commit/e2c0991dbbc3d0df8553ffb050196d1d5460844b) Thanks [@atom63](https://github.com/atom63)! - MediaTile and PropertyRow give their single-column grids an explicit `minmax(0, 1fr)` template, so a long word or a wide image cannot widen them.
- Updated dependencies [[`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`75848f5`](https://github.com/atom63/atom63-design-system/commit/75848f508b41577ebbcaeb5d3aad083c20d628cb)]:
  - @atom63/ui-foundation@0.2.0-beta.19
  - @atom63/styles@0.1.0-beta.20

## 0.2.0-beta.30

### Patch Changes

- [#524](https://github.com/atom63/atom63-design-system/pull/524) [`c19cad9`](https://github.com/atom63/atom63-design-system/commit/c19cad9773f5d38f72799cbfca9287acef9d1947) Thanks [@atom63](https://github.com/atom63)! - The appearance panel is calmer and shorter. Mode, theme, type scale, radius and font cards are more compact, and a chosen card shows one neutral edge instead of an accent border, fill and glow. Primary and surface are rows of larger swatches, each a native radio with a ring on the chosen one, and the section title reads out the chosen name. The swatches have readable names (`Blue`, `Orange`, … and `Gray`, `Mauve`, …) instead of `b1` and `n1`, which is also what a screen reader announces. Surface tint sits under the surface swatches. In `AppearanceMenu`, the footer is opaque, so page text no longer shows through behind Reset, and the close button is a muted ghost button. Radius choices draw a single corner, from square to round, with the chosen name in the section title.

- [#528](https://github.com/atom63/atom63-design-system/pull/528) [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e) Thanks [@atom63](https://github.com/atom63)! - Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.
  
  - `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
  - `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
  - `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them. The prebuilt utilities in `styles.css` now sit in a `utilities.prebuilt` sub-layer, so an app that also runs Tailwind keeps its own utilities: before, a loaded `styles.css` beat the app's responsive variants (its `.grid-cols-1` overrode the app's `@xl:grid-cols-2`).
  - `@atom63/cli`: new agent rule `fluid-layout`.
  - `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.

## 0.2.0-beta.29

### Minor Changes

- [#495](https://github.com/atom63/atom63-design-system/pull/495) [`66f461a`](https://github.com/atom63/atom63-design-system/commit/66f461a580dc18227a625ad4c1c9986970b6315d) Thanks [@atom63](https://github.com/atom63)! - `CardTitle` takes `size="lg"`, which sets the title in the heading face one type step up, for a card that is the page's subject, such as a sign-in card. The default `md` is unchanged. The contract lists it as `titleSizes`, and the auth-card block uses it in place of restyling the title with `className`.

- [#503](https://github.com/atom63/atom63-design-system/pull/503) [`e33421e`](https://github.com/atom63/atom63-design-system/commit/e33421e458c34df2bde6893c4be09edaf6044d1d) Thanks [@atom63](https://github.com/atom63)! - `ProgressValue` takes `tone="muted"`, which rests the value in the secondary text color, for a quiet count beside the bar. The default `neutral` is unchanged. The contract lists it as `valueTones`, and the getting-started-checklist block uses it in place of restyling the value with `className`.

- [#505](https://github.com/atom63/atom63-design-system/pull/505) [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` takes `variant="plain"`: no fill and no divider, so the column reads as part of the page it sits on, as a docs site's navigation does. In the icon rail it collapses to the same width as the default variant. The docs starter uses it in place of `className="bg-transparent"`.

### Patch Changes

- [`ae65cc8`](https://github.com/atom63/atom63-design-system/commit/ae65cc82daa7da85a71cff915dcacc947d0b92ea) Thanks [@atom63](https://github.com/atom63)! - `AppearancePanel` and `AppearanceMenu` take `autoBrand`. It is on by default and offers the `Auto` primary, which takes its color from the host's wallpaper. Set `autoBrand={false}` on a page with no wallpaper, where Auto could only fall back to the default blue. The docs site turns it off and maps a saved Auto back to the default brand.

- [#504](https://github.com/atom63/atom63-design-system/pull/504) [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a) Thanks [@atom63](https://github.com/atom63)! - Avatar: text initials are centred on their capitals instead of their line box, where the browser supports `text-box` trimming, so they no longer sit high in the circle.

- [#489](https://github.com/atom63/atom63-design-system/pull/489) [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178) Thanks [@atom63](https://github.com/atom63)! - `CardLabel` takes `tone="muted"`, which rests the label in the secondary text color for a kicker or meta line; the default `neutral` is unchanged. The card contract lists the tones (`cardLabelTones`). The site and portfolio starters use it instead of repainting the label with `text-muted-foreground`.

- [#496](https://github.com/atom63/atom63-design-system/pull/496) [`f990653`](https://github.com/atom63/atom63-design-system/commit/f99065319fd3734a60e8f66203811a8da9afd903) Thanks [@atom63](https://github.com/atom63)! - Message: single and last bubbles now draw a curved tail on the sender's side (it mirrors in right-to-left), so a run of messages reads as one group. ChatComposer: an empty composer's send button keeps its solid neutral fill, faded, instead of the generic disabled grey that read as a dead control.

- [#491](https://github.com/atom63/atom63-design-system/pull/491) [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970) Thanks [@atom63](https://github.com/atom63)! - `DestinationLink` takes `tone="muted"`: it rests in the secondary text color and comes to full contrast on hover, like a muted ghost Button, for footer and meta links beside muted text. The default `neutral` is unchanged. The contract lists the tones (`destinationLinkTones`). The portfolio starter's footer and resume links use it instead of raw anchors; the resume links now open in a new tab, as external destinations do.

- [#504](https://github.com/atom63/atom63-design-system/pull/504) [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a) Thanks [@atom63](https://github.com/atom63)! - Message: the tail now stays inside the thread's column (outgoing bubbles, and incoming ones without an avatar, leave its width free), and bubbles may grow to 85% of the row, so the time fits beside a short last line more often.

- [#521](https://github.com/atom63/atom63-design-system/pull/521) [`b62d29d`](https://github.com/atom63/atom63-design-system/commit/b62d29da724330fdea95f35c8852ef3368ae9d27) Thanks [@atom63](https://github.com/atom63)! - SidebarNavTree rows keep their own `--a63-control-font-size-sm` instead of the Sidebar size ramp's xs font, so a phone scope sets them at body size (17px) to match their 44px touch rows; desktop stays 12px. LayerStack lays out by its own width (container queries) instead of the viewport, so it no longer breaks one word per line in a reading column beside a sidebar.

- [#507](https://github.com/atom63/atom63-design-system/pull/507) [`27991d4`](https://github.com/atom63/atom63-design-system/commit/27991d4c26d18aa7b0836b2a4671bff2ddf75baf) Thanks [@atom63](https://github.com/atom63)! - Sidebar: the inset page frame follows only the sidebar's own `variant="inset"`. An inset `ItemGroup` (or any element with `data-variant="inset"`) inside the page no longer turns the page into an inset card.

- [#493](https://github.com/atom63/atom63-design-system/pull/493) [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b) Thanks [@atom63](https://github.com/atom63)! - Add `SidebarMenuRow`: a static row in a sidebar menu, laid out like `SidebarMenuButton` (with its `size`) but not interactive, for a signed-in user or a status line with no action. In the icon rail it collapses as the button does: only its icon or avatar shows and its text stays readable to assistive technology. The app-shell template's user row without a menu uses it instead of `in-data-[collapsible=icon]:` overrides, and now has the same height as the menu version.

- [#513](https://github.com/atom63/atom63-design-system/pull/513) [`5e390dc`](https://github.com/atom63/atom63-design-system/commit/5e390dc4d9aa8136bacf9faeca92db42290284d9) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` no longer adds a viewport of empty scroll at the end of the page when a layout pins its container with `position: sticky` inside its own scroller (a docs site under a header). The full-height gap and the container now share one grid cell, so the sticky container starts at the top of the column instead of below the gap. The fixed container is unchanged.

- [#492](https://github.com/atom63/atom63-design-system/pull/492) [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.
- Updated dependencies [[`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178), [`66f461a`](https://github.com/atom63/atom63-design-system/commit/66f461a580dc18227a625ad4c1c9986970b6315d), [`64dee3e`](https://github.com/atom63/atom63-design-system/commit/64dee3e67dc2e80430ffcbc4ae69935d7a506dcd), [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970), [`e33421e`](https://github.com/atom63/atom63-design-system/commit/e33421e458c34df2bde6893c4be09edaf6044d1d), [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b), [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7), [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53)]:
  - @atom63/ui-foundation@0.2.0-beta.18

## 0.2.0-beta.28

### Patch Changes

- [#472](https://github.com/atom63/atom63-design-system/pull/472) [`4b25925`](https://github.com/atom63/atom63-design-system/commit/4b2592591bd372262d5ded467ff825b83a8e89ce) Thanks [@atom63](https://github.com/atom63)! - `CopyButton` now toasts "Copied to clipboard" when no `successMessage` is passed. It used to build the message from `label`, which read as "Copy code copied to clipboard" for a button labelled "Copy code".
- Updated dependencies [[`7571d28`](https://github.com/atom63/atom63-design-system/commit/7571d28b7ea42ef582ce20f82ed1b40054803305)]:
  - @atom63/styles@0.1.0-beta.19

## 0.2.0-beta.27

### Minor Changes

- [#449](https://github.com/atom63/atom63-design-system/pull/449) [`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855) Thanks [@atom63](https://github.com/atom63)! - AppView takes `barDividers="hidden"` to drop the hairlines that split a flush view's top bar and docked bar from the main region, for a screen whose bars sit on the page, such as onboarding. The default, `visible`, is unchanged.

- [#460](https://github.com/atom63/atom63-design-system/pull/460) [`9526de0`](https://github.com/atom63/atom63-design-system/commit/9526de044e32d214d41e24d197928ee0e8c88b12) Thanks [@atom63](https://github.com/atom63)! - AppearancePanel shows themes as preview cards, each with a small primary button drawn by that theme, and its type scale cards show only their preview, with the current choice read out beside the section title. The theme and type scale names no longer truncate ("Termi…", "Comfor…") at the panel's width. `AppearanceSection` takes an optional `value` readout, and `VisualChoiceControl` takes `hideLabels`.

- [#453](https://github.com/atom63/atom63-design-system/pull/453) [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc) Thanks [@atom63](https://github.com/atom63)! - TabBar destinations take a `badge`: a number or short string draws a count in the primary fill at the icon's top-end corner (capped at `99+`), `true` draws a dot, and `0` draws nothing. The badge is read after the label ("Board, 8"); `badgeLabel` sets the words. The tab-bar contract adds the `tab-bar-badge` slot and a cross-renderer contract that maps the bar to SwiftUI's `TabView` with `.badge(_:)`.

### Patch Changes

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
- Updated dependencies [[`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855), [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4), [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc)]:
  - @atom63/ui-foundation@0.2.0-beta.17
  - @atom63/styles@0.1.0-beta.18

## 0.2.0-beta.26

### Minor Changes

- [#439](https://github.com/atom63/atom63-design-system/pull/439) [`cbb1046`](https://github.com/atom63/atom63-design-system/commit/cbb10468e9a4da216c7434782ff9948a9ab662ea) Thanks [@atom63](https://github.com/atom63)! - Add Spot, a small geometric illustration drawn from the category palette for onboarding steps, empty states and feature intros that have no artwork. It has three compositions (`orbit`, `stack`, `scatter`), a `square` or `wide` aspect, a `muted` or `none` plate, and up to three category `hues`. Children render as a centred mark on a raised tile. The shapes follow the theme and the mode and are hidden from assistive technology.

- [#442](https://github.com/atom63/atom63-design-system/pull/442) [`7f67c71`](https://github.com/atom63/atom63-design-system/commit/7f67c714b58a5ec7f763d0fff9bfb2f43cae4713) Thanks [@atom63](https://github.com/atom63)! - Avatar takes a `hue`, one of the 18 category hues, which tints its fallback with the hue's subtle fill and text: a workspace or app mark in a sidebar header, or initials told apart by colour. The default stays neutral, and an image is unaffected. The hue is web-only for now, like the square shape.
  
  The desktop Sidebar (`variant="sidebar"`) now paints its fill and inner divider on the in-flow gap as well, so the column runs the full height of a page taller than the viewport instead of stopping at the bottom of the fixed panel.

- [#435](https://github.com/atom63/atom63-design-system/pull/435) [`17fadda`](https://github.com/atom63/atom63-design-system/commit/17fadda05a0f1f470a0062ff10dfc22e42c328db) Thanks [@atom63](https://github.com/atom63)! - Item: `ItemMedia` takes a `hue` (one of the 18 category hues) that draws an `icon` media as a filled tile in that hue's subtle pair, the coloured icon of a settings row. New `ItemGroupLabel` and `ItemGroupDescription` are the caption above an inset `ItemGroup` and the note below it, in line with the row text.

- [#432](https://github.com/atom63/atom63-design-system/pull/432) [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a) Thanks [@atom63](https://github.com/atom63)! - Item takes `unread` for a row the reader has not opened yet, as in an inbox: its title takes the strong weight and its ItemMeta leads with an accent dot. ItemMeta is a new slot for a short value at the end of the title line (a time, a date or a count) in secondary text; the title truncates before it.

### Patch Changes

- [#440](https://github.com/atom63/atom63-design-system/pull/440) [`cb6ae1b`](https://github.com/atom63/atom63-design-system/commit/cb6ae1b0dfdc50101b6cb6e88189070e1c5960ef) Thanks [@atom63](https://github.com/atom63)! - Build class names with `cn()` or a joined array instead of template strings. `AppearanceMenu`'s `panelClassName` now merges through `cn()`, so it can override the panel's own fill and shadow classes.

- [#446](https://github.com/atom63/atom63-design-system/pull/446) [`3dfd57a`](https://github.com/atom63/atom63-design-system/commit/3dfd57a6eb663ee01668932a696d372578d0fcfd) Thanks [@atom63](https://github.com/atom63)! - Export the `AvatarHue` and `SpotHue` types, and lay an Avatar's hue fill over the page surface so its initials keep their contrast on a selected or hovered row.

- [#448](https://github.com/atom63/atom63-design-system/pull/448) [`cceec9f`](https://github.com/atom63/atom63-design-system/commit/cceec9f8d267b158f8cdcd7224bbfa87e11f84b7) Thanks [@atom63](https://github.com/atom63)! - Spot's `orbit` composition keeps its disc and satellite inside the plate instead of cropping them at the edge.

- [#432](https://github.com/atom63/atom63-design-system/pull/432) [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a) Thanks [@atom63](https://github.com/atom63)! - Switch draws its off state as a filled grey track with no outline, so off and on are the same pill in two colours. The track keeps 3:1 against the surface (WCAG 1.4.11) with `--a63-border-input`, and Terminal sets a neutral `--a63-selection-track-off` so an off switch no longer reads as on in the phosphor colour. Fixes [#422](https://github.com/ATOM63/atom63-design-system/issues/422).
- Updated dependencies [[`cbb1046`](https://github.com/atom63/atom63-design-system/commit/cbb10468e9a4da216c7434782ff9948a9ab662ea), [`7f67c71`](https://github.com/atom63/atom63-design-system/commit/7f67c714b58a5ec7f763d0fff9bfb2f43cae4713), [`17fadda`](https://github.com/atom63/atom63-design-system/commit/17fadda05a0f1f470a0062ff10dfc22e42c328db), [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a), [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a), [`40a67e0`](https://github.com/atom63/atom63-design-system/commit/40a67e04ccab532c34b28ecc582be3cc657bec60)]:
  - @atom63/ui-foundation@0.2.0-beta.16
  - @atom63/styles@0.1.0-beta.17

## 0.2.0-beta.25

### Minor Changes

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Add Stat, a key figure on a dashboard: a label, the value in the title-1 role in tabular figures, and an optional change with its comparison (`change={{ direction, text, tone }}`, `comparison`). Direction picks the arrow and tone the colour, separately, so a rising cost can read as bad news. It renders a description list and draws no surface: put it in a Card. The shadcn bridge now defines the title-1 and subhead line-height type tokens and `--a63-text-success` it reads.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Add TabBar, the bottom navigation of a phone app: four or five destinations, each an icon over a label, with the current one marked by `aria-current`. Pass it to AppView's `tabBar` slot; `renderLink` renders destinations through a router, and `tone="accent"` colours the current one in the accent.

- [#420](https://github.com/atom63/atom63-design-system/pull/420) [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f) Thanks [@atom63](https://github.com/atom63)! - `ChatMessage` has an error state: pass `error` (the reason, such as `message.error?.message` from `@atom63/agent`) and it shows under the reply in the danger text colour, with a replaceable `errorIcon`, sets `data-state="error"`, and hides the empty content of a reply that failed before any text arrived. Put the retry button in `actions`. The contract lists the `error` state and the `chat-message-error` slot.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Item takes `tone="destructive"` for a row that removes or signs out, drawing its title and icon in the danger text colour. On an AppView panel or rail and in a Sidebar, a selected Item now fills with the control hover surface, and its accent tone keeps text contrast, instead of matching the panel surface; a filled Input or SearchField there takes the same fill so it stays visible.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - TableCell takes `emphasis`: `strong` draws a row's key column (a name, a title) at the medium weight, and `muted` draws a secondary value (a date, an id) in secondary text, without type or colour utilities on the cell.

### Patch Changes

- [#420](https://github.com/atom63/atom63-design-system/pull/420) [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f) Thanks [@atom63](https://github.com/atom63)! - `AlertAction` takes its own column beside the title and description instead of sitting over a fixed 72px reserve, so a long or translated label, or two actions, narrow the text rather than cover it.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - AppView's bottom bar stretches a single child across its width, so a ChatComposer or a full-width primary action fills the bar without a wrapper.

- [#425](https://github.com/atom63/atom63-design-system/pull/425) [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7) Thanks [@atom63](https://github.com/atom63)! - Fixes from the replication benchmark's visual judge:
  
  - Avatar initials scale with the frame, at 40% of its diameter, so two letters keep clear space to the edge and the status badge at every size and form factor ([#421](https://github.com/ATOM63/atom63-design-system/issues/421)).
  - The Aqua gloss highlight on a Button follows the button's shape: on a wide rounded rectangle it spans the face instead of floating as a pill in the middle; pill buttons keep a pill highlight ([#424](https://github.com/ATOM63/atom63-design-system/issues/424)).
  - In the Terminal theme, incoming Message bubbles draw their text in a neutral colour through the new `--a63-message-incoming-foreground` hook, so a conversation no longer reads as a run of links ([#423](https://github.com/ATOM63/atom63-design-system/issues/423)).
  - In the Terminal theme's dark mode, the hover and selection plate (`--a63-surface-control-hover`) is one step darker, so phosphor text on a selected row keeps 4.5:1.
- Updated dependencies [[`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7)]:
  - @atom63/ui-foundation@0.2.0-beta.15
  - @atom63/styles@0.1.0-beta.16

## 0.2.0-beta.24

### Minor Changes

- [#413](https://github.com/atom63/atom63-design-system/pull/413) [`df1bcf2`](https://github.com/atom63/atom63-design-system/commit/df1bcf2eedde4d3cd96f2040c44d70c5123baacf) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox` treats a `render` item as a page to read. Its chrome stays up instead of idling away, since pointer moves over an iframe never reach the lightbox and nothing could bring the chrome back ([#399](https://github.com/ATOM63/atom63-design-system/issues/399)). It shows no zoom pair and takes no pinch, double-tap, wheel or key zoom; the new `MediaLightboxItem.zoomable` turns zoom back on ([#396](https://github.com/ATOM63/atom63-design-system/issues/396)). Its slide is padded clear of the chrome, so content sized `100cqw` by `100cqh` fills the clear area, and the dialog publishes the chrome's extent as `--a63-media-lightbox-inset-top` and `--a63-media-lightbox-inset-bottom`, safe areas included. The custom box is no longer held to the photo's 92vw cap, which clipped slide-sized content. Overlay Buttons in the `actions` row take the same dark glass as the toolbar, so they hold contrast above `sm` and over light content, and the counter is no longer dimmed below AA on the themed page ([#398](https://github.com/ATOM63/atom63-design-system/issues/398)).

### Patch Changes

- [#414](https://github.com/atom63/atom63-design-system/pull/414) [`29e8260`](https://github.com/atom63/atom63-design-system/commit/29e8260c37326d457232b1d14d81255474add031) Thanks [@atom63](https://github.com/atom63)! - Button: `shape="round"` and `variant="dashed"` pills now pad their ends optically. An icon at either end sits concentric with the rounded cap (pulled out from the padding: at `md`, 8px from the edge instead of 13px), and a label at either end gets back the area the curve cuts away, r × (1 − π/4) (at `md`, about 16.4px instead of 13px). Icon-only and tile sizes, the default shape and `link` are unchanged.

- [#403](https://github.com/atom63/atom63-design-system/pull/403) [`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c) Thanks [@atom63](https://github.com/atom63)! - Contracts use the canonical state and slot names. Input, Textarea and SearchField name their keyboard focus state `focus-visible` (was `focus`), Field and LoadMoreTrigger name their resting state `rest` (was `default` and `idle`), and each keeps the earlier name as a deprecated alias (`inputStateAliases`, `fieldStateAliases`, `loadMoreTriggerStateAliases`, …). `LoadMoreTrigger` now sets `data-state="rest"` where it set `idle`, and still accepts `state="idle"`. SidebarNavTree's contract lists the `data-slot` values it renders as `slots` (`sidebarNavTreeSlots`), replacing the `parts` list (`sidebarNavTreeParts`). ToggleGroup's contract now lists the `sizes` and `tones` its props accept, with their defaults.

- [#412](https://github.com/atom63/atom63-design-system/pull/412) [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb) Thanks [@atom63](https://github.com/atom63)! - Nested `UIProvider` scopes now apply every personalization axis. A nested `radius` scope recomputes the `--radius-*` ramp and the control radius (aqua, retro and terminal keep their own control radius there), and a nested `typeScale` scope recomputes every type step at each breakpoint and window size; both used to keep the values `:root` resolved. Aqua's tinted surfaces and terminal's phosphor palette now follow a mode set on a nested scope, and a theme-only scope under a mode set by the `<html>` class, keyed to the nearest mode scope. `UIProvider mode="system"` now stamps the OS colour scheme and follows changes to it, where it always stamped light.

- [#405](https://github.com/atom63/atom63-design-system/pull/405) [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5) Thanks [@atom63](https://github.com/atom63)! - `SegmentedControl` floors every segment's hit area at 44px inside a phone layout (`data-a63-form-factor="phone"`), also where the pointer query reads fine, such as a desktop preview of the phone shell; before, sm and md segments fell short there ([#401](https://github.com/ATOM63/atom63-design-system/issues/401)). `Toaster` hides the loader's status word once a `toast.promise` settles, so a screen reader no longer reads "Loading: Success: Saved".

- [#415](https://github.com/atom63/atom63-design-system/pull/415) [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16) Thanks [@atom63](https://github.com/atom63)! - Polish from the harness design-craft skills:
  
  - Selected and current items keep their text weight, so moving the selection never reflows a row. `NavigationMenuLink` with `active` takes the selected plate (`--a63-selected-background` and `-foreground`) instead of weight 600; `SelectItem`, `SidebarMenuButton` and `SidebarNavTree` drop their weight 500 and keep their check or plate.
  - `Image` draws a 1px edge just inside the picture (primary text at 10%), so a picture close to the page colour still reads as bounded. Opt out with `[data-slot='image']::after { content: none; }`.
  - Dialog, AlertDialog, Sheet, Drawer and Card titles balance their lines when they wrap; Calendar day numbers use tabular figures; the Sidebar rail transitions only `translate` and `background-color`.
- Updated dependencies [[`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c), [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb), [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16), [`f9d873a`](https://github.com/atom63/atom63-design-system/commit/f9d873a30aca96246d75d1bd7fd8eec9a578fe55), [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5), [`c5345ca`](https://github.com/atom63/atom63-design-system/commit/c5345caa1ce855b8a7f1beebd6b9b2727446f53d)]:
  - @atom63/ui-foundation@0.2.0-beta.14
  - @atom63/styles@0.1.0-beta.15

## 0.2.0-beta.23

### Minor Changes

- [#395](https://github.com/atom63/atom63-design-system/pull/395) [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504) Thanks [@atom63](https://github.com/atom63)! - `Atom63Theme` and `UIProvider` take `formFactor`. `formFactor="phone"` stamps `data-a63-form-factor="phone"`, so an app gets a phone's type steps and control sizing without `AppView layout="phone"`, which also makes `<main>` the scroll container. The typography docs say to set the same attribute on `<html>` for portaled overlays.

- [#395](https://github.com/atom63/atom63-design-system/pull/395) [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504) Thanks [@atom63](https://github.com/atom63)! - Item fixes from the board review ([#390](https://github.com/ATOM63/atom63-design-system/issues/390), [#391](https://github.com/ATOM63/atom63-design-system/issues/391), [#392](https://github.com/ATOM63/atom63-design-system/issues/392), [#393](https://github.com/ATOM63/atom63-design-system/issues/393)).
  
  - Item titles and descriptions read the type roles: body for the title and subheadline for the description (15 and 13 at desktop, unchanged 17 and 15 on a phone), so a list no longer reads a step smaller than the prose around it. `xs` rows stay on the control ramp.
  - An `inset` ItemGroup draws a `--a63-border-subtle` hairline in light mode, where the panel fill sits within a hair of the page. Dark mode and `surface="muted"` are unchanged.
  - `ItemMedia` takes `aspect` (`square`, `portrait`, `landscape`; contract `mediaAspects`). A portrait image is 3:4 and one size step taller than a square (48×36 in an `md` row); landscape is 4:3.
  - `ItemTitle` takes `render`. Rendered as a link or button it becomes the row's primary action (a stretched link): the whole row is its hit area and draws the hover and focus ring, while buttons in ItemActions, ItemHeader and ItemFooter stay separate controls. Use it instead of `Item render={<a />}` when the row also has its own buttons.
  - The shadcn bridge defines `--a63-type-body-font-size` and `--a63-type-subhead-font-size`.

- [#380](https://github.com/atom63/atom63-design-system/pull/380) [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988) Thanks [@atom63](https://github.com/atom63)! - Add two public token slots for things consumers used to reach into internals for ([#366](https://github.com/ATOM63/atom63-design-system/issues/366), [#367](https://github.com/ATOM63/atom63-design-system/issues/367)).
  
  - `DrawerContent` takes a `gutter` prop: how far a top or bottom drawer stops short of the opposite screen edge, as a CSS length. It sets the new public `--a63-drawer-gutter` variable on that drawer's viewport; a theme or `:root` can set the same variable for every drawer. The default stays 6rem, and the resolved value stays readable as `--a63-drawer-viewport-gutter`, so existing overrides keep working.
  - `--a63-control-radius` is now documented as the public slot for the corner radius of controls in a scope. A container can set it to round the controls inside it (Button, Input, Textarea, Select, Badge, Tabs, menu triggers). Toggle, ToggleGroup and SegmentedControl keep their own slots. The radius foundation page has a new section on it.

### Patch Changes

- [#394](https://github.com/atom63/atom63-design-system/pull/394) [`4369b49`](https://github.com/atom63/atom63-design-system/commit/4369b494a2838cf68c1976f3a22b203685bb0e55) Thanks [@atom63](https://github.com/atom63)! - Button and Badge keep interpolated text in one label again. `<Button>归到「{name}」</Button>` and `<Badge>{code} {name}</Badge>` rendered each JSX child as its own flex item, so the label gap split one phrase and spaces between expressions were trimmed away. Each run of adjacent text children now goes in one `button-text` or `badge-label` span; only the space next to an icon is trimmed.

- [#397](https://github.com/atom63/atom63-design-system/pull/397) [`1206029`](https://github.com/atom63/atom63-design-system/commit/12060292b40e0704a603ab8f54484392567953dd) Thanks [@atom63](https://github.com/atom63)! - Button no longer shrinks below its label in a crowded row (`flex-shrink: 0`), so a short action such as 「写一句」 is not cut to 「写…」 by its siblings. A label wider than the whole container still truncates. CardFooter, ItemHeader, ItemFooter and ItemActions wrap, so buttons that do not fit move to the next line instead of overflowing. Follow-up to [#387](https://github.com/ATOM63/atom63-design-system/issues/387).

- [#379](https://github.com/atom63/atom63-design-system/pull/379) [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a) Thanks [@atom63](https://github.com/atom63)! - Raise the minimum `lucide-react` to `^1.78.0` (ui-react, mdx, widgets), `react-resizable-panels` to `^4.24.1` and `tailwind-merge` to `^3.7.1` (ui-react).

- [#377](https://github.com/atom63/atom63-design-system/pull/377) [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335) Thanks [@atom63](https://github.com/atom63)! - Sheet's default side is now `inline-end`: unchanged in left-to-right pages, and a sheet opens from the left in right-to-left pages. Pass `side="right"` to keep the physical right edge.
  
  SegmentedControl's track grows to the minimum touch target on a coarse pointer, because the scrolling track clips hit areas drawn outside it. In the terminal theme's dark mode the selected segment takes a phosphor-tinted plate and a brighter label than the resting segments.
  
  Toaster colours each toned toast's icon with its status colour and starts it with a visually hidden status word ("Error:", "Success:"), which the new `statusLabels` prop translates. Textarea has a RightToLeft story.

- [#384](https://github.com/atom63/atom63-design-system/pull/384) [`8ac4924`](https://github.com/atom63/atom63-design-system/commit/8ac4924d1271e9243d2061598449eb6a663b7e67) Thanks [@atom63](https://github.com/atom63)! - Readiness fixes from round 3:
  
  - AppView's side panel and docked bar default to the neutral names "Sidebar" and "Bottom bar" instead of "Library" and "Player". Pass `panelLabel` and `bottomBarLabel` to name them after what they hold.
  - EmptyErrorDetail can be controlled: `expanded`, `defaultExpanded` and `onExpandedChange`.
  - Separator, the Resizable handle and inset ItemGroup dividers stay drawn in forced-colors mode.
  - ScrollArea's `scrollFade` fades the correct horizontal edges in right-to-left scopes.
  - Input keeps its own fill, text and caret colours when the browser autofills it.
  - A horizontal ButtonGroup no longer clips its members' 44px touch targets on coarse pointers.

- [#388](https://github.com/atom63/atom63-design-system/pull/388) [`14f2481`](https://github.com/atom63/atom63-design-system/commit/14f248101418ff39e72731be3f4f82cfebbdd761) Thanks [@atom63](https://github.com/atom63)! - `ScrollableList` no longer fades the bottom of small Buttons and Toggles. The list scrolls sideways only, so it now fades only its inline edges, and it pads the row by the amount a 32px control's 44px hit area sticks out (taking it back with a negative margin, so the row keeps its height), which keeps those hit areas tappable instead of clipped. `ScrollArea`'s `scrollFade` also accepts `"horizontal"`, `"vertical"` or `"both"` to fade only the edges of the axis that scrolls; `true` still fades all four edges. Fixes [#386](https://github.com/ATOM63/atom63-design-system/issues/386).
- Updated dependencies [[`a43c257`](https://github.com/atom63/atom63-design-system/commit/a43c257d9e4141d70c9b4de4adad1d472c3a52d6), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335), [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988)]:
  - @atom63/styles@0.1.0-beta.14
  - @atom63/ui-foundation@0.2.0-beta.13

## 0.2.0-beta.22

### Patch Changes

- [#374](https://github.com/atom63/atom63-design-system/pull/374) [`9b01a87`](https://github.com/atom63/atom63-design-system/commit/9b01a875f706becf9fcd163f689e1e9484e345c9) Thanks [@atom63](https://github.com/atom63)! - Mark every client component with `'use client'` so it keeps a client boundary in React Server Components. Chart, Card, Badge, Frame, InputOTP, ScrollableList, Image, and the layout's Container, Page, GridChrome, GridGuides and GridRule called hooks without the directive, so the build shipped them unmarked and a server component that imported them failed. The layout entry now builds one file per module, as the root does, so its client components sit apart from the server-safe ones (Section, PageSkeleton, the max-width helpers).
  
  Chart's default `formatValue` now formats with a fixed `en-US` locale instead of the runtime's, so the server and the browser print the same numbers and hydration matches. Pass `formatValue` to format for the reader's locale.

## 0.2.0-beta.21

### Patch Changes

- [#370](https://github.com/atom63/atom63-design-system/pull/370) [`f00d3b0`](https://github.com/atom63/atom63-design-system/commit/f00d3b0efeacade5986cf1b97dbf12b12441ab32) Thanks [@atom63](https://github.com/atom63)! - Use menu highlights for Command results and an inset field fill for search focus.

## 0.2.0-beta.20

### Minor Changes

- [#362](https://github.com/atom63/atom63-design-system/pull/362) [`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0) Thanks [@atom63](https://github.com/atom63)! - DestinationLink no longer draws an underline by default. Its default `plain` variant is for links behind cards, titles, icons and other surfaces that carry their own cue; set `variant="inline"` for an underlined text link in prose. The `card` variant added in the previous beta is renamed `plain`, since it is now the default.

### Patch Changes

- Updated dependencies [[`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0)]:
  - @atom63/ui-foundation@0.2.0-beta.12

## 0.2.0-beta.19

### Patch Changes

- [#360](https://github.com/atom63/atom63-design-system/pull/360) [`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18) Thanks [@atom63](https://github.com/atom63)! - Add a card variant to DestinationLink for card titles and linked cards. It removes the underline and keeps link semantics, destination indicators, and keyboard focus. Inline links retain their default underline.
- Updated dependencies [[`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18)]:
  - @atom63/ui-foundation@0.2.0-beta.11

## 0.2.0-beta.18

### Minor Changes

- [#348](https://github.com/atom63/atom63-design-system/pull/348) [`d9114fe`](https://github.com/atom63/atom63-design-system/commit/d9114fed7fdbdc72762b74d1db8c8981f00fc46f) Thanks [@atom63](https://github.com/atom63)! - `Page` adds the bottom safe-area inset to its bottom padding and takes the wider side inset inline, unless `noPadding` is set. `Container` takes a `gap` prop on the spacing scale (default `8`). `Section` passes other attributes and the ref to its `<section>`, so it can be named with `aria-labelledby`, and spaces children with a flex gap. `SectionHeader` accepts inline content for `title` and `description`, takes a `titleId`, aligns with logical `start`/`center`/`end` (`left` and `right` stay as deprecated aliases), and keeps normal tracking for Chinese, Japanese and Korean in the `label` variant. `atom63 api` prints the props of the layout primitives, `atom63 component page` points at it, and `atom63 build` lists the command for each foundation primitive.

- [#349](https://github.com/atom63/atom63-design-system/pull/349) [`091a94c`](https://github.com/atom63/atom63-design-system/commit/091a94c24f70993fb7fc54f1b34b974c08ba1915) Thanks [@atom63](https://github.com/atom63)! - Button: a loading button stays focusable (`aria-disabled` and blocked clicks and submits instead of native `disabled`), so a focused submit button keeps focus when it starts loading. New `nativeButton` prop: with `render` it defaults to `false`, so a rendered link gets no `type` or native `disabled`, and `disabled` sets `aria-disabled` and blocks the click. Label text is wrapped in `.a63-Button-text` and truncates with an ellipsis; the button is capped at its container's width. Aqua icon buttons no longer clip the root, so they keep the 44px coarse-pointer hit area, and a held (`data-pressed`) button takes the system selection colours in forced-colors mode.
  
  Badge: label text is wrapped in `.a63-Badge-label` and truncates with an ellipsis; the badge is capped at its container's width.
  
  Avatar: `AvatarBadge` takes `label` (visually hidden status text) and `AvatarGroupCount` takes `label` (the count in words for assistive technology); both prop types are exported. The status badge pins to the inline end, so it mirrors in right-to-left layouts, and it draws in the text colour in forced-colors mode. `ring={true}` is deprecated in favour of `ring="unseen"`.
  
  SegmentedControl: label segments are named by their text only; `aria-label` and `title` are set only on icon segments.

- [#351](https://github.com/atom63/atom63-design-system/pull/351) [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023) Thanks [@atom63](https://github.com/atom63)! - Form controls:
  
  - `Field` takes `invalid` and `disabled` props, and a rendered `FieldError` now sets `data-invalid` on the field, so the label tints without `data-invalid="true"`. Input and Textarea draw their danger edge when their field is `aria-invalid`.
  - `FormControl` no longer overwrites the wrapped control's `data-slot` (it adds `data-form-control`) and sets `aria-invalid` only on error; `form-control` leaves the Form contract's slots. `FormMessage` is `role="alert"` only while it shows an error, without `aria-live`.
  - `Textarea` takes `maxRows` (default 12); past it, the field scrolls instead of growing.
  - On a coarse pointer, Input and the Select trigger take a 44px tap through a hit strip, and Select options grow to the 44px row height.
  - Select options wrap instead of truncating, and the popup grows up to 20rem.
  - `SelectTrigger` opens the list on Home and End, at the first or last option; in `SelectPopup`, Tab and Alt + Up Arrow select the focused option. The four gaps leave the Select contract's `knownGaps`.
  - The CLI answers for Field, Form, Select and Textarea are written guides.

- [#358](https://github.com/atom63/atom63-design-system/pull/358) [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2) Thanks [@atom63](https://github.com/atom63)! - Table, Pagination, Card and Chart reach readiness. The Table and Pagination scrollers pad their edges and take the padding back with a negative margin, so the 44px touch targets and focus rings of controls at the edge are no longer clipped. TableHead and TableCell take `align="end"`, which ends the column in tabular figures (the contract adds `aligns`); a selected row keeps the system selection colours in forced colors; an overflowing table without a caption or label stays focusable but no longer gets the English region name "Table". Previous and Next given `children` are named by them instead of an English `aria-label`, and their labels are visually hidden, not removed, on narrow screens. `CardMediaOverlayIconButton` is now a round overlay `Button` (it was a `span`), so it has a name, keyboard access and a touch target; `CardMediaOverlayTopEnd` is added and `CardMediaOverlayTopRight` is deprecated; interactive and overlay cards have a pressed state (`:active` or `data-pressed`). Chart removes the deprecated `stacked` boolean (use `layout="stacked"`), cuts long category labels with an ellipsis, and its contract lists the `chart-empty` slot and the `empty` state.

- [#357](https://github.com/atom63/atom63-design-system/pull/357) [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81) Thanks [@atom63](https://github.com/atom63)! - Form controls, round 7:
  
  - `Textarea` takes `variant` (`default`, `filled`, `plain`), the same field chrome as `Input`; the textarea contract lists the variants.
  - `SegmentedControl` scrolls the selected segment fully into view in a scrolling track, on mount and when the selection changes, and a pressed segment's content dips.
  - `FieldLabel`, `FieldLegend`, `FieldDescription`, `FieldError`, `FormDescription` and `FormMessage` wrap long words and unbroken URLs instead of widening the form.
  - Terminal light `--a63-text-tertiary` is lighter (90% of the action colour instead of 80%), so a placeholder reads clearly below the value while keeping 4.5:1.

- [#359](https://github.com/atom63/atom63-design-system/pull/359) [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038) Thanks [@atom63](https://github.com/atom63)! - Sheet takes `side="inline-start"` and `side="inline-end"`, which follow the text direction; `left` and `right` stay physical edges. The Sheet contract lists the `focus-visible` state. The Toaster's keyboard focus outline now draws on the toast and its action (it lost to Sonner's `outline: none`), and the default toast reads the overlay contract (border, gloss, texture, backdrop, shadow and radius) per theme. `DialogPanel`'s `scrollFade` now fades the panel's edge while it scrolls, in browsers with scroll-driven animations. A menu shortcut keeps its own direction, so `⌘C` stays `⌘C` in a right-to-left menu.

- [#350](https://github.com/atom63/atom63-design-system/pull/350) [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463) Thanks [@atom63](https://github.com/atom63)! - Sidebar's `side` is now logical: `left` is the inline start, so under `dir="rtl"` the desktop panel and its border sit on the right and the phone sheet opens from the right. The desktop panel pads its outer edge by the safe-area inset and reserves that width beside the content. Add `mobileTitle` and `mobileDescription` to `Sidebar` and `label` to `SidebarTrigger` for the built-in accessible names, and export `SidebarTriggerProps`.

### Patch Changes

- [#356](https://github.com/atom63/atom63-design-system/pull/356) [`06093d4`](https://github.com/atom63/atom63-design-system/commit/06093d44b3e1525c699e8806e8761fcd70daa408) Thanks [@atom63](https://github.com/atom63)! - `SectionHeader` wraps an unbroken title or description (a URL, a long compound) instead of overflowing a phone. `Container`'s grid rails set logical inline border widths. `Page` documents that inline padding belongs on a `Container`, not on Page's `className`, which would replace the safe-area inset. The data table section marks the selected row `aria-current` and wraps long values in the phone rows; the filter bar's select grows with a long option up to 20rem; the list page shows the invoice amount from 768px and in the phone row; the sign-in page keeps Page's inline safe-area inset.

- [#353](https://github.com/atom63/atom63-design-system/pull/353) [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a) Thanks [@atom63](https://github.com/atom63)! - Data and feedback components get their missing states. Pagination draws a disabled Previous or Next faded, mirrors its chevrons under `dir="rtl"`, takes `children` to replace the Previous, Next and More pages text, and its contract `linkSizes` narrows to `xs`, `sm`, `md`, `icon-xs`, `icon-sm` and `icon`. Table rows take `selected`, cells and heads take `wrap`, head and cell padding follow the density scale, and an overflowing table scroller becomes a named, focusable region. Chart gains `layout` (`grouped` or `stacked`, in the contract; `stacked` is deprecated), an empty message (`labels.empty`), tap-to-read on touch, real values below zero in the tooltip and table with a console warning, index keys, a short plot name (`labels.plot`), and whole-number ticks when every value is zero. ItemGroup is a list and its Items are list items (a link or button row is wrapped in one); interactive rows floor at `--a63-row-min-size`, have a disabled look, clamp their title and description, keep long strings inside the row, and mark selection in forced colors. Interactive Cards draw a focus-visible ring and lift, gate the hover lift and media zoom to fine pointers, read type-scale font sizes, and the cursor label uses on-media tokens. FeedbackState forwards native attributes and `ref`, takes `labels.noResults`, mounts a fresh alert for an error, wraps long titles, and its contract states are its kinds (the `idle` alias is gone). EmptyErrorDetail takes `labels` and mirrors in RTL. Skeleton keeps an edge in forced colors and sweeps toward the inline end. ChatComposer adds `submitOnEnter` (off on touchscreens) and `enterKeyHint`. The user ChatMessage bubble keeps an edge in forced colors. The shadcn bridge defines `--a63-row-min-size` and `--a63-action-disabled-opacity`.

- [#352](https://github.com/atom63/atom63-design-system/pull/352) [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f) Thanks [@atom63](https://github.com/atom63)! - Menu rows (DropdownMenu, ContextMenu, Menubar, Select and Autocomplete) are at least 44px tall on touch, cap the popup at the available width and wrap long labels, and the submenu chevron mirrors in right-to-left. `DropdownMenuContent` and `DropdownMenuSubContent` honour `portalProps.container`. `PopoverAnchor` now positions the popup, `PopoverContent` takes `anchor`, `alignOffset` and `collisionPadding`, `PopoverPortal` falls back to `PortalContainerProvider`, and the popup scrolls and wraps long strings. The Dialog close button has a 44px touch target and a pressed state, and the Sheet header leaves room for its close button. Toaster stamps the `toast`, `toast-icon` and `toast-message` slots, takes its direction from the portal region, adds the safe-area insets to its offsets, draws an outline focus ring, gives its close and action buttons the touch floor, and mounts after hydration. The dropdown-menu and toaster contracts document `inset` and the tone functions.

- [#354](https://github.com/atom63/atom63-design-system/pull/354) [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299) Thanks [@atom63](https://github.com/atom63)! - FeedbackState: `labels.titles` and `labels.descriptions` replace every built-in title and description per kind. With `state="error"` and an `Error`, the friendly description stays and `error.message` shows in a new `feedback-state-detail` line under it. The loading description no longer repeats its title. Empty: `EmptyTitle` takes a `level` prop, and long titles and descriptions wrap inside the box.

- [#355](https://github.com/atom63/atom63-design-system/pull/355) [`251c53e`](https://github.com/atom63/atom63-design-system/commit/251c53ec14d8161f7858457440c9d852ad50aa5f) Thanks [@atom63](https://github.com/atom63)! - `SidebarMenuButton` and `SidebarMenuSubButton` rows floor at `--a63-row-min-size`: 44px on a touchscreen (a touch tablet, the phone sheet), unchanged on a fine pointer. The collapsed icon rail keeps its square button.
- Updated dependencies [[`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a), [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023), [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f), [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2), [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81), [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038), [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299), [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463)]:
  - @atom63/ui-foundation@0.2.0-beta.10
  - @atom63/styles@0.1.0-beta.13

## 0.2.0-beta.17

### Minor Changes

- [#340](https://github.com/atom63/atom63-design-system/pull/340) [`84c3d08`](https://github.com/atom63/atom63-design-system/commit/84c3d085c8d2449e14d88628d4beaab21e087dc2) Thanks [@atom63](https://github.com/atom63)! - `CommandDialogPopup` sets `aria-modal="true"`, as `DialogPopup` does; `CommandDialog modal={false}` leaves it off. `CommandInput` gets a default accessible name, "Search commands", which the new `label` prop replaces; passing `aria-label` or `aria-labelledby` skips it.

### Patch Changes

- [#345](https://github.com/atom63/atom63-design-system/pull/345) [`a4ff444`](https://github.com/atom63/atom63-design-system/commit/a4ff444ae401d612979f81e145e274d11882097e) Thanks [@atom63](https://github.com/atom63)! - The app-shell block takes an optional `user` (name, an email or role line, an avatar image and account menu items) and shows it at the foot of the sidebar in an "Account" landmark; in the icon rail only the avatar shows, and the name stays the accessible name. The page templates and the app starter pass a sample user. The Sidebar's icon rail keeps an Avatar in a menu button visible instead of hiding it with the label text.

- [#344](https://github.com/atom63/atom63-design-system/pull/344) [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92) Thanks [@atom63](https://github.com/atom63)! - Built files keep `'use client'`. A post-build step puts the directive back at the top of every built file that holds a `'use client'` source module, including the `provider`, `atom63-theme` and lightbox parts entries, so React Server Components bundlers see the client boundary. Three ui-react files that also carry server-safe exports (the `theme` and `media` entries and the lightbox internals) stay unmarked.
- Updated dependencies [[`866802a`](https://github.com/atom63/atom63-design-system/commit/866802aaca193d28791737d9d0be959ce014e514)]:
  - @atom63/styles@0.1.0-beta.12

## 0.2.0-beta.16

### Minor Changes

- [#336](https://github.com/atom63/atom63-design-system/pull/336) [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de) Thanks [@atom63](https://github.com/atom63)! - Add Chart on its own entry, `import { Chart } from '@atom63/ui-react/chart'`: a small SVG line, area or bar chart (grouped or stacked) of up to five series over a categorical axis. It draws gridlines and axis labels from tokens, follows the container's width, shows a tooltip on hover and on the arrow keys, has a legend, mirrors in right-to-left text, keeps series apart by dash pattern in forced colours, and carries a data table of the same numbers that is visually hidden or shown with a toggle. It uses no charting library. The contract adds `chartTypes`, `chartSizes`, `chartColors`, `chartStates` and `chartSlots`.

- [#331](https://github.com/atom63/atom63-design-system/pull/331) [`986777c`](https://github.com/atom63/atom63-design-system/commit/986777cf20470248992e09e56ad89a3aa40fc149) Thanks [@atom63](https://github.com/atom63)! - `SheetPopup` and a modal `DrawerContent` set `aria-modal="true"`, as `DialogPopup` does; `Sheet modal={false}` and `Drawer modal={false}` leave it off. `CommandDialogPopup` gets a default accessible name from a visually hidden title, "Command palette", which the new `title` prop replaces; passing `aria-label` or `aria-labelledby` skips it. `CommandDialogPopupProps` is exported.

- [#335](https://github.com/atom63/atom63-design-system/pull/335) [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa) Thanks [@atom63](https://github.com/atom63)! - Add sortable table heads: `Table` takes a controlled `sort` and `onSortChange`, and a `TableHead` with a `sortKey` renders a sort button with a direction icon (replaceable through `sortIcon`) and carries `aria-sort` while its column is sorted. `PaginationLink`, `PaginationPrevious` and `PaginationNext` take `render` (such as a router link) and `disabled`, which drops the href and click handler, leaves the tab order and sets `aria-disabled`. Pagination's default name is now "Pagination". Autocomplete's clear button sits beside the trigger instead of on top of it. `FeedbackState` renders its title as a real `h1`–`h6`. `FormControl` lists the description id in `aria-describedby` only while a `FormDescription` renders. The table contract adds the `table-sort-button` slot and the `sort-ascending` and `sort-descending` states; the pagination contract adds the `disabled` state.

### Patch Changes

- Updated dependencies [[`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa), [`a5e997e`](https://github.com/atom63/atom63-design-system/commit/a5e997ec97a7dca091e32beb86f8b7a9c6ab00bc)]:
  - @atom63/ui-foundation@0.2.0-beta.9
  - @atom63/styles@0.1.0-beta.11

## 0.2.0-beta.15

### Minor Changes

- [#322](https://github.com/atom63/atom63-design-system/pull/322) [`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987) Thanks [@atom63](https://github.com/atom63)! - Add ArtPlate, a full-bleed picture that owns its crop and keeps a safe area for headline and product UI: art-directed phone source, focal point per breakpoint, `size` (viewport, band, card), `safeArea`, `tone`, `veil`, eager loading with `priority`, and a CSS scroll-driven `parallax` that is off under reduced motion. `Image` from `@atom63/ui-react/media` takes `srcSet`, `sizes` and art-directed `sources`, which render a native `<picture>` with native lazy loading, and `aspectRatio="fill"` for a box sized by its parent.

- [#325](https://github.com/atom63/atom63-design-system/pull/325) [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994) Thanks [@atom63](https://github.com/atom63)! - Add LayeredScene: a plate (`LayeredScenePlate`, an ArtPlate), the copy (`LayeredSceneContent`) and live product UI (`LayeredSceneStage`) in a two-row grid, with an optional inert foreground cut-out of the plate in front (`LayeredSceneForeground`, aria-hidden, no pointer events, hidden on phones unless `showOnPhone`). `placement` (center-bottom, end-bottom, start-bottom) and `width` (wide, half) place the stage. Layers use the in-context z band.

- [#314](https://github.com/atom63/atom63-design-system/pull/314) [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd) Thanks [@atom63](https://github.com/atom63)! - SegmentedControl is a radio group instead of a tab list: the root has `role="radiogroup"` and takes `aria-label` or `aria-labelledby`, each segment is a `radio`, Tab enters at the selected segment and the arrow keys move and select. The selected segment carries `data-checked` (it was `data-active`), and the indicator is placed by `--segment-indicator-*` (it was Base UI's `--active-tab-*`). `SegmentedControlProps` now extends Base UI's RadioGroup props instead of the Tabs root props. The look is unchanged. Use Tabs when the choices switch content panels.
  
  Rating draws on stars filled in `--a63-status-warning` and off stars as outlines in `--a63-border-input`, so the two differ by shape as well as colour and both reach 3:1 against the page and the panel in every theme and mode.

### Patch Changes

- [#329](https://github.com/atom63/atom63-design-system/pull/329) [`593d783`](https://github.com/atom63/atom63-design-system/commit/593d783b1d730f1eabb94039036767fbd8e54996) Thanks [@atom63](https://github.com/atom63)! - Name the AppearancePanel's segmented and swatch choice groups after their sections. `SegmentedTokenControl` and `SwatchTokenControl` take an optional `label`, passed to the group as its accessible name.

- [#315](https://github.com/atom63/atom63-design-system/pull/315) [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d) Thanks [@atom63](https://github.com/atom63)! - A nested `[data-a63-brand]` or `[data-a63-surface]` scope without a mode (a `UIProvider` that passes only `brand` or `surface`) now re-declares the mode roles that read the brand or neutral ramp: the surfaces, text, borders, `--a63-text-accent`, `--a63-focus-ring`, `--a63-selected-accent-*`, `--a63-choice-card-checked-*`, the badge, skeleton, toggle and widget mode tokens, and the Aqua and Terminal mode overrides. They follow the nearest mode scope through the new `--a63-if-light` / `--a63-if-dark` switch. Add `--a63-border-danger` for invalid control borders (step 600 at 62% in light mode, step 500 in dark mode). Input, Textarea, Select, Autocomplete, InputOTP, Checkbox and Radio draw invalid borders with it and a focused invalid border and ring with `--a63-status-danger`; LoadMoreTrigger's Retry label uses `--a63-text-danger`, and its error icon, FeedbackState's error accent and AlertDialog's destructive accent use `--a63-status-danger`.
- Updated dependencies [[`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987), [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994), [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd), [`4b4c105`](https://github.com/atom63/atom63-design-system/commit/4b4c105e0b96f8040da19b067e6222142845be7d), [`b496558`](https://github.com/atom63/atom63-design-system/commit/b496558edfb8fed1fe7a4cf89a89a56da978b5f1), [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d)]:
  - @atom63/ui-foundation@0.2.0-beta.8
  - @atom63/styles@0.1.0-beta.10

## 0.2.0-beta.14

### Minor Changes

- [#307](https://github.com/atom63/atom63-design-system/pull/307) [`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32) Thanks [@atom63](https://github.com/atom63)! - Contracts now use one name per concept. The middle size is `md` on Alert Dialog, Autocomplete, Avatar, Button Group, Dialog, Item, Table and Tabs (it was `default`), so `size="md"` type-checks on every sized component. Alert Dialog's danger variant is `error` (it was `destructive`), as on Alert and the toast. State lists use `rest`, `focus-visible`, `hover` and `current` (Badge `resting`, Breadcrumb, Item, Toggle and Toggle Group `focus`, Feedback State, Resizable, Scroll Area and Scrollable List `idle`, Form and Frame `default`, Input OTP, Navigation Menu and Sidebar Nav Tree `active`, Scroll Area `hovering`, and Accordion and Button `focusVisible`).
  
  Props keep working: each component still accepts the old size or variant and draws it as the new one (`size="default"` renders `data-size="md"`, `variant="destructive"` renders `data-variant="error"`). The state lists are not props, but their union types (such as `ButtonState`) drop the old names. A recipe override that targets `[data-size='default']` or the Alert Dialog popup's `[data-variant='destructive']` must move to the new value. `@atom63/ui-foundation` exports each old name in a `<component><List>Aliases` map and a `@deprecated` `<Type>Alias` type (for example `tabsSizeAliases` and `TabsSizeAlias`); the React props accept `TabsSize | TabsSizeAlias`. The aliases go in the next breaking release. Button's and Badge's `intent.stateAliases` entries moved to these maps.
  
  Every cross-renderer component with web axes now has an `intent` block that maps each axis to its SwiftUI enum, or says that iOS has no such axis. The CLI and the docs list the deprecated aliases with the contract.
  
  `reactRendererConformance` is now read from the cross-renderer contracts instead of a copied table, which takes about 2.7 kB gzip off `@atom63/ui-react`. Its type is `readonly ReactRendererConformanceEvidence[]`, and `ReactVerifiedContractId` is `CrossRendererContractId`. The values are unchanged.

### Patch Changes

- [#312](https://github.com/atom63/atom63-design-system/pull/312) [`336a05c`](https://github.com/atom63/atom63-design-system/commit/336a05c908f7ba943cc9cff76a62c9c9c48a1e2c) Thanks [@atom63](https://github.com/atom63)! - Vertical Tabs in the default variant: the track now grows with its stacked tabs and the raised indicator slides vertically to the selected tab.
  
  TextTicker with `autoPlay` now pauses while its text is hovered or the ticker holds focus, and renders a pause toggle (WCAG 2.2.2). The new `paused` prop hands pausing to the caller and removes the toggle; `pauseLabel` names it. Under reduced motion the ticker stays still and shows no toggle. A caller's `ref` on a marquee TextTicker now reaches the root without breaking overflow measurement; the text sits in a new `.a63-TextTicker-viewport` element that carries the clip and edge fade.

- [#313](https://github.com/atom63/atom63-design-system/pull/313) [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e) Thanks [@atom63](https://github.com/atom63)! - The root entries of `@atom63/ui-react` and `@atom63/ui-foundation` now tree-shake. Each module the root re-exports is built as its own file, and the root is a list of re-exports over them, so a bundler drops the components an app does not import. One import from `@atom63/ui-react` now costs a consumer bundle 8.6 kB gzip for `Kbd` (was 35.6 kB), 11.1 kB for `Button` (was 37.8 kB), 10.6 kB for `Separator` (was 107.2 kB) and 22.2 kB for `Dialog` (was 107.1 kB). `toast` is re-exported through the toaster module, so sonner is loaded only by apps that use the toaster or `toast`. The public exports and types are unchanged.
- Updated dependencies [[`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32), [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e)]:
  - @atom63/ui-foundation@0.2.0-beta.7

## 0.2.0-beta.13

### Minor Changes

- [#301](https://github.com/atom63/atom63-design-system/pull/301) [`5304568`](https://github.com/atom63/atom63-design-system/commit/5304568ca070b05305f865b2b8d411c8667c48b9) Thanks [@atom63](https://github.com/atom63)! - Fix the app frame findings from the readiness review. An icon-collapsed `Sidebar` hides its menu button labels visually instead of with `display: none`, so each icon-only button keeps its accessible name. The sidebar menu action and badge sit at the inline end (`inset-inline-end`) and the menu button tooltip opens on the `inline-end` side, so they no longer cover the label in right-to-left layouts. A vertical `Separator` stretches to the height of a flex row that has no set height, with a `1em` floor, instead of collapsing to zero. `Marquee` now meets WCAG 2.2.2: `pauseOnHover` defaults to `true` (hover and focus pause it), and it renders a pause toggle at the inline end, named by the new `pauseLabel` prop (default "Pause"). Passing `paused` hands pausing to the caller and the toggle is not rendered; under reduced motion the strip does not move and shows no toggle.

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

- [#304](https://github.com/atom63/atom63-design-system/pull/304) [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3) Thanks [@atom63](https://github.com/atom63)! - Fix feedback, status and media accessibility gaps from the readiness review:
  
  - `Alert`'s info, success and warning action labels use their status `-subtle-foreground` text step, so they reach 4.5:1 on the tinted fill in every theme and mode. The live region follows the tone: error and warning render `role="alert"` (assertive); default, info and success render `role="status"` (polite). Pass `role` to override.
  - `EmptyErrorDetail`'s "Show details" toggle is a muted ghost Button, so its label rests in the secondary text colour (4.5:1) instead of a 60% mix of it.
  - `FeedbackState` keeps one live region mounted in every state: polite (`role="status"`) for loading and the result states, assertive (`role="alert"`) for an error. It is no longer `aria-busy` while loading, which silenced it. Its title is a heading, level 3 unless `level` sets another.
  - `LoadMoreTrigger`'s Retry action gets a hit area of `--a63-control-min-target` (44px on coarse pointers) around its text.
  - `@atom63/mdx` `VideoBlock` does not autoplay when the reader prefers reduced motion. An autoplaying video without `controls` gets a pause and play toggle (an overlay Button named by `pauseLabel` and `playLabel`), and a decorative video without controls is `aria-hidden` instead of labelled.
  - `@atom63/widgets` controls reach a 44 physical px hit area on coarse pointers: inside a widget, a Button's hit area grows to `--widget-interaction-target` while the control keeps its 24px proportion.

- [#286](https://github.com/atom63/atom63-design-system/pull/286) [`2cea63d`](https://github.com/atom63/atom63-design-system/commit/2cea63dc522d9597dfccea2f61410c6f36ece136) Thanks [@atom63](https://github.com/atom63)! - Add `actions` and `toolbar` to `MediaLightbox`. `actions(item, index)` renders the caller's buttons in a row in the bottom dock, above the thumbnails; `toolbar(item, index)` adds controls at the start of the top-right cluster beside Close. Both are chosen per item, fade with the rest of the chrome, clear the safe areas, stay inside the focus trap, and never page, zoom or close on a press. The `Carousel` docs now point full-screen viewers to `MediaLightbox`, and the package README lists it.

- [#292](https://github.com/atom63/atom63-design-system/pull/292) [`34d8578`](https://github.com/atom63/atom63-design-system/commit/34d85787157a079355820596ddb437dea0962d97) Thanks [@atom63](https://github.com/atom63)! - Right-to-left fixes and a controlled range Slider:
  
  - `UIProvider` takes `dir` (`'ltr' | 'rtl' | 'auto'`). It sets the `dir` attribute and, for `ltr`
    and `rtl`, provides Base UI's direction to the parts inside, so a Slider under `dir="rtl"` drags
    and steps right to left. Before, Base UI parts always behaved left to right.
  - `Slider` adds `onValuesChange(values, eventDetails)`, which reports every thumb, so a ranged
    slider can be controlled. `onValueChange` still reports a plain number (the first thumb).
  - `Switch`: under `dir="rtl"` the checked thumb slides left and stays inside the track.
  - `Drawer` and `Sheet`: `left` and `right` are physical screen edges in right-to-left pages too.
    A left drawer or sheet now docks to the left edge, matching its slide, safe-area padding, swipe
    direction and inner border; before, it docked to the right.
  - `Marquee`: under `dir="rtl"` the strip scrolls right, so the loop no longer opens a gap.

### Patch Changes

- [#298](https://github.com/atom63/atom63-design-system/pull/298) [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582) Thanks [@atom63](https://github.com/atom63)! - Add the Progressive Blur contract (`progressiveBlurContract`, `progressiveBlurPositions`, `ProgressiveBlurPosition`), marked preview; `ProgressiveBlur` takes its defaults and position type from it. Map the iOS axes of Alert, Avatar, Button shape, Card, Carousel dots, Input, Item group surface, Message, Progress, Toaster and Toggle Group onto the contract intent; the contract check fails when a mapped Swift enum drifts. The catalog and the agent index now fail on a component without a contract maturity instead of calling it stable.

- [#288](https://github.com/atom63/atom63-design-system/pull/288) [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071) Thanks [@atom63](https://github.com/atom63)! - Add the danger status role: `--a63-status-danger` (step 600 in light mode, 500 in dark mode) with `-foreground`, `-subtle` and `-subtle-foreground`, for error icons, borders and tints. `--a63-action-danger` stays the danger button fill. The contrast test now checks `--a63-status-danger` (3:1) and `--a63-text-danger` (4.5:1) in every theme and mode, and `compat/a63-from-shadcn.css` maps both from `--destructive`.
  
  Alert's error tone draws its icon, border and fill from `--a63-status-danger` and its action label in `--a63-text-danger`, and its action sits at the inline end, so it no longer covers the title in right-to-left layouts. In `@atom63/mdx`, KeyIdea's eyebrow and the active PageTableOfContents link use `--a63-text-accent`; Compare's negative item, StatCard's down trend, the MermaidDiagram and live-preview error text use `--a63-text-danger`; the error Callout and Compare's negative marker use `--a63-status-danger`. The CLI agent index lists the new tokens.

- [#302](https://github.com/atom63/atom63-design-system/pull/302) [`09a3299`](https://github.com/atom63/atom63-design-system/commit/09a3299b1e7c1ce2498e3c1ed10a6f6f4ee4e7c8) Thanks [@atom63](https://github.com/atom63)! - SegmentedControl, NavigationMenu and Command now repaint their selected segment, open trigger, current link and highlighted option in the system `Highlight` colours in forced-colors mode. NavigationMenuLink draws the control focus ring as an inset outline on `:focus-visible`, and the current link (`active`) gets a heavier label, so it no longer looks like the hover fill. ChatTypingIndicator mounts its `status` region empty and then adds the label as visually hidden text, so screen readers announce it, and its dots stay visible in forced-colors mode. A streaming ChatMessage leaves off `aria-busy` while one of its direct children is a ChatTypingIndicator.
  
  Menu, DropdownMenu, ContextMenu, Menubar and Select items now draw the control focus ring as an inset outline on `:focus-visible`, on top of the highlight fill. A pointer hover still shows only the fill. Autocomplete and Command options keep focus in the input, so the highlighted option, the one Enter picks, always carries the inset ring.

- [#287](https://github.com/atom63/atom63-design-system/pull/287) [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1) Thanks [@atom63](https://github.com/atom63)! - A pressed neutral Toggle now uses the high-emphasis neutral solid (`--a63-action-neutral`), so it is clearly different from an unpressed one in every theme. Before, it used the segment plate and looked the same as an unpressed toggle. The fill is now the `--a63-toggle-on-background` and `--a63-toggle-on-foreground` tokens, and the terminal theme sets them to reverse video (phosphor ink fill, page-coloured text), because its neutral solid is close to its page. Toggle, ToggleGroup, PanelSettingButton, Radio, Rating, Progress, the shared menu recipe and Tabs now repaint their selected, pressed, checked or highlighted state in the system `Highlight` colours in forced-colors mode. Under reduced motion, an indeterminate Progress fills its track with stripes instead of a still 40% bar. Menu group labels drop their 0.75 opacity, so they meet text contrast.

- [#300](https://github.com/atom63/atom63-design-system/pull/300) [`77fd109`](https://github.com/atom63/atom63-design-system/commit/77fd109bb3277687a709be96abb7a0b280525ea9) Thanks [@atom63](https://github.com/atom63)! - An `overlay` Button in the `MediaLightbox` `toolbar` slot now takes the lightbox's own glass, the same fill, border, shadow and blur as the built-in controls beside it, instead of Button's lighter overlay fill.

- [#299](https://github.com/atom63/atom63-design-system/pull/299) [`a4188c4`](https://github.com/atom63/atom63-design-system/commit/a4188c47cab00e73439be61c39be0c2424644176) Thanks [@atom63](https://github.com/atom63)! - Icon buttons in the `MediaLightbox` `toolbar` slot now render at 44px, the same size as the built-in controls beside them, instead of Button's 40px `icon-xl` step.

- [#279](https://github.com/atom63/atom63-design-system/pull/279) [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65) Thanks [@dependabot](https://github.com/apps/dependabot)! - Depend on motion ^14.14.0 instead of ^13.1.1. Motion 14 has no breaking changes to its public API.

- [#295](https://github.com/atom63/atom63-design-system/pull/295) [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754) Thanks [@atom63](https://github.com/atom63)! - `SelectTrigger` and `AutocompleteInput` take an `invalid` prop and draw the same danger edge as `Input` when it or `aria-invalid` is set; the Autocomplete input gains a hover border. The Select contract lists an `invalid` state and the Autocomplete contract lists `hover` and `invalid`. The default `Toaster` now reads `--a63-surface-overlay`, `--a63-border-subtle`, `--a63-text-primary` and `--radius-lg` instead of the shadcn compat variables, so its toast has a fill with only `@atom63/ui-react/styles.css` installed.
  
  `SelectSeparator` and `AutocompleteSeparator` render with `role="none"`, so a separator between groups inside the open listbox no longer fails axe `aria-required-children`.

- [#305](https://github.com/atom63/atom63-design-system/pull/305) [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba) Thanks [@atom63](https://github.com/atom63)! - `Dialog`, `AlertDialog`, `Drawer`, `CommandDialog`, `ContextMenu`, `NavigationMenu` and `Autocomplete` now portal into the node from `PortalContainerProvider` when one is set, as the other overlays already did; an explicit portal `container` (or `portalContainer`) still wins. `CommandDialogPortal` is now a component instead of an alias of the Base UI part.
- Updated dependencies [[`9d419a3`](https://github.com/atom63/atom63-design-system/commit/9d419a3c93fb3bd92cbecff32176b0c637ce402c), [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582), [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071), [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1), [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754), [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba)]:
  - @atom63/styles@0.1.0-beta.9
  - @atom63/ui-foundation@0.2.0-beta.6

## 0.2.0-beta.12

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

- [#259](https://github.com/atom63/atom63-design-system/pull/259) [`105231e`](https://github.com/atom63/atom63-design-system/commit/105231e3d30eb89e3e220b548b11480282855d26) Thanks [@atom63](https://github.com/atom63)! - AppView takes `panelWidth`, the side panel's width as a CSS length (18rem by default). It sets `--a63-app-view-panel-width`, which a stylesheet can set too.

- [#271](https://github.com/atom63/atom63-design-system/pull/271) [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc) Thanks [@atom63](https://github.com/atom63)! - AppView takes a `rail` before the side panel, an `aside` after the main region (from `lg` up), and `topBarSpan="main"` to start the top bar after the rail and panel. The app-view contract adds the `topBarSpans` axis and the `app-view-rail`, `app-view-content` and `app-view-aside` slots.

- [#211](https://github.com/atom63/atom63-design-system/pull/211) [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493) Thanks [@atom63](https://github.com/atom63)! - Button takes `indicator` (`true` for an unread dot, or a count, shown as 99+ above 99) pinned to its top-end corner, with `indicatorLabel` for the text added to the accessible name. Avatar takes `shape` (`circle`, the default, or `square`) and `ring`, an accent ring set off by the page surface.

- [#208](https://github.com/atom63/atom63-design-system/pull/208) [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1) Thanks [@atom63](https://github.com/atom63)! - Button takes `shape` (`default` or `round`). `round` gives a full radius: a circle for icon sizes and a pill for labelled sizes. Web-only for now.

- [#212](https://github.com/atom63/atom63-design-system/pull/212) [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2) Thanks [@atom63](https://github.com/atom63)! - Add CarouselDots, one button per snap point with the current one marked `aria-current`. ItemGroup takes `variant` (`default` or `inset`): inset draws the group as a rounded card with hairline dividers, the grouped settings list.

- [#234](https://github.com/atom63/atom63-design-system/pull/234) [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9) Thanks [@atom63](https://github.com/atom63)! - CarouselDots takes `shape` (`dot` or `pill`) and `tone` (`neutral`, `accent` or `on-media`) from the new `dotShapes` and `dotTones` axes of the carousel contract. The default is now round dots that mark the current page by colour and sit 24px apart; pass `shape="pill"` for the previous look, where the current dot stretches into a pill. `tone="accent"` draws the current dot in the primary action colour, and `tone="on-media"` draws white dots from the `--a63-on-media-*` tokens for carousels of photos or video.

- [#233](https://github.com/atom63/atom63-design-system/pull/233) [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5) Thanks [@atom63](https://github.com/atom63)! - Add a `layout` axis to ChatComposer (`chatComposerLayouts`, `ChatComposerLayout`). The new default, `inline`, is one pill row: the attach slot, the field, then the actions and the send button. It grows into a block, with the controls in a row under the text, once the text wraps or has a line break. `layout="stacked"` keeps the previous two-row composer. The send and stop buttons are now neutral solid circles (`variant="default"`) instead of primary. A new `onVoice` prop (with `voiceIcon` and `voiceLabel`) shows a voice button in place of the send button while the field is empty.

- [#203](https://github.com/atom63/atom63-design-system/pull/203) [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89) Thanks [@atom63](https://github.com/atom63)! - Badge takes `dot` (`true` or a palette hue) for a leading category dot. ToggleGroup takes `variant` (`segmented`, the default, or `pills`) to draw its items as separate capsules for filter rows. Button gains a `dashed` variant, a pill-shaped outline with a dashed border, for add and filter affordances.

- [#187](https://github.com/atom63/atom63-design-system/pull/187) [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e) Thanks [@atom63](https://github.com/atom63)! - Components now accept the `variant` values their contracts list. `ResizableHandle` takes `variant="line" | "grip"` (`withHandle` is deprecated), `TextTicker` takes `variant="truncate" | "marquee"` (`animationType` is deprecated) and `AnimatedCheck` takes `variant="animated" | "static"` (`animate` is deprecated); each sets `data-variant`. The Table contract drops its `plain`/`framed` variants, because the framed look comes from sitting inside a `Frame`, so `tableVariants` and `TableVariant` are no longer exported from `@atom63/ui-foundation`. A test now fails when a contract lists `variants` that its React component does not accept.

- [#207](https://github.com/atom63/atom63-design-system/pull/207) [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5) Thanks [@atom63](https://github.com/atom63)! - Radio and Checkbox take `indicator` (`visible`, the default, or `hidden`): a hidden control stays focusable and announced but draws nothing, and its choice card shows a border and the focus ring. In a `size="sm"` Table, checkboxes and radios no longer add the layout margin that set the row height; their hit area is unchanged. SearchField takes `endAddon` for a control after the field. Avatar gains an `xs` size (20px).

- [#239](https://github.com/atom63/atom63-design-system/pull/239) [`b070cf4`](https://github.com/atom63/atom63-design-system/commit/b070cf4a007c8529bf6d13454e8716740c20dc5c) Thanks [@atom63](https://github.com/atom63)! - Table `size="sm"`: a row checkbox, radio or button (a row menu, an inline action) keeps its own size and hit area but counts as 1rem in the row's layout, so dense rows are 33px with any of them (they were 37px with a checkbox and 41px with a 24px row menu). Phone screens keep their controls in the row. Sidebar menu items sit 2px apart instead of 4px, a 34px row pitch.

- [#226](https://github.com/atom63/atom63-design-system/pull/226) [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3) Thanks [@atom63](https://github.com/atom63)! - Item and Carousel gain cross-renderer contracts: `ItemGroup variant="inset"` renders as `AtomListSection` in SwiftUI, and `CarouselDots` as `AtomPageDots` under a paged `TabView`. `reactRendererConformance` carries their React evidence. The Avatar contract notes the SwiftUI `AtomAvatar(badge:)` status dot and count.

- [#242](https://github.com/atom63/atom63-design-system/pull/242) [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b) Thanks [@atom63](https://github.com/atom63)! - A nested mode scope now recolours what is inside it. The Sidebar declares its `--sidebar-*` aliases again on every `[data-a63-mode]` scope inside its wrapper, so `<UIProvider mode="dark"><Sidebar>` draws a dark sidebar, with dark-mode text and active items, on a light app; before, the aliases kept the wrapper's light values. `Atom63Theme` sets `color: var(--a63-text-primary)`, so inherited text follows a nested scope too. Toaster takes `variant` (`default` or `inverse`): `inverse` draws a compact pill in `--a63-action-neutral` with the status icon after the message, for a short status such as "Scheduling message…" with `toast.loading`. ToggleGroup takes `variant="ghost"`: plain text items with a small gap, only the selected one on `--a63-selected-background` (the accent wash with `tone="accent"`), for quiet toolbar filters. SwiftUI `AtomToast` takes `variant: .inverse`, the same pill in `actionNeutral` with the symbol after the message.

- [#221](https://github.com/atom63/atom63-design-system/pull/221) [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-action-disabled-background`, `--a63-action-disabled-foreground` and `--a63-action-disabled-border`, the neutral colors of a disabled action. They alias the muted surface, surface step 9 and the subtle border in each mode, so they follow every theme, brand and surface; the label keeps about 3:1 on the fill. A disabled Button with a fill or a border (default, primary, secondary, destructive, destructive-outline, outline and dashed) now draws a grey fill, a subtle border and a muted label instead of keeping its full fill and fading only the label. Ghost, link, overlay and glass still fade only the label, now with `--a63-action-disabled-opacity`. A loading Button keeps its look.

- [#230](https://github.com/atom63/atom63-design-system/pull/230) [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d) Thanks [@atom63](https://github.com/atom63)! - Selection is neutral by default. `--a63-selected-background` is now the muted surface and `--a63-selected-foreground` the primary text color; the previous primary wash and accent text move to the new `--a63-selected-accent-background` and `--a63-selected-accent-foreground` (Tailwind `selected-accent` and `selected-accent-foreground`). Item, Table (on the container, for selected rows), SidebarMenuButton, SidebarMenuSubButton and the SidebarNavTree items take `tone` (`neutral` by default, or `accent`). SidebarNavTree's active row is now a neutral plate with primary text; `tone="accent"` keeps the accent text. Slider and Progress take `tone` (`accent` by default, or `neutral` for a primary-text fill on the muted track). Progress exports `ProgressProps`.

- [#238](https://github.com/atom63/atom63-design-system/pull/238) [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives grouped lists the iOS 26 Settings proportions. Two new tokens are declared only in the phone scope: `--a63-inset-row-min-size` (52px) and `--a63-inset-group-radius` (`--radius-2xl`, 18px at defaults). `ItemGroup variant="inset"` reads them with fallbacks: its default and `sm` rows, static or interactive, are at least 52px tall on a phone, and the card takes the 18px corner; outside a phone the rows keep their control-height floor and the card keeps `--radius-lg`. SwiftUI `AtomListSection` rows are at least 52pt tall, scaled with Dynamic Type, on an 18pt continuous corner, and `AtomToggle` and `AtomSelectionRow` drop their own 44pt floor inside a section so every row is the same height.

- [#237](https://github.com/atom63/atom63-design-system/pull/237) [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9) Thanks [@atom63](https://github.com/atom63)! - The phone form factor (`[data-a63-form-factor='phone']`) gives Switch the iOS 26 shape: a 1.375rem pill knob 1.6 times as wide as it is tall, on a track of about 63 by 28px. A new `--a63-switch-thumb-aspect` token (1 by default, a round knob) sets the knob's width over its height, and the Switch track is the knob plus one knob height of travel. `ItemGroup` gains `surface` (`card` | `muted`, default `card`, `data-surface`): `surface="muted"` fills an inset group with `--a63-surface-muted`, the grey card for a white page. SwiftUI `AtomListSection(surface: .muted)` mirrors it.

- [#240](https://github.com/atom63/atom63-design-system/pull/240) [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7) Thanks [@atom63](https://github.com/atom63)! - Button gains `tone="muted"` for ghost buttons: the glyph and label rest in the secondary text colour and go to full contrast on hover, keyboard focus, press and while a menu is open. The contract lists the tones `neutral` (default) and `muted`. Icon-only Button sizes and the Dialog close button draw their glyph from the new `--a63-control-icon-only-size-*` tokens, 24/14, 28/16, 32/18, 36/20 and 40/22, so web icon buttons get larger glyphs; labelled buttons and the iOS and phone scopes are unchanged.

- [#241](https://github.com/atom63/atom63-design-system/pull/241) [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b) Thanks [@atom63](https://github.com/atom63)! - Text without a size class now takes the body role (15/23 on the web, 17/22 in a phone scope) instead of the browser's 16/24: `@atom63/styles` sets it on `body` and `[data-a63-form-factor]`, and the `@atom63/ui-react` reset sets it on `Atom63Theme` and `UIProvider` (which used the `sm` step, 13/20, before). `html` keeps the browser size, so `1rem` is still 16px.
  
  Density now applies once, on `<html>` or on a nested scope such as `<UIProvider density="compact">`. Every `:root` token built on `--a63-space-unit` (the space steps, control heights and paddings, row padding, control, menu, toggle and trigger gaps) is declared again on `[data-a63-density]`, so a nested scope recomputes it, and the design-language and phone scopes keep their height ramp inside a density scope. `--a63-density-scale` stays 1 in every density, so compact controls scale by 0.875 (32px to 28px), rounded to whole pixels: control heights, the phone inset row floor and row block padding use `round(nearest, …, 1px)` instead of 0.79 on the root and 0.9 with unchanged spacing on a nested scope.

- [#217](https://github.com/atom63/atom63-design-system/pull/217) [`42cc6b8`](https://github.com/atom63/atom63-design-system/commit/42cc6b81bc6fc1f6b4aed43c459554d5ddbb0c89) Thanks [@atom63](https://github.com/atom63)! - `SidebarNavLinkItem` takes optional `href`, `icon` and `render` props, so an item no longer needs a
  child link element: `<SidebarNavLinkItem href="#inbox" icon={<Inbox />}>Inbox</SidebarNavLinkItem>`
  renders the anchor with the icon and label inside. Pass a router link as `render`
  (`render={<Link to="/inbox" />}`). The child-element form works as before. A link component you
  pass as the child or as `render` must spread the props it receives onto the element it renders and
  forward its ref; a wrapper that drops them loses the item's styling.

- [#228](https://github.com/atom63/atom63-design-system/pull/228) [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb) Thanks [@atom63](https://github.com/atom63)! - Adds `--a63-surface-raised-shadow`, a soft lift for borderless raised surfaces; aqua, retro and terminal point it at their own surface shadow. Card takes `variant="filled"` (muted fill, no border) and `variant="elevated"` (panel fill, soft shadow, no border). Button takes `variant="raised"` (panel fill, primary text, soft shadow, no border); with `shape="round"` it is the floating button over a map or a light photo. Web-only for now. ToggleGroup pills are now drawn by their muted fill alone, without a border. The Button contract and docs say when to use `default` (neutral solid) and `primary` (the main action in the brand colour).

- [#202](https://github.com/atom63/atom63-design-system/pull/202) [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308) Thanks [@atom63](https://github.com/atom63)! - Table takes `size` (`default`, `sm`) and `variant` (`default`, `plain`), and `TableHead` and `TableCell` take `sticky` (`start`, `end`). `sm` reads its row padding from the density contract. Item styles a row with `aria-current` or `data-selected` as current or selected. Toggle gains a `subtle` tone that shows a pressed state in the accent color with no fill.

- [#229](https://github.com/atom63/atom63-design-system/pull/229) [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-text-tertiary`, a third text grey for placeholders, meta and timestamps that keeps WCAG AA 4.5:1 on the page, panel, field fill and muted fill in every theme and mode; every field placeholder now uses it. Add `variant="filled"` (a muted fill, no resting border) and `variant="plain"` (no border or fill, a separator below) to `Input`, `InputGroup` and `SearchField`, with `inputVariants` and `InputVariant` in the input contract.

### Patch Changes

- [#231](https://github.com/atom63/atom63-design-system/pull/231) [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04) Thanks [@atom63](https://github.com/atom63)! - Size an icon inside AvatarFallback to the control icon size for the avatar's size step, so an icon fallback sits inside the filled circle.

- [#275](https://github.com/atom63/atom63-design-system/pull/275) [`60f82a5`](https://github.com/atom63/atom63-design-system/commit/60f82a530e79e693dc6343cfcca105766cfc206d) Thanks [@atom63](https://github.com/atom63)! - Calendar names each day with the full date from `Intl` ("Wednesday, September 16, 2026"), so the number on the button is part of its name, and keeps that name when a caller passes other `labels`. Weekday headers drop the `aria-label` that did not contain their visible short name.

- [#268](https://github.com/atom63/atom63-design-system/pull/268) [`82e55eb`](https://github.com/atom63/atom63-design-system/commit/82e55eb7951009488ae297d613e9ca0ece904bbc) Thanks [@dependabot](https://github.com/apps/dependabot)! - Button's default indicator name uses the count as drawn ("99+ new" above 99), so the visible count is part of the accessible name.
  
  Button `destructive-outline` draws its text in `--a63-action-danger-subtle-foreground`, which keeps AA contrast on its tint in dark mode.

- [#191](https://github.com/atom63/atom63-design-system/pull/191) [`292bd89`](https://github.com/atom63/atom63-design-system/commit/292bd899e32b8c62b9811567f4dc3047d41befe7) Thanks [@atom63](https://github.com/atom63)! - `Carousel` works in right-to-left layouts: it reads the content direction once it mounts and passes it to Embla (an explicit `opts.direction` wins), the arrow keys and the cursor indicator's halves follow the reading direction, and the previous and next buttons sit on logical edges with mirrored icons.

- [#189](https://github.com/atom63/atom63-design-system/pull/189) [`0819d54`](https://github.com/atom63/atom63-design-system/commit/0819d54264e2219b6cb049e854e2e5e9c5c7f791) Thanks [@atom63](https://github.com/atom63)! - `DialogPopup` and `SheetPopup` use `closeProps.children` as the close button's content when given, so the close icon can be replaced. `CopyButton` forwards other button props (including `onClick`, which runs before the copy), clears its reset timer on unmount, and no longer puts the copied value in its `title`, which showed it on hover; the title is the label.

- [#195](https://github.com/atom63/atom63-design-system/pull/195) [`39c39c2`](https://github.com/atom63/atom63-design-system/commit/39c39c2280cf3fdfae86572b09f8d64a1923e791) Thanks [@dependabot](https://github.com/apps/dependabot)! - Raise runtime dependency floors: `@atom63/ui-react` now needs `react-day-picker` `^10.0.2` and `react-resizable-panels` `^4.14.6`, and `@atom63/mdx` needs `shiki` `^4.5.0`.

- [#182](https://github.com/atom63/atom63-design-system/pull/182) [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-border-input`, the border for form controls a person has to find. It reaches WCAG 1.4.11's 3:1 against the page, the panel and the field fill on every theme, brand, mode and surface (surface step 10 in light mode, step 9 in dark mode, and phosphor values in the terminal theme). Input, Textarea, Select, InputOTP, Autocomplete, Checkbox, Radio, Switch and the Slider thumb now draw their borders with it; decorative edges keep `--a63-border-control`. The shadcn `input` role and the reverse shadcn bridge map to the new token.

- [#194](https://github.com/atom63/atom63-design-system/pull/194) [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3) Thanks [@atom63](https://github.com/atom63)! - Add seven semantic tokens with light and dark values: `--a63-control-outline-background`, `--a63-control-outline-hover-background` and `--a63-control-outline-hover-border` (outline Button and the button-group ConnectedPanel), `--a63-alert-background` (default Alert), `--a63-choice-card-checked-border` and `--a63-choice-card-checked-background` (a checked FieldLabel) and `--a63-surface-recessed` (the Command panel). Those recipes read the tokens instead of branching on dark mode, and look the same.

- [#213](https://github.com/atom63/atom63-design-system/pull/213) [`54ac87f`](https://github.com/atom63/atom63-design-system/commit/54ac87f0cf53ac8fcac439f8590cf3155fd49f86) Thanks [@atom63](https://github.com/atom63)! - A Drawer with `modal={false}` no longer draws a backdrop, and the page behind it stays usable: only the sheet takes pointer events. New stories show a persistent bottom sheet with snap points, a scoped dark region with `Atom63Theme`, and round overlay buttons over a photo.

- [#235](https://github.com/atom63/atom63-design-system/pull/235) [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-control-font-size-secondary`, set only by the phone form factor (subhead size, 15px). Item, Field, Form, Frame and ConnectedPanel descriptions read it with a fallback to `--a63-control-font-size-sm`, so on a phone a description sits below its 17px title and other scopes are unchanged.

- [#244](https://github.com/atom63/atom63-design-system/pull/244) [`29e5fe7`](https://github.com/atom63/atom63-design-system/commit/29e5fe7843afa99897735df73586f14c3b4389c2) Thanks [@atom63](https://github.com/atom63)! - Make Toaster and Sheet honor the nearest PortalContainerProvider so nested theme regions keep their colors and typography after portalling. Toaster now overrides Sonner's system font with the active Atom63 application font while preserving the document-body fallback when no scoped container is provided.

- [#219](https://github.com/atom63/atom63-design-system/pull/219) [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28) Thanks [@atom63](https://github.com/atom63)! - Adds `--radius-pill`, a fixed `9999px` radius that stays a circle or capsule at any size and on every radius axis value, with a `rounded-pill` Tailwind theme entry. The Tailwind `rounded-full` utility now draws `--radius-pill` too, so it is a true circle at any size; the `--radius-full` CSS variable is unchanged and stays the soft step. Components that promise a circle or pill now use `--radius-pill`: Button `shape="round"`, the dashed Button, the spinner and the indicator, Switch, Radio, Slider, the toggle-group pills, Badge and carousel dots, the input-group button, the carousel, scrollable-list and lightbox overlay buttons, the scroll-area thumb, the card overlay button and cursor label, the widget state badge, and the Avatar and WidgetAvatar fallback radius. A round Button larger than 56px is now a circle instead of a rounded square.

- [#261](https://github.com/atom63/atom63-design-system/pull/261) [`b018329`](https://github.com/atom63/atom63-design-system/commit/b0183290e065750a4d319dc30d5d975dd50d8f68) Thanks [@atom63](https://github.com/atom63)! - ScrollableList no longer scrolls vertically. Base UI sets `overflow: scroll` inline on the ScrollArea viewport, which the `overflow-y-hidden` class could not override; the list now sets `overflow-y: hidden` inline, so a row of chips (such as suggested prompts) moves only sideways.

- [#178](https://github.com/atom63/atom63-design-system/pull/178) [`76f2a23`](https://github.com/atom63/atom63-design-system/commit/76f2a23688dca40b03d3778e21ab6358d52c46e9) Thanks [@atom63](https://github.com/atom63)! - `ScrollableList` works in right-to-left layouts: it reads the scroll offset from the start edge, so the chevrons show on the correct side, point the right way and scroll in the right direction. The control wrappers' `data-side` is now `start` or `end` instead of `left` or `right`, and they are positioned with logical insets.

- [#192](https://github.com/atom63/atom63-design-system/pull/192) [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-shadow-color`, the ink of drop shadows (black in every theme). The Card, Slider, Switch and ToggleGroup recipes take their shadow and edge colors from it, and the Card media overlay takes its scrim and icon button colors from `--a63-media-stage` and `--a63-on-media-foreground`, with no visual change. The overlay's top-end corner is now logical, so it mirrors in right-to-left layouts. The reverse shadcn bridge defines the shadow, media and on-media tokens for hosts that skip the foundation.

- [#204](https://github.com/atom63/atom63-design-system/pull/204) [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160) Thanks [@atom63](https://github.com/atom63)! - SidebarNavGroup takes `collapsible` (with `defaultOpen`, or `open` and `onOpenChange`) so its label folds the group, and SidebarNavCollapsibleItem takes an `icon` for trigger-only sections. CommandInput takes `endAddon` for a shortcut hint or clear button, and `icon` to replace the built-in search icon.

- [#206](https://github.com/atom63/atom63-design-system/pull/206) [`c0c30ea`](https://github.com/atom63/atom63-design-system/commit/c0c30eafb87fa8e94c1470973af888a76e7c9923) Thanks [@atom63](https://github.com/atom63)! - SidebarMenuButton, SidebarMenuSubButton, SidebarMenuAction, SidebarGroupLabel and SidebarGroupAction now hand their children to a `render` element that has none of its own, as Base UI does, so `<SidebarMenuButton render={<a href="/inbox" />}>Inbox</SidebarMenuButton>` renders its label. A render element with its own children, and `asChild`, behave as before.

- [#177](https://github.com/atom63/atom63-design-system/pull/177) [`9e6182b`](https://github.com/atom63/atom63-design-system/commit/9e6182b6a00413aee4c57f46b54169b4d7bda951) Thanks [@atom63](https://github.com/atom63)! - `SidebarProvider` no longer takes Cmd/Ctrl+B from text fields and rich-text editors, accepts a `keyboardShortcut` prop (a key, or `false` to turn the shortcut off), and writes the `sidebar_state` cookie only when its open state is uncontrolled.

- [#193](https://github.com/atom63/atom63-design-system/pull/193) [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` takes its background from `--a63-surface-sidebar` (muted in light mode, page in dark mode) instead of branching on dark mode in its recipe; it looks the same. The reverse shadcn bridge maps `--a63-surface-sidebar` to the host's `--sidebar`, falling back to `--muted`.

- [#216](https://github.com/atom63/atom63-design-system/pull/216) [`f7b6dcb`](https://github.com/atom63/atom63-design-system/commit/f7b6dcb0f3bd52a1880a40fad31070fa094ae494) Thanks [@atom63](https://github.com/atom63)! - A selected `Table` row (`data-state="selected"`) uses the selection tint, `--a63-selected-background` and `--a63-selected-foreground`, the same as a selected `Item`, instead of a solid `--a63-action-primary` fill with its foreground. Sticky cells and the cells of a framed table lay the translucent tint over their page surface. Tables that relied on the solid accent bar now show a subtle accent wash with accent text.
- Updated dependencies [[`8eb269e`](https://github.com/atom63/atom63-design-system/commit/8eb269e4da94737df3f9f981e8d8322e4d0105ff), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`88bf796`](https://github.com/atom63/atom63-design-system/commit/88bf79612ed208ee8b1161334c17c2a1c0b95cb2), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65), [`0f850f7`](https://github.com/atom63/atom63-design-system/commit/0f850f72ab621b62fd9d7bff2dce77ccfe9de37c), [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493), [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9), [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5), [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89), [`c537c27`](https://github.com/atom63/atom63-design-system/commit/c537c278e6b56f6b5dea557ad8b22b1ef75a4ea2), [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e), [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5), [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a), [`70edde7`](https://github.com/atom63/atom63-design-system/commit/70edde79b9f3bab35680c2c471b4a23d65bb0984), [`07e274e`](https://github.com/atom63/atom63-design-system/commit/07e274ee36c53520a3e23f1617e84377f1653ed0), [`eb96ebf`](https://github.com/atom63/atom63-design-system/commit/eb96ebf97f0a13dc545a41fe2ee2d296e7627f0b), [`addae94`](https://github.com/atom63/atom63-design-system/commit/addae94c49a53d5e930509a5ab46e8b8e4955079), [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3), [`daf7330`](https://github.com/atom63/atom63-design-system/commit/daf7330537bfc8a4f6a250282fb870ddf103546d), [`d625ba1`](https://github.com/atom63/atom63-design-system/commit/d625ba141d74004dda3fe1f5d0659a8c616c0838), [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b), [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3), [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4), [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9), [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7), [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28), [`6701b2b`](https://github.com/atom63/atom63-design-system/commit/6701b2b67daf3c920c84aa87a72a498d27bf31d6), [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b), [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236), [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160), [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2), [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb), [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308), [`475d77e`](https://github.com/atom63/atom63-design-system/commit/475d77e97879e49dda3f5082a357e453cdf9c869), [`ada3ca5`](https://github.com/atom63/atom63-design-system/commit/ada3ca5b4a97a0195f7398b55146ce5929fa5566), [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f)]:
  - @atom63/ui-foundation@0.2.0-beta.5
  - @atom63/styles@0.1.0-beta.8

## 0.2.0-beta.11

### Minor Changes

- [#165](https://github.com/atom63/atom63-design-system/pull/165) [`52c5bb5`](https://github.com/atom63/atom63-design-system/commit/52c5bb52e9df8cec06492bf4fcabfa8b0f7e0ff8) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** `Calendar` and `CalendarProps` moved from the root entry to their own entry, `@atom63/ui-react/calendar`. The root entry no longer loads `react-day-picker`, so importing anything from `@atom63/ui-react` in Node (tests and SSR) no longer pays for it: about 0.8 s of the 1.1 s root import. Browser bundles are unchanged.
  
  Migration: `import { Calendar } from '@atom63/ui-react/calendar'`

- [#166](https://github.com/atom63/atom63-design-system/pull/166) [`c152bb1`](https://github.com/atom63/atom63-design-system/commit/c152bb1f2a0f3e53340d8bd0a6f9ab7ff3cab61d) Thanks [@atom63](https://github.com/atom63)! - `Page` takes a `render` prop, like the other components built on Base UI `useRender`, and accepts the props of the element it renders. It still renders `<main>` by default. Inside a shell that already owns the `main` landmark, such as `SidebarInset`, render a `div` so the document keeps one `main`: `<Page noPadding render={<div />}>`.

- [#151](https://github.com/atom63/atom63-design-system/pull/151) [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51) Thanks [@atom63](https://github.com/atom63)! - Tints and category colors are semantic roles.
  
  - `@atom63/styles` adds `-subtle` and `-subtle-foreground` pairs for destructive, info, success and warning (`--a63-action-danger-subtle`, `--a63-status-*-subtle`), and `--a63-category-<hue>`, `-subtle` and `-subtle-foreground` for all 22 palette hues, including slate, gray, zinc and stone, which had no token before. Every tint is a 14% wash mixed in oklab. The roles table exposes them as `destructive-subtle`, `info-subtle`, `success-subtle`, `warning-subtle` and `category-<hue>(-subtle)(-foreground)`.
  - The amber category uses the warning ramp, so amber chips and warning chips are one hue.
  - The `--a63-badge-*` contract tokens stay as aliases of the new roles.
  - `@atom63/ui-react`: Badge reads the semantic tints. Palette chips move from a 15% to a 14% tint, error chips from 12% to 14%, and amber chip text from amber-800 to warning-800 (amber-400 to warning-400 in dark mode).

### Patch Changes

- [#92](https://github.com/atom63/atom63-design-system/pull/92) [`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6) Thanks [@atom63](https://github.com/atom63)! - Add `--a63-badge-error-foreground` (danger 700 in light mode, danger 400 in dark mode) and use it for the `error` Badge text. The badge used the danger action fill as its text color, which fell to about 2.5:1 contrast on its tint in every dark theme.

- [#91](https://github.com/atom63/atom63-design-system/pull/91) [`5eae380`](https://github.com/atom63/atom63-design-system/commit/5eae38029e462db7ae671a4b5227d20d3cae8eb4) Thanks [@atom63](https://github.com/atom63)! - Clear the last craft-baseline violations: the ScrollableList glass control uses the overlay shadow tokens and follows the theme, the Calendar dropdown draws its focus ring on `:focus-visible` only, and the appearance swatches use the `border` token ring instead of palette colors and a `dark:` variant.

- [#86](https://github.com/atom63/atom63-design-system/pull/86) [`aec1a7d`](https://github.com/atom63/atom63-design-system/commit/aec1a7d8f1c30ede29b16bbc57d89f9d342c3f19) Thanks [@atom63](https://github.com/atom63)! - `MediaLightbox` pages like a native photo viewer. The `MediaLightbox` props API is unchanged;
  `useMediaLightbox` gains an optional `getOrigin`.
  
  - Page turns slide instead of crossfading. Once a drag locks horizontal, the photo follows the
    pointer 1:1, and its neighbours sit beside it with a gap (`--a63-media-lightbox-gap`, default
    `--a63-space-4`). On release it pages by distance or velocity and settles on a spring. Past the
    first and last item the drag meets rubber-band resistance. A flick that reverses before release
    springs back, and a press during a settle catches the photo. Arrow keys, the previous and next
    buttons and an adjacent thumbnail animate the same track; a jump of more than one item cuts. A
    two-finger trackpad swipe follows the fingers too and turns at most one page per gesture.
    Right-to-left galleries mirror, and `prefers-reduced-motion` lands every turn instantly.
  - On touch, a single tap on the photo or around it shows or hides the controls instead of
    closing the viewer. A double-tap still zooms and does not toggle. Chrome hidden by a tap stays
    hidden until the next tap; keyboard focus entering the chrome shows it. With a mouse, a click
    outside the photo still closes, and the chrome still hides after idling.
  - Below the `sm` breakpoint the photo has square corners on the black `--a63-media-stage`
    backdrop, and the caption and counter use the on-media foreground.
  - `Lightbox.Slides` now renders a `data-slot="media-lightbox-strip"` element inside the track,
    and the track sets `touch-action: none`. Slides no longer carry an inline `opacity`.
  - Closing into a thumbnail no longer flickers when the gallery was paged past it. Right before the
    closing morph measures, the lightbox scrolls the return thumbnail into view instantly (the
    overlay still covers the page), and it counts a thumbnail cut off by a scrolling ancestor as not
    visible, so a still-clipped one cross-fades instead of morphing into a hidden box.
  - `useMediaLightbox(count, { getOrigin })` takes the thumbnail for an item. With it, each page turn
    scrolls that thumbnail into view behind the lightbox, so a row of tiles follows the gallery, and
    `close()` without an argument morphs back into the thumbnail of the item on screen.
  - Closing after a page turn morphs the photo on screen. The morph used to run on the slide the
    gallery opened on, so the visible photo stayed full size and vanished with the overlay. Closing
    also no longer restarts the opening zoom when it is handed a new origin, which drew the photo
    full size for a frame just before the overlay left.
- Updated dependencies [[`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6), [`5047bc7`](https://github.com/atom63/atom63-design-system/commit/5047bc7b069223eb1949cbe4ce323bd7275a85cc), [`6c2845b`](https://github.com/atom63/atom63-design-system/commit/6c2845b4d4faeee76c0a08c10e289d6c7518c337), [`8087c69`](https://github.com/atom63/atom63-design-system/commit/8087c69bcce189266b1c90221987e654bab72f21), [`51070ad`](https://github.com/atom63/atom63-design-system/commit/51070ad6fdff5cd0666ff960b652dbee3c04a411), [`31fbb11`](https://github.com/atom63/atom63-design-system/commit/31fbb1165725b5b02abb2fefdd425882fdd6feaf), [`3d8dde4`](https://github.com/atom63/atom63-design-system/commit/3d8dde4f4ff22f529e4df60869df05bef74b8287), [`7ab659e`](https://github.com/atom63/atom63-design-system/commit/7ab659e77f34a4fe6195ef91a4102a1784931d5c), [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51)]:
  - @atom63/styles@0.1.0-beta.7
  - @atom63/ui-foundation@0.1.1-beta.4

## 0.2.0-beta.10

### Minor Changes

- [#23](https://github.com/atom63/atom63-design-system/pull/23) [`457b90e`](https://github.com/atom63/atom63-design-system/commit/457b90e066b29fac5181cb709fc349f324e9262d) Thanks [@atom63](https://github.com/atom63)! - Export the types that already appear in public signatures, so consumers can name them: `CarouselContextProps`, `CarouselOptions`, `CarouselPlugin`, `DrawerAsChildProps`, `DrawerContentProps`, `DrawerRootProps`, `ResizableOrientation`, `ScrollAreaViewportProps`, `SidebarContextProps` and `SliderRootProps` from the main entry; `VideoManagerContextType`, `VideoManagerProviderProps`, `VideoModalInteractionMode`, `VideoModalProps`, `VideoSource` and `VideoThumbnailProps` from `./media`; `LightboxTiming`, `LightboxZoomOptions`, `MediaLightboxAppearance`, `MediaLightboxItem`, `MediaLightboxItemKind`, `MediaLightboxLabels`, `MediaLightboxTransition`, `MediaLightboxVideoSource` and `MediaLightboxVideoTrack` from `./media/lightbox`; and `AppearanceMenuTriggerProps` and `CreatePersonalizationControllerOptions` from `./theme`. Types only; runtime output does not change.

### Patch Changes

- [#15](https://github.com/atom63/atom63-design-system/pull/15) [`dfe96a4`](https://github.com/atom63/atom63-design-system/commit/dfe96a4d508abb209bc4a11782252d867fac6ad7) Thanks [@atom63](https://github.com/atom63)! - Accessibility fixes found by the new automated axe checks:
  
  - `AutocompleteInput`: the built-in trigger and clear buttons, which show only an icon, now have
    accessible names ("Show suggestions" and "Clear"). Pass `aria-label` in `triggerProps` or
    `clearProps` to override them.
  - `CommandInput` now sets `aria-expanded`, which `role="combobox"` requires; the inline command list
    is always open.
  - `CommandSeparator` is now presentational, since a listbox may only own options and groups.
  - `Marquee`: under `prefers-reduced-motion` the strip stops and becomes scrollable, but it could not
    be focused, so keyboard users could not scroll it. It is now a focusable, named group while motion
    is reduced (pass `aria-label` to name each marquee); nothing changes while it animates. The
    component is now marked `'use client'`, since it reads the motion preference.

- [#76](https://github.com/atom63/atom63-design-system/pull/76) [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba) Thanks [@atom63](https://github.com/atom63)! - `@atom63/ui-foundation` exports accessibility pattern contracts: the WAI-ARIA APG dialog (modal),
  alert dialog, menu button and tabs patterns as data (`dialogModalPattern`, `alertDialogPattern`,
  `menuButtonPattern`, `tabsPattern`, `a11yPatterns`, `getA11yPattern`) with their types. The Dialog,
  AlertDialog, DropdownMenu and Tabs contracts gain an `accessibility` field that names the pattern
  the component implements, its option values and any known gaps.
  
  `AlertDialogPopup` in `@atom63/ui-react` sets `aria-modal="true"`, as the APG alert dialog pattern
  requires.

- [#83](https://github.com/atom63/atom63-design-system/pull/83) [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3) Thanks [@atom63](https://github.com/atom63)! - Close APG pattern gaps in Dialog and Accordion:
  
  - `Dialog` is now a wrapper around Base UI's `Dialog.Root` (same props) that passes `modal` to
    `DialogPopup`, which sets `aria-modal="true"` unless `modal={false}`.
  - `Accordion` keeps collapsed panels mounted and hidden by default (`keepMounted` now defaults to
    `true`), and every `AccordionTrigger` has `aria-controls` referring to its panel, expanded or
    not. With `keepMounted={false}` on the root or an `AccordionContent`, a collapsed header has no
    `aria-controls`, as before.

- [#68](https://github.com/atom63/atom63-design-system/pull/68) [`db5fadc`](https://github.com/atom63/atom63-design-system/commit/db5fadc3d5326f22a063fb2ea2dbaf78acc9e25c) Thanks [@atom63](https://github.com/atom63)! - Document the Card structure. `CardHeader` is a single row for a `CardLabel` and a `CardAction`, while `CardTitle` and `CardDescription` go inside `CardContent`. This differs from shadcn, where the title sits in `CardHeader`.

- [#47](https://github.com/atom63/atom63-design-system/pull/47) [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac) Thanks [@atom63](https://github.com/atom63)! - Fix five text-contrast issues that the Storybook axe checks started reporting once the surface mixes moved to oklab. The colors involved are unchanged on the default surfaces, so these issues predate that change; the checks did not report them before. `@atom63/styles` adds `--a63-text-danger` (danger 600 in light mode, 400 in dark mode) for danger text; `--a63-action-danger` stays the fill of danger buttons. In `@atom63/ui-react`, field and form errors and destructive menu items use `--a63-text-danger`, so they reach 4.5:1 on dark surfaces (they were about 2.7:1). A highlighted item in a primary-tone menu shows its shortcut in the highlight foreground. Sidebar and nav-tree group labels use `--a63-text-secondary` instead of a translucent foreground, which fell below 4.5:1 in the terminal theme. A selected row in a framed table fills its cells with the selection color; its white text previously sat on the page surface.

- [#85](https://github.com/atom63/atom63-design-system/pull/85) [`cc43c53`](https://github.com/atom63/atom63-design-system/commit/cc43c539453f0d8d60209d0e99c5bcc3b1edcf1a) Thanks [@atom63](https://github.com/atom63)! - Every keyboard focus ring is now an `outline`, so a component's own box-shadow can no longer hide
  it and forced-colors mode shows it.
  
  - Checkbox, Radio, Select, Input, InputGroup, Textarea, InputOTP, Autocomplete, Accordion, Slider,
    Badge, Breadcrumb, Calendar, CardLink, Carousel, Dialog close button, Item, Menubar,
    NavigationMenu, Resizable, ScrollArea, SegmentedControl, Sidebar and SidebarNavTree draw their
    ring as an outline. Elevation and inset-border shadows stay on while the element has focus, so a
    checked Checkbox, an open Accordion trigger or a Slider thumb keep their shadow.
  - Menubar, NavigationMenu and SegmentedControl draw the ring inside the item, because their lists
    scroll and clipped an outer ring. On the accent SegmentedControl the active item's ring takes the
    label colour.
  - Invalid Input, Textarea and InputOTP fields keep their danger-tinted ring.
  - The Slider thumb keeps its ring while dragged, now as an outline.
  - MediaLightbox buttons and thumbnails and the appearance VisualChoiceControl use Tailwind outline
    utilities instead of `ring-*`.
  - Rings appear at once. Recipes whose only animated shadow was the ring no longer transition
    `box-shadow`.
  - `@atom63/mdx`: MermaidDiagram draws its ring inside the stage, which its scroll container used to
    clip, and PageTableOfContents links use an outline ring, inset in the compact list.

- [#84](https://github.com/atom63/atom63-design-system/pull/84) [`8f58388`](https://github.com/atom63/atom63-design-system/commit/8f583887296639967fe0f7c183d96e496f4e6ac0) Thanks [@atom63](https://github.com/atom63)! - Keyboard focus rings are visible again where a component's own box-shadow used to replace them.
  
  - `Button` draws its focus ring as an `outline` instead of an extra box-shadow layer, so recipes
    that set a Button's shadow no longer drop the ring. This fixes `ButtonGroup` members,
    `ScrollableList` scroll buttons, `ConnectedPanel` triggers and `CopyButton`. Forced-colors mode
    now shows the ring too.
  - `ButtonGroup` members draw the ring inside their own edge, since a horizontal group scrolls and
    would clip an outer ring; on filled variants (primary, destructive, …) the ring takes the label
    colour. `ConnectedPanel` triggers also draw it inside.
  - `ToggleGroup` items, pressed ones included, keep the standalone `Toggle` outline, and the focused
    item sits above its neighbours.
  - `Tabs`: tabs draw the ring as an inset outline, so the active `attached` tab keeps it; on that
    tab it takes the label colour. Tab panels, which are tab stops, now show a ring.
  - `CommandInput`: the search row rings while the input has keyboard focus.
  - `@atom63/mdx`: `DocExample` tabs keep their ring when active, and `ImageCompare` rings the stage
    and the handle while the slider has keyboard focus.

- [#55](https://github.com/atom63/atom63-design-system/pull/55) [`7fc3f86`](https://github.com/atom63/atom63-design-system/commit/7fc3f86e4e4fe820972b417fe23f14e51f5be9c9) Thanks [@atom63](https://github.com/atom63)! - `FrameHeader` and `FrameFooter` render a `div` instead of `<header>` and `<footer>`. Outside a sectioning element those tags are page-level banner and contentinfo landmarks, so a page with two frames announced two banners and failed axe. Their props are now `div` props. Class names and slots are unchanged.

- [#34](https://github.com/atom63/atom63-design-system/pull/34) [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3) Thanks [@atom63](https://github.com/atom63)! - `@atom63/styles` no longer generates or ships `generated/atom63.figma-tokens.json`. It had no package export and no known consumer; the Figma plugin reads `@atom63/styles/figma-sync.json`, which is unchanged. `@atom63/ui-react` drops its unused direct `date-fns` dependency; `react-day-picker` still brings its own copy, so Calendar behavior does not change.

- [#56](https://github.com/atom63/atom63-design-system/pull/56) [`aa077f9`](https://github.com/atom63/atom63-design-system/commit/aa077f9b547d15ca61f21c65367b49f03ab414d1) Thanks [@atom63](https://github.com/atom63)! - Use logical directions so layouts mirror in right-to-left pages. Text alignment in AlertDialog, Drawer, Empty, Field, Item, PanelSettingButton, Sidebar and Table moves from `left` to `start`. The Card action margin, the Carousel gutter and the SidebarNavTree end corners and guide line become logical. So do the inset Sidebar margin and the Sidebar menu action with its reserved padding. SectionHeader, the grid guides and the range token control use `ms-`/`text-end`/`border-s`. Left-to-right rendering is unchanged.

- [#51](https://github.com/atom63/atom63-design-system/pull/51) [`f297a4f`](https://github.com/atom63/atom63-design-system/commit/f297a4ff8f933b52c5dac74f86f17950486fe563) Thanks [@atom63](https://github.com/atom63)! - Fix two `MediaLightbox` issues. The backdrop now sits on the same fixed `z-50` layer as the content. Before, it was `absolute` with no z-index, so a positioned page header with a z-index painted above it. `Lightbox.Portal` now keys its children, which removes the React duplicate-key warning that every open raised.

- [#22](https://github.com/atom63/atom63-design-system/pull/22) [`541e675`](https://github.com/atom63/atom63-design-system/commit/541e67582f86b9d9987b2ac41923dc9e5706ec95) Thanks [@atom63](https://github.com/atom63)! - Generate custom (`auto`) brand ramps in OKLCH instead of HSL. Each step takes its lightness and chroma from the built-in b1 ramp, with chroma scaled by the input saturation and lowered to fit the sRGB gamut. Every hue now lands at the same perceived lightness per step, so white on step 600, step 600 as text on the light page, and step 400 as text on the dark page all meet WCAG AA. Yellow and green hues used to fall as low as 1.7:1. The `applyAutoColorRamp` signature does not change.

- [#57](https://github.com/atom63/atom63-design-system/pull/57) [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217) Thanks [@atom63](https://github.com/atom63)! - Add media and on-media color tokens for controls over photos and video. Media colors are unknowable, so these tokens hold in every theme:
  
  - `--a63-media-stage` (black) and `--a63-media-scrim` (black 70%) for the area behind full-screen media.
  - `--a63-on-media-foreground`, `--a63-on-media-surface` (+ `-strong`), `--a63-on-media-border`, `--a63-on-media-ring` and `--a63-on-media-veil` (+ `-strong`) for controls that sit on it.
  
  They alias the black and white alpha steps. `compat/a63-from-shadcn` defines them too.
  
  ui-react's MediaLightbox, VideoDialog and VideoModal now read these tokens instead of literal colors. The lightbox's `--a63-lightbox-on-media-*` hooks stay and point at them. Snapping to the alpha steps moves the lightbox control backplate from 55% to 60% black, its border from 16% to 20% white and its focus ring from 85% to 90% white. VideoModal's "No video available" placeholder follows the theme's muted surface and secondary text.

- [#16](https://github.com/atom63/atom63-design-system/pull/16) [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b) Thanks [@atom63](https://github.com/atom63)! - Meet WCAG AA contrast for the primary action and badges. `--a63-action-primary` now uses brand step 600 (700 for b3), so white labels reach 4.5:1. The new `--a63-text-accent` token carries the brand as text: the per-brand `--a63-brand-text` in light mode and step 400 in dark mode. Components that used the primary fill as text now use it. Badge foregrounds move to steps 700/800, and info, success and warning get their own badge foreground tokens. The auto-contrast switch for custom brand colors moves from the 3:1 point to where near-white and near-black give equal contrast.

- [#75](https://github.com/atom63/atom63-design-system/pull/75) [`c3bdaf8`](https://github.com/atom63/atom63-design-system/commit/c3bdaf8648b67d7ce63bac343a5b9e42fafb5bae) Thanks [@atom63](https://github.com/atom63)! - Disabled buttons keep their resting background, border and link underline under the pointer.
  Switch and standalone Toggle draw their keyboard focus ring as an outline, so the ring shows in
  themes whose control shadow is `none`; before, the `none` shadow made the whole ring declaration
  invalid and no ring was drawn.
- Updated dependencies [[`657033f`](https://github.com/atom63/atom63-design-system/commit/657033fbb6460378e319e860a4391cf1053aca04), [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba), [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3), [`be6077c`](https://github.com/atom63/atom63-design-system/commit/be6077c79fc1d3126427f9e44dc8f9446a06bbcd), [`0a538ef`](https://github.com/atom63/atom63-design-system/commit/0a538ef579c3841dcfae600403ce98f47053bd52), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`948aa37`](https://github.com/atom63/atom63-design-system/commit/948aa3772be67e1a27c8e007c7e014d32a17d0ca), [`78af86a`](https://github.com/atom63/atom63-design-system/commit/78af86a8af0f89a11b536109f4a0ef6e319478db), [`0b83864`](https://github.com/atom63/atom63-design-system/commit/0b8386419fb36738ea80a142b38ba523fb281983), [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3), [`85c29a5`](https://github.com/atom63/atom63-design-system/commit/85c29a53491c3c96ca3076e0964d138d5ec9ff75), [`f321b96`](https://github.com/atom63/atom63-design-system/commit/f321b961a259bcbfe422f07387ca72856f6f912d), [`2cd2cb1`](https://github.com/atom63/atom63-design-system/commit/2cd2cb17474284abf5b58c47e864f4127190677d), [`3de1dce`](https://github.com/atom63/atom63-design-system/commit/3de1dcee52dc86436a0530d6849727705bc48945), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217), [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b), [`f89eda9`](https://github.com/atom63/atom63-design-system/commit/f89eda9abc960caf880b57b1e41f73a7b4e8dd68), [`b8a42d8`](https://github.com/atom63/atom63-design-system/commit/b8a42d86c445889f24ca80ca63e2c8433b9ae778), [`2f46468`](https://github.com/atom63/atom63-design-system/commit/2f46468f5a4b1b223f6a4235f15a47e2a0f393f4), [`38430d0`](https://github.com/atom63/atom63-design-system/commit/38430d06d2a691a43beb177906d2c8270e14b84c), [`b784cf5`](https://github.com/atom63/atom63-design-system/commit/b784cf5413e82a0343162ef1824ed73e9c19850d)]:
  - @atom63/ui-foundation@0.1.1-beta.3
  - @atom63/styles@0.1.0-beta.6

## 0.2.0-beta.9

### Patch Changes

- Updated dependencies [[`4713698`](https://github.com/atom63/atom63-design-system/commit/47136984d7c478d00f46a68b2292a71776315316), [`9a7dc5e`](https://github.com/atom63/atom63-design-system/commit/9a7dc5e6db27f5aec556808fbfb1e9b741f9b809), [`4713698`](https://github.com/atom63/atom63-design-system/commit/47136984d7c478d00f46a68b2292a71776315316)]:
  - @atom63/styles@0.1.0-beta.5

## 0.2.0-beta.8

### Patch Changes

- [#2](https://github.com/atom63/atom63-design-system/pull/2) [`12509a2`](https://github.com/atom63/atom63-design-system/commit/12509a2ee3946a15b466d1c84180bd5c92189092) Thanks [@atom63](https://github.com/atom63)! - Include the MIT `LICENSE` file in the published package. The packages were already MIT-licensed
  through `package.json`; the tarball now carries the license text as well.
- Updated dependencies [[`12509a2`](https://github.com/atom63/atom63-design-system/commit/12509a2ee3946a15b466d1c84180bd5c92189092)]:
  - @atom63/styles@0.1.0-beta.4
  - @atom63/ui-foundation@0.1.1-beta.2

## 0.2.0-beta.7

### Patch Changes

- [`11eb186`](https://github.com/atom63/atom63-design-system/commit/11eb186deebc11af95a22b67ae1dfe20d6c957dc) Thanks [@atom63](https://github.com/atom63)! - `react-hook-form` is now a peer dependency instead of a bundled dependency. `Form` binds to the
  consumer's `useForm` through react-hook-form context, so both must resolve to the same installed
  copy; a separately installed version would give each side its own context. Install
  `react-hook-form@^7.81.0` alongside `@atom63/ui-react` if your package manager does not add peers
  automatically.
- Updated dependencies [[`11eb186`](https://github.com/atom63/atom63-design-system/commit/11eb186deebc11af95a22b67ae1dfe20d6c957dc)]:
  - @atom63/styles@0.1.0-beta.3

## 0.2.0-beta.6

### Patch Changes

- `FeedbackState` icons are typed again. `icon` on the state and on each action accepts a built-in name (`alertTriangle`, `clock`, `fileSearch`, `inbox`, `refreshCw`, `searchX`, `spinner`, `wifiOff`) or any React element. Since the design system stopped depending on `@atom63/icons`, the name was typed as `string`, so names outside the new lucide map, such as `refreshCw` on retry actions, rendered no icon without a type error. Unknown names are now a type error and still render no icon at runtime. Adds the `FeedbackStateIcon` and `FeedbackStateIconName` types.

## 0.2.0-beta.5

### Patch Changes

- [`90e3bd8`](https://github.com/atom63/atom63-design-system/commit/90e3bd8efb37e43cb6c85fc99a33c3ab93438b49) Thanks [@atom63](https://github.com/atom63)! - `@atom63/ui-react/styles.css` now includes the Tailwind utility classes the components render (layout, media, toaster, and appearance controls), compiled against the Atom63 Tailwind theme. Consumers without Tailwind no longer get unstyled layouts, unsized toast icons, or a spinner that does not spin; Tailwind consumers get harmless duplicates.

## 0.2.0-beta.4

### Patch Changes

- [`1477507`](https://github.com/atom63/atom63-design-system/commit/14775071c249baffb5d3781dcc1b4bca18b99d09) Thanks [@atom63](https://github.com/atom63)! - Fix `vite dev` consumers failing to resolve the packages. The `development` and `typescript` export conditions pointed at `src/*.ts` files that are not published; they are replaced by the repo-private `@atom63/source` condition, so consumers always resolve `dist`.
- Updated dependencies [[`2a794e3`](https://github.com/atom63/atom63-design-system/commit/2a794e3c72c776b850252dbb3f7ace48d8a886ec), [`1477507`](https://github.com/atom63/atom63-design-system/commit/14775071c249baffb5d3781dcc1b4bca18b99d09)]:
  - @atom63/styles@0.1.0-beta.2
  - @atom63/ui-foundation@0.1.1-beta.1

## 0.2.0-beta.3

### Patch Changes

- [`8d6cb22`](https://github.com/atom63/atom63-design-system/commit/8d6cb2226bd72e73414536536f9a381c4c170535) Thanks [@atom63](https://github.com/atom63)! - Publish the next public beta for the Atom63 website consumer lane.

  `@atom63/styles` now publishes the shared `--font-weight-medium` token so adopters do not need app-local fallback declarations. `@atom63/ui-react` includes the first-use `Atom63Theme` boundary used by the public quickstart and website consumer contract.
- Updated dependencies [[`8d6cb22`](https://github.com/atom63/atom63-design-system/commit/8d6cb2226bd72e73414536536f9a381c4c170535)]:
  - @atom63/styles@0.1.0-beta.1

## 0.2.0-beta.2

### Patch Changes

- Pin `@base-ui/react` to the beta-validated version so public adopters do not resolve a newer Base UI release with incompatible Tooltip types.

## 0.2.0-beta.1

### Patch Changes

- Replace workspace protocol dependencies in the published React package manifest
  with registry-safe Atom63 beta versions so external consumers can install from
  npm.

## 0.2.0-beta.0

### Minor Changes

- [`0b6b2ac`](https://github.com/atom63/atom63-design-system/commit/0b6b2ac97f618e6c42d2e9aef7f400b7e2aa85c8) Thanks [@atom63](https://github.com/atom63)! - Prepare the first-wave Atom63 design-system packages for a coordinated public
  beta. Expose the CSS foundation and renderer contracts, publish the React
  runtime with `lucide-react` defaults instead of a hard `@atom63/icons`
  dependency, and document the tiered support policy for the broad React root.

  This Changeset is release-preparation metadata only. Exact prerelease versions
  must be reviewed in a final Changesets dry-run before versioning, and the first
  publication must use the npm `beta` dist-tag.

### Patch Changes

- Updated dependencies [[`0b6b2ac`](https://github.com/atom63/atom63-design-system/commit/0b6b2ac97f618e6c42d2e9aef7f400b7e2aa85c8)]:
  - @atom63/styles@0.1.0-beta.0
  - @atom63/ui-foundation@0.1.1-beta.0

## 0.1.1

### Patch Changes

- [#344](https://github.com/atom63/atom63-vite/pull/344) [`058173d`](https://github.com/atom63/atom63-vite/commit/058173d4a52a21ac2114ad201d8d441de6fb8f07) Thanks [@atom63](https://github.com/atom63)! - Wrap shared ScrollArea children in the Base UI Content part so dynamically
  growing transcripts update overflow masks and hover-revealed scrollbars.

## 0.1.0

### Minor Changes

- [#316](https://github.com/atom63/atom63-vite/pull/316) [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa) Thanks [@atom63](https://github.com/atom63)! - Add a `button-group` ConnectedPanel variant for split triggers with adjacent actions, plus a
  `forceMount` content option for panels whose children initialize asynchronously.

- [#315](https://github.com/atom63/atom63-vite/pull/315) [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0) Thanks [@atom63](https://github.com/atom63)! - Add the shared SearchField contract and React component with native search
  semantics, controlled and uncontrolled queries, clear behavior, form submission,
  disabled handling, Storybook coverage, and cross-renderer SwiftUI evidence.
  Complete renderer evidence for every canonical contract and expose EmptyTitle
  with native heading semantics.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`ae98a86`](https://github.com/atom63/atom63-vite/commit/ae98a86ed635b527e1865457e0fbedc92f4cea7f) Thanks [@atom63](https://github.com/atom63)! - Export `Toaster` and re-export `toast`. `CopyButton` already raised sonner toasts, but the package shipped no host for them, so consuming apps had to add their own sonner dependency to make package components audible. The `Toaster` reads its colors from the theme contract rather than sonner's built-in palette.

### Patch Changes

- [#280](https://github.com/atom63/atom63-vite/pull/280) [`c069a57`](https://github.com/atom63/atom63-vite/commit/c069a575b6f8bf4e3818742da3827c604fc4f480) Thanks [@atom63](https://github.com/atom63)! - Move Spinner and AnimatedCheck into the new `@atom63/icons/animated` subpath while keeping the `@atom63/ui-react` exports as compatibility bridges.

- [`869844f`](https://github.com/atom63/atom63-vite/commit/869844fab00764665f03530c9226efdbed5ee3f6) Thanks [@atom63](https://github.com/atom63)! - Move the shared Drawer component from Vaul to Base UI Drawer while preserving the Atom63 compound component API.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`3ab5e63`](https://github.com/atom63/atom63-vite/commit/3ab5e63b016b63471b59c153b37d1fbfedebe88a) Thanks [@atom63](https://github.com/atom63)! - Make `justify-content` work on Button. The label wrapper was a single content-sized flex item, so the button's own alignment had nothing to distribute and utilities like `justify-between` were silently inert. The label now stretches and inherits alignment, so trailing content (a `Kbd`, a chevron) can be pinned to the right edge. Content-sized buttons are unaffected, and full-width buttons keep centering.

- [#316](https://github.com/atom63/atom63-vite/pull/316) [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa) Thanks [@atom63](https://github.com/atom63)! - Expose controlled `CopyButtonFeedback` so asynchronous copy flows can reuse the standard motion.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Stack VideoDialog above detail modals and keep PhotoSwipe Escape from dismissing the case-study overlay.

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

- [#316](https://github.com/atom63/atom63-vite/pull/316) [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa) Thanks [@atom63](https://github.com/atom63)! - Allow consumers to forward semantic attributes to the `ScrollArea` viewport.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - ScrollableList gains `contentPad` and `controlInset` for full-bleed tracks that keep items and chevrons aligned to a narrower reading column.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Hide ScrollableList's vertical scrollbar and lock overflow-y so horizontal-only lists don't show a stray Y scrollbar.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`7484e2f`](https://github.com/atom63/atom63-vite/commit/7484e2f373d30a8a5eaf80809d82346cae1d0b05) Thanks [@atom63](https://github.com/atom63)! - Fix the mobile Sidebar drawer rendering without its chrome. The drawer's `Sheet` portals to `<body>`, so it never inherited the `--sidebar-*` aliases declared on `.a63-Sidebar-wrapper`: `background-color` resolved to an invalid value and computed to `transparent` (page content showed through), and nav items lost their hover, active, border, and focus-ring material. The aliases are now declared on `.a63-Sidebar-mobile` as well, including the dark-mode surface override. The drawer also reclaims its `--sidebar-width`, which `.a63-Sheet-popup[data-side]` was out-specifying.

- [#308](https://github.com/atom63/atom63-vite/pull/308) [`b0f4a28`](https://github.com/atom63/atom63-vite/commit/b0f4a285854a92799673d0518799e49998d36fa0) Thanks [@atom63](https://github.com/atom63)! - Align Select and other control geometry with the shared environment axes, and key Resume pan/pinch behavior to pointer modality instead of viewport width.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Restore Field layout parity with @atom63/ui (legend spacing, horizontal checkbox nudge, description tighten/balance, outline separator, disabled scope).

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Restore HoverCard sideOffset (4), radius-md, side-aware motion, and PortalContainerProvider fallback to match @atom63/ui.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Restore Input/InputGroup parity with @atom63/ui: full-width chrome, aria-invalid sync, nativeInput, type styles, role=group, addon focus (incl. textarea), context invalid, and block InputGroupTextarea.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Restore Popover PortalContainerProvider fallback and side-aware open/close motion to match @atom63/ui.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Restore Tooltip sideOffset default (4) and PortalContainerProvider fallback to match @atom63/ui; bring back handle reposition/crossfade CSS.

- Updated dependencies [[`c069a57`](https://github.com/atom63/atom63-vite/commit/c069a575b6f8bf4e3818742da3827c604fc4f480), [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1), [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1), [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0), [`475b376`](https://github.com/atom63/atom63-vite/commit/475b376ca05270b49803c8c52aa22873fc6047f4), [`28dc06b`](https://github.com/atom63/atom63-vite/commit/28dc06ba57916dd8a3f18d7a44bc0c638445549c), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`d1e3103`](https://github.com/atom63/atom63-vite/commit/d1e31032c26ede436172aea520bc1aeee26445f2), [`b0f4a28`](https://github.com/atom63/atom63-vite/commit/b0f4a285854a92799673d0518799e49998d36fa0)]:
  - @atom63/icons@0.0.1
  - @atom63/styles@0.0.1
  - @atom63/ui-foundation@0.1.0
