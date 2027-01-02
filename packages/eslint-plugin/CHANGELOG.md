# @atom63/eslint-plugin

## 0.1.0-beta.35

### Patch Changes

- [#1155](https://github.com/atom63/atom63-design-system/pull/1155) [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b) Thanks [@atom63](https://github.com/atom63)! - In the macOS theme a window's sidebar now ends in a hairline, the same one that runs under the toolbar, so the two meet instead of the toolbar's stopping at the sidebar. In every theme both lines lie on the window's surface and share one colour, and the sidebar's own button keeps its distance from the line.

- [#1162](https://github.com/atom63/atom63-design-system/pull/1162) [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41) Thanks [@atom63](https://github.com/atom63)! - A window has two grounds and one line, in every theme and mode. What it shows lies on the document surface, the way around it on the sidebar surface: on Windows that takes in the title bar, menus and tool rows, on macOS the bar stands over the content and shares its ground. Every seam between two parts is the same hairline, also under a plain title bar and over the sidebar on Windows; a theme that fills its title bar (Retro, Terminal) has its edge there and draws no second one. The sidebar surface in dark mode is the panel, a step off the page as it is in light mode, so a `Sidebar` outside a window changes in Modern and Aqua too.

## 0.1.0-beta.34

### Patch Changes

- [#1150](https://github.com/atom63/atom63-design-system/pull/1150) [`66eebc6`](https://github.com/atom63/atom63-design-system/commit/66eebc6738908b7d51136db19e88453f07fcba49) Thanks [@atom63](https://github.com/atom63)! - The CLI's index and the lint rules know `MediaFrame`, `AccordionActions`, `Empty variant="plain"` and the hover plate tokens.

## 0.1.0-beta.33

### Patch Changes

- [#1140](https://github.com/atom63/atom63-design-system/pull/1140) [`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062) Thanks [@atom63](https://github.com/atom63)! - The macOS and Windows looks draw their quiet fills a clear step off the page. `--a63-surface-muted` is `#2a2a2a` in macOS dark (was `[#252525](https://github.com/ATOM63/atom63-design-system/issues/252525)` on a `#1e1e1e` page) and `#e8e8e8` in Windows light (was `#eeeeee` on `#f3f3f3`), so chips, key caps, tracks and the selected tab show without a border. The macOS dark `--a63-text-tertiary` is a little lighter to stay readable on it.
  
  The chosen card of a segmented control is lighter than its tray in macOS dark, no longer a hole in it. The macOS Command field shrinks with a narrow screen and ends a long placeholder with an ellipsis.
  
  Button icons follow the macOS look's shorter controls: 14px in the 24px button, where a lone icon was 18px and nearly filled it. A labelled button's icon is never larger than a lone one of its size. A window toolbar keeps its 18px glyphs, sized for the capsule around them (`--a63-window-tool-icon-size`).

## 0.1.0-beta.32

### Patch Changes

- [#1134](https://github.com/atom63/atom63-design-system/pull/1134) [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537) Thanks [@atom63](https://github.com/atom63)! - New public token `--a63-surface-document`: the ground of what a window shows, such as a list of files or an open document. It is the page in every theme but Windows, where a window is a grey ground and the files sit on white (`[#191919](https://github.com/ATOM63/atom63-design-system/issues/191919)` in dark mode).
  
  The Windows theme's default blue is the one Windows 11 draws: `#0067c0` in light mode and `#4cc2ff` in dark mode, measured on 25H2. Another brand still replaces it.

## 0.1.0-beta.31

### Patch Changes

- [#1130](https://github.com/atom63/atom63-design-system/pull/1130) [`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454) Thanks [@atom63](https://github.com/atom63)! - On a phone, the tools of a window in Retro and Terminal sit on 32px plates that stand 12px apart, in the middle of the filled title bar. They filled the bar before, 4px from each other.

## 0.1.0-beta.30

### Patch Changes

- [#1111](https://github.com/atom63/atom63-design-system/pull/1111) [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237) Thanks [@atom63](https://github.com/atom63)! - A sixth theme, `windows`, draws Windows 11: lighter cards on a soft grey window ground, buttons with a firmer line at the foot, fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a solid 2px focus rectangle and the reader's own Segoe UI Variable. The accent is the system's blue for the blue brand and follows any other brand. Retro stays Windows 95 and 98, and the other themes do not change. A theme can now also set the travel of a switch (`--a63-switch-travel`), the size and the invalid edge of a checkbox (`--a63-choice-size`, `--a63-choice-invalid-shadow`), a tooltip's corner (`--a63-tooltip-radius`), the foot line of a focused field (`--a63-field-focus-line-width`), a select's own focus ring (`--a63-select-focus-ring`), a window's ground and title size (`--a63-window-background`, `--a63-window-title-font-size`) a line that marks the current sidebar row (`--a63-sidebar-mark-length`) and the weight of control labels beside the shared medium (`--a63-control-font-weight-scale`).

## 0.1.0-beta.29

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

- [#1101](https://github.com/atom63/atom63-design-system/pull/1101) [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` gains `shape="line"`, a placeholder as tall as the line of type it stands in, so the words that replace it move nothing; `tone="ink"`, drawn from the text colour of a coloured face; and `animated={false}`, a still placeholder for a board of many. Its guidance now says what to merge, what to leave out and how wide to draw text of unknown length. An `ItemTitle` that holds a `line` takes the whole row, so the line's width can be a share of it.

## 0.1.0-beta.28

### Patch Changes

- [#1095](https://github.com/atom63/atom63-design-system/pull/1095) [`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6) Thanks [@atom63](https://github.com/atom63)! - The command palette on macOS is one sheet of glass, as Spotlight is: a large field with no fill, and the results under a hairline on the same surface. A theme can set the palette's fill and corner, its field's size and its tray. The highlighted row shows again in the Modern theme and without a theme, where it had the tray's own grey. `AppMenu` takes a `title`, so a menu bar can start with a logo and the app's name in bold; the `label` stays its accessible name.
  
  Two parts for panels that float over a desktop or a picture. `Card variant="glass"` is the theme's menu material, solid where the theme's menus are. `CommandSearchField` is the palette's field on its own, for a panel that is not a command list. A dialog title cut with an ellipsis no longer cuts the edge of its first letter.

## 0.1.0-beta.27

### Patch Changes

- [#1087](https://github.com/atom63/atom63-design-system/pull/1087) [`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1) Thanks [@atom63](https://github.com/atom63)! - The token rules know the tokens that came with the macOS theme.

## 0.1.0-beta.26

### Patch Changes

- [#1053](https://github.com/atom63/atom63-design-system/pull/1053) [`9c1a7af`](https://github.com/atom63/atom63-design-system/commit/9c1a7af48cd09031f3f555032c8b3289db1d0d40) Thanks [@atom63](https://github.com/atom63)! - `no-raw-value` accepts the properties a transition names, such as `transition-[flex-grow]`: they are not values.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:
  
  - `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
  - `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
  - `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.
  
  CSS classes and `data-slot` values have not changed.

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove every deprecated name before 1.0. Each has had a replacement for several betas. `atom63/no-deprecated-value` fixes the old sizes and values, but reads its list from the contracts, so it no longer knows them in this version: run `eslint --fix` with the version you have before you upgrade. The old names:
  
  - Sizes: `size="default"` is `size="md"` on AlertDialog, Autocomplete, Avatar, ButtonGroup, Dialog, Item, Sidebar's menu button and row, Table and Tabs. AlertDialog's `size` itself is no longer deprecated.
  - Values: AlertDialog `variant="destructive"` is `"error"`; a menu's `tone="primary"` is `"accent"`; LoadMoreTrigger `state="idle"` is `"rest"`; Avatar `ring={true}` is `ring="unseen"`; GridChrome `tone="default"` is `"neutral"`; SectionHeader `align="left"` and `"right"` are `"start"` and `"end"`.
  - Props: `asChild` on BreadcrumbLink, DrawerTrigger, DrawerClose and the Sidebar parts is `render`; Dialog `bottomStickOnMobile` is `mobilePlacement` (`"bottom"`, the default, or `"center"`); ResizableHandle `withHandle` is `variant="grip"`; AnimatedCheck `animate={false}` is `variant="static"`; TextTicker `animationType="marquee"` is `variant="marquee"`.
  - Exports: `CardMediaOverlayTopRight` is `CardMediaOverlayTopEnd`; `gridChromeStyle` is gone (GridChrome draws its own `tone` and `lineStyle`); the type `DrawerAsChildProps` is `DrawerRenderProps`; the `*Alias` types and alias maps of `@atom63/ui-foundation` are gone.

## 0.1.0-beta.25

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

- [#1021](https://github.com/atom63/atom63-design-system/pull/1021) [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368) Thanks [@atom63](https://github.com/atom63)! - The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
  Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
  `--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
  `GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `PageTitle` publishes `--a63-page-title-bar-size` on the element around it: how far down the scrolling area its bar
  reaches, safe area included. A filter row, a step rail or a section header sticks right under the title with
  `top: var(--a63-page-title-bar-size)`. In an `AppView` with a top bar that scrolls the document, the title's bar now sticks
  under that top bar instead of behind it, and the safe area is counted once. The compact title no longer stays hidden
  after a fast scroll.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Neutral status marks have public tokens: `--a63-status-neutral` (`bg-status-neutral`) for a quiet or settled dot, step
  or timeline marker, and `--a63-status-neutral-strong` (`bg-status-neutral-strong`) for a done one or the one that leads.
  Both are fills at 3:1 on every surface, in every theme and mode, and at least 2:1 apart from each other.

## 0.1.0-beta.24

### Patch Changes

- [#993](https://github.com/atom63/atom63-design-system/pull/993) [`992ffb2`](https://github.com/atom63/atom63-design-system/commit/992ffb2194ab5ee48153a48c6b2da45497e8ae81) Thanks [@atom63](https://github.com/atom63)! - Retro: filled Buttons draw their bevel at the edge. A 2px border in the fill colour used to push the inset bevel inwards, which left a second ring that round buttons showed as crescents. The hard drop under controls is lighter too, so the bevel and its shadow no longer read as one thick band. The theme-private `--retro-bevel-drop-soft` is gone; `--retro-bevel-drop` takes its value.
  
  ButtonGroup: quiet members (secondary, outline, ghost, link) keep the control border width in every theme. In Aqua a run of secondary Buttons had lost its outline and seams.

- [#1001](https://github.com/atom63/atom63-design-system/pull/1001) [`4e9b848`](https://github.com/atom63/atom63-design-system/commit/4e9b848aad7b06af986f89665d301d9ba5f788f8) Thanks [@atom63](https://github.com/atom63)! - Retro, dark: a lighter charcoal face and a darker line, so both halves of every groove and bevel show. Coloured text, status fills and field edges move up with it. A theme can now colour the Calendar's today dot with `--a63-calendar-today-mark`; only Retro does.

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

## 0.1.0-beta.23

### Patch Changes

- [#989](https://github.com/atom63/atom63-design-system/pull/989) [`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07) Thanks [@atom63](https://github.com/atom63)! - The appearance panel looks right in Aqua again. Its trays of cards (`VisualChoiceControl`, `SwatchTokenControl`) are a quiet well with a raised plate instead of SegmentedControl's gel stretched over a card, through the new `--a63-segment-card-*` hooks. The Aqua theme preview is the solid action colour with the theme's gloss, so it reads as one set with the other three. The other themes do not change.

## 0.1.0-beta.22

### Patch Changes

- [#978](https://github.com/atom63/atom63-design-system/pull/978) [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its Buttons as early Mac OS X gel: a pill with a light fill, dark text, a glow along the bottom, a highlight at the top and an edge mixed from the button's own colour. It follows the brand and the radius axis, and a ButtonGroup reads as one gel bar. Other themes render as before. A theme can now style Buttons alone through optional hooks (`--a63-action-control-*`, `--a63-action-primary-background`, `--a63-action-destructive-background` and their `-hover-background` and `-label`), each of which follows its shared token when unset. The `--a63-action-control-{border-width,radius,shadow,text-shadow,gloss,highlight}` aliases are no longer declared by default; read the matching `--a63-control-*` token instead.

- [#981](https://github.com/atom63/atom63-design-system/pull/981) [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c) Thanks [@atom63](https://github.com/atom63)! - Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.

- [#982](https://github.com/atom63/atom63-design-system/pull/982) [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its form controls in the same early Mac OS X gel as its Buttons and Tabs: Checkbox and Radio beads with a dark mark, a Select with a blue end behind its arrow, a blue Slider bead in a groove, a gel Progress bar that rolls barber-pole stripes while its value is unknown, and blue ScrollArea thumbs. Text fields are nearly square. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-choice-*`, `--a63-select-*`, `--a63-slider-*`, `--a63-progress-*` and `--a63-scrollbar-*`.

- [#984](https://github.com/atom63/atom63-design-system/pull/984) [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a) Thanks [@atom63](https://github.com/atom63)! - Aqua draws its overlays as early Mac OS X did: square, pinstriped menus with a solid brand row that runs edge to edge, groups parted by a gap instead of a line, pinstriped Dialogs and Popovers without the glass sheen, and pale yellow Tooltips. The main Button in a Dialog or AlertDialog footer pulses three times when it opens, and stays still under `prefers-reduced-motion`. Carousel and ScrollableList arrows are round gel, and an inset Sheet takes `--a63-overlay-radius`. Other themes look as before. A theme can set these alone through optional hooks: `--a63-menu-item-margin-inline`, `--a63-menu-item-edge-inset`, `--a63-menu-separator-height`, `--a63-menu-highlight-accessory-color`, `--a63-tooltip-*`, `--a63-dialog-action-*` and, for floating round controls such as Carousel arrows, `--a63-overlay-control-*`.

- [#985](https://github.com/atom63/atom63-design-system/pull/985) [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c) Thanks [@atom63](https://github.com/atom63)! - Aqua sets text in Lucida Grande, as early Mac OS X did, with Go as the open substitute on other systems. Import `@atom63/styles/fonts/go` to serve Go; its files load only while Aqua is on. A theme can now name the app's face with `--a63-font-face`, and a font the user picks still wins.

- [#977](https://github.com/atom63/atom63-design-system/pull/977) [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4) Thanks [@atom63](https://github.com/atom63)! - The theme gives the default and the user's choice wins: every personalization axis now works in every theme.
  
  - The font axis takes a new value, `theme`, which is the default and keeps the theme's own faces. `sans`, `serif`,
    `mono` and `pixel` are the user's choice and reach every control in every theme, so Terminal can be set in a serif.
    **Set `font: 'theme'` in your `defaultState`**: a stored or default `sans` now also changes Terminal's controls to sans.
  - Surface tint and translucent panels reach the page and panel fills of Aqua and Terminal. At 0% and solid, both themes
    look as before, apart from Aqua's dark page, one point less blue.
  - `AppearancePanel` offers "Theme" as the first font.

## 0.1.0-beta.21

### Patch Changes

- [#965](https://github.com/atom63/atom63-design-system/pull/965) [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-paper` and `--a63-paper-foreground` (`bg-paper`, `text-paper-foreground`) for objects drawn as physical paper: a printed page, a resume preview, a sticky note. They are white and black in every theme and mode. For coloured paper, mix a category hue into each.

## 0.1.0-beta.20

### Patch Changes

- [#962](https://github.com/atom63/atom63-design-system/pull/962) [`1fd68a3`](https://github.com/atom63/atom63-design-system/commit/1fd68a38e6d9d49f3939a558397fd56238c8f108) Thanks [@atom63](https://github.com/atom63)! - A Card inside a Dialog, Sheet, Drawer, Popover or FramePanel draws a tighter corner, so it is never rounder than the surface around it. In a rounded panel you draw yourself, pass the new `nested` prop. The compact `settings-section` does. Corners that nest are now an agent rule and part of the craft rubric's Alignment criterion.

## 0.1.0-beta.19

### Patch Changes

- [#892](https://github.com/atom63/atom63-design-system/pull/892) [`a191759`](https://github.com/atom63/atom63-design-system/commit/a191759da06464e7a6e1e55f6f87359391de9209) Thanks [@atom63](https://github.com/atom63)! - The source rules no longer read a string that names something as a class list. The value of an `id`, `key` or `name` (`id: 'ease-in-out'`, `<input name="shadow-lg">`) and a key read out of a map (`tokens['text-primary']`) are skipped, so `raw-motion`, `token-role` and the other utility rules stop flagging identifiers that happen to look like utilities. The same words in a class string, an array or a `cva()` map are still flagged.

## 0.1.0-beta.18

### Patch Changes

- [#886](https://github.com/atom63/atom63-design-system/pull/886) [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64) Thanks [@atom63](https://github.com/atom63)! - Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.

## 0.1.0-beta.17

### Patch Changes

- [#851](https://github.com/atom63/atom63-design-system/pull/851) [`857af1d`](https://github.com/atom63/atom63-design-system/commit/857af1dae6848378e8960f648d7b50af87fde0a3) Thanks [@atom63](https://github.com/atom63)! - Add Meter (Base UI Meter): a measured amount within a known range, such as storage used, a quota or a battery level. It composes Progress's look, with MeterLabel, MeterTrack, MeterIndicator and MeterValue parts and the same tone and value tone. The part-placement lint knows Meter's parts.

- [#857](https://github.com/atom63/atom63-design-system/pull/857) [`6b999e4`](https://github.com/atom63/atom63-design-system/commit/6b999e4dc16263e1c129aef138dd1c5f449237eb) Thanks [@atom63](https://github.com/atom63)! - The part-placement data knows ComboboxChipsInput belongs inside ComboboxChips.

- [#858](https://github.com/atom63/atom63-design-system/pull/858) [`5bd6096`](https://github.com/atom63/atom63-design-system/commit/5bd6096a8eb229d523404b1f0dc19801f3af00ea) Thanks [@atom63](https://github.com/atom63)! - The OS chrome tokens (`--a63-os-*`: title bar and caption-button geometry, launcher sizes, the Windows caption and taskbar paint) are now design data: `@atom63/design`'s `tokens/os.resolver.json`, an `os` axis with `macos` (the default, also on `:root`) and `windows` contexts, built to `@atom63/styles`'s `tokens/os.css`. The keywords and the 100% sizes DTCG has no type for are in `os.native.css`. `@atom63/styles/os/macos` and `/os/windows` import it and keep only the legacy `--os-*` aliases and the Windows slot rules. The Windows caption and taskbar paints now mix in oklab, so on a tinted surface (mauve, sage, sand) they keep its hue instead of drifting toward red; gray is unchanged. macOS no longer declares `--a63-os-flyout-width-start-menu: unset`, which never resolved and did nothing. The tokens now sit in the `a63.tokens` cascade layer like every other token, and appear in the token manifest (tier internal), so `@atom63/eslint-plugin` now knows them as internal tokens.
  
  The Windows caption and taskbar paints also recompute in a nested color scope: a `[data-a63-surface]`, `[data-a63-brand]`, `[data-a63-mode]` or `[data-a63-theme]` region inside `[data-a63-os='windows']` used to keep the colors the Windows element resolved (a mauve region showed gray captions, a dark region light ones). A new resolver extension, `gate`, re-declares those tokens on every color scope behind an internal `--a63-if-os-windows` switch, so they resolve only where the nearest OS scope is Windows and stay unset under macOS.
  
  The Windows caption and taskbar hover fills step down from 9% to 6% of the text color, the weight of Windows 11's subtle hover fill. At 9% the caption glyph fell to 4.45:1 on its hover fill in the Terminal theme's dark mode; at 6% it holds 4.5:1 everywhere.

- [#872](https://github.com/atom63/atom63-design-system/pull/872) [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62) Thanks [@atom63](https://github.com/atom63)! - Draw secondary text over media and on a weather face with `mix-blend-mode: plus-lighter` instead of a faded white. New tokens `--a63-on-media-muted-foreground` and `--a63-on-media-muted-blend`, and `--a63-weather-muted-blend` beside `--a63-weather-muted-foreground`; the utilities `text-on-media-muted` and `text-weather-muted` set each ink with its blend. Plus-lighter adds 60% white to the ground instead of mixing 70% white into it, so the line keeps the picture's or the sky's hue instead of turning a milky grey, and on every weather tone it reads no lower than before. Aqua, retro and terminal keep the normal blend (a dark text-shadow or an opaque ink), and forced colors turn both blends to `normal`.
  
  Consumers: `--a63-weather-muted-foreground` is now white at 60% in the default and modern themes. Draw it with `text-weather-muted` (or add `mix-blend-mode: var(--a63-weather-muted-blend)`) and put `isolate` on the weather face; without the blend the line is fainter than before.

## 0.1.0-beta.16

### Patch Changes

- [#836](https://github.com/atom63/atom63-design-system/pull/836) [`a4dee6c`](https://github.com/atom63/atom63-design-system/commit/a4dee6c87d7408ca8a90d7bc49b2ff631c941325) Thanks [@atom63](https://github.com/atom63)! - AlertDialog takes a `container`: the alert dialog renders into that element and covers only it, traps focus in the popup, and leaves the page scrolling and in reach (so the popup no longer claims `aria-modal`, and it does not stick to the bottom on a phone). A confirmation that belongs to one region, such as a chat panel, no longer needs a hand-built popup around the AlertDialog parts.
  
  A new `part-within-root` rule in `@atom63/eslint-plugin` reports a part placed outside the root its recipe styles it under, such as an `AlertDialogHeader` inside a hand-built `DialogPrimitive.Popup` or a `CardTitle` inside a `DialogPopup`. Since beta.45 the recipes style parts only inside their root's class, so such a part renders unstyled. It is on in `recommended`.

## 0.1.0-beta.15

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

## 0.1.0-beta.14

### Patch Changes

- [#798](https://github.com/atom63/atom63-design-system/pull/798) [`f22e611`](https://github.com/atom63/atom63-design-system/commit/f22e6118d454a0957b018d952e4b41aeb41fdfdc) Thanks [@atom63](https://github.com/atom63)! - `atom63 check` reports the composition policies: each policy's budget, with the lint findings that break it, or a note that only a render or a review holds it, so a pass never claims a budget it did not test. `@atom63/eslint-plugin` exports the policies as `@atom63/eslint-plugin/core/policies`.

## 0.1.0-beta.13

### Patch Changes

- [#797](https://github.com/atom63/atom63-design-system/pull/797) [`4387f4d`](https://github.com/atom63/atom63-design-system/commit/4387f4d939c06470d7c5763ce0af747ea287ea1f) Thanks [@atom63](https://github.com/atom63)! - The `accent-cues` policy text now says what counts as a cue and what does not.

- [#779](https://github.com/atom63/atom63-design-system/pull/779) [`472239a`](https://github.com/atom63/atom63-design-system/commit/472239afbf59182b5f0745e5da494a65986583ad) Thanks [@atom63](https://github.com/atom63)! - `single-primary` reads its budget from the design system's composition policies (`packages/design/policies/composition.json`) instead of a constant. Behaviour is unchanged: one primary Button per view.

- [#793](https://github.com/atom63/atom63-design-system/pull/793) [`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-category-foreground` (`text-on-category-foreground`): the white glyph or label on a solid category fill, such as an app-icon plate. Every category hue mixed 80% with 20% `--a63-media-stage` gives it 3:1; a browser test holds that. Closes [#783](https://github.com/ATOM63/atom63-design-system/issues/783).

- [#788](https://github.com/atom63/atom63-design-system/pull/788) [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775) Thanks [@atom63](https://github.com/atom63)! - Add the public, read-only `--a63-on-media-shadow` and `--a63-on-media-shadow-strong`, with the `text-shadow-on-media(-strong)` and `drop-shadow-on-media(-strong)` utilities, for a bare mark or label drawn straight on a photo or wallpaper. Each is one shadow with no spread, so it works as `text-shadow` and inside `filter: drop-shadow()`. Closes [#784](https://github.com/ATOM63/atom63-design-system/issues/784).

- [#787](https://github.com/atom63/atom63-design-system/pull/787) [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed) Thanks [@atom63](https://github.com/atom63)! - Make the theme-following control details public so products stop reading internal tokens for control-like surfaces of their own: `--a63-control-radius` (overridable, in Corner radius), and read-only `--a63-field-shadow`, `--a63-surface-inner-shadow`, `--a63-surface-backdrop` (Elevation) and `--a63-control-feedback-duration` / `--a63-control-feedback-ease` (Motion). Closes [#785](https://github.com/ATOM63/atom63-design-system/issues/785).

## 0.1.0-beta.12

### Patch Changes

- [#776](https://github.com/atom63/atom63-design-system/pull/776) [`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd) Thanks [@atom63](https://github.com/atom63)! - Make the tokens products already read for floating material, borders and widget tiles public and read-only: `--a63-scrim`, `--a63-overlay-gloss`, `-texture-image`, `-texture-blend`, `-inner-shadow`, `-border-style`, `--a63-surface-border-width` and `-style`, `--a63-control-border-width`, and a new "Widget surface" group with the `--a63-widget-*` contract and the weather face's foreground, muted foreground, divider and text shadow. `internal-token` no longer flags reading them, and now fixes `--a63-action-control-border-width` to `--a63-control-border-width`.

## 0.1.0-beta.11

### Patch Changes

- [#720](https://github.com/atom63/atom63-design-system/pull/720) [`1be652b`](https://github.com/atom63/atom63-design-system/commit/1be652b414f685c1e4640d298c3b506d7220887a) Thanks [@atom63](https://github.com/atom63)! - `no-deprecated-value` now applies a contract's deprecated aliases only to the parts that take them (the parts whose source resolves the alias, with their exported aliases), not to every component whose name starts with the contract's. `<AlertDialogAction variant="destructive">` and `<AlertDialogCancel size="default">`, which take Button's values, are no longer reported or rewritten to an invalid value ([#698](https://github.com/ATOM63/atom63-design-system/issues/698)).

- [#720](https://github.com/atom63/atom63-design-system/pull/720) [`1be652b`](https://github.com/atom63/atom63-design-system/commit/1be652b414f685c1e4640d298c3b506d7220887a) Thanks [@atom63](https://github.com/atom63)! - `unknown-token` (and `atom63-craft-css`) no longer report the `--a63-*` variables a ui-react component sets at runtime, such as AppView's `--a63-app-view-top-bar-size`, `--a63-app-view-bottom-size` and `--a63-app-view-tab-bar-size`. The rule data now collects them from the components' `style.setProperty` calls ([#697](https://github.com/ATOM63/atom63-design-system/issues/697)).

- [#720](https://github.com/atom63/atom63-design-system/pull/720) [`1be652b`](https://github.com/atom63/atom63-design-system/commit/1be652b414f685c1e4640d298c3b506d7220887a) Thanks [@atom63](https://github.com/atom63)! - `internal-primitive` (and `atom63-craft-css`) now answer `--z-layer-base`, `--z-layer-default` and `--z-layer-below` with the plain value to write instead: inside a component, sibling order is a plain `z-10`, `z-0` or `-z-1`, which `raw-z-index` lets pass. The public `--a63-layer-*` order stays for stacking across components ([#702](https://github.com/ATOM63/atom63-design-system/issues/702)).

## 0.1.0-beta.10

### Patch Changes

- [#666](https://github.com/atom63/atom63-design-system/pull/666) [`83ffd77`](https://github.com/atom63/atom63-design-system/commit/83ffd77ffb2155047980ac2e4dedefc038bcee51) Thanks [@atom63](https://github.com/atom63)! - The craft scanner (`scanCss`, `scanSource`) has two new rules, `raw-length` and `raw-mix-weight`, that flag a literal spacing length and a literal `color-mix()` weight. They are off unless the caller passes `literals: true`, so `atom63-craft-css`, `atom63 check` and the ESLint rules report nothing new.

- [#659](https://github.com/atom63/atom63-design-system/pull/659) [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the Tailwind theme (`@atom63/styles/tailwind`) exposes semantic colour roles only, and the default entry no longer loads the Tailwind palette.
  
  Removed:
  
  - Tailwind's default colours: `bg-red-500`, `text-white`, `bg-black/50` and every other `<hue>-<stop>`, `white` and `black` utility.
  - The Atom63 primitive ramps as utilities: `bg-brand-<hue>-<stop>`, `bg-surface-<family>-light|dark-<step>`, `bg-success|warning|info|danger-<stop>` and the `white-<n>` / `black-<n>` alpha steps.
  - `tokens/foundation/palette.css` (`--color-<hue>-<stop>`) from `@atom63/styles` and `@atom63/styles/tokens/foundation`. The `--a63-category-*` and weather tokens that read it now carry its values, so they render the same. Overriding a palette variable (`--color-blue-500`) no longer restyles the category and weather tokens; override the `--a63-category-*` token instead.
  
  Migrate to the semantic role: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-success` / `bg-success-subtle`, `text-success-text`, `bg-category-<hue>` (with `-subtle` and `-subtle-foreground`), `text-on-media-foreground` and `bg-media-stage` over pictures.
  
  Escape hatch: a prototype that needs the primitives imports `@atom63/styles/tailwind/open` instead of `@atom63/styles/tailwind`. It loads the full palette and restores all of the colour utilities above, including Tailwind 4.3's `mauve`, `olive`, `mist` and `taupe`, which the palette now carries too. It replaces the locked entry: never import both, since an `@atom63/styles/tailwind` imported after it resets the colours and drops the primitives again.
  
  `@atom63/ui-react`'s prebuilt `utilities.css`, the lint rule data and the CLI index are regenerated against the locked theme.

## 0.1.0-beta.9

### Patch Changes

- [#657](https://github.com/atom63/atom63-design-system/pull/657) [`5705527`](https://github.com/atom63/atom63-design-system/commit/5705527345b053c10cefc2e6b08530b8cc26ada7) Thanks [@atom63](https://github.com/atom63)! - The rule data knows the `--typography-*-unscaled` tokens that `@atom63/styles` now declares for nested type scales.

## 0.1.0-beta.8

### Patch Changes

- [#650](https://github.com/atom63/atom63-design-system/pull/650) [`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0) Thanks [@atom63](https://github.com/atom63)! - The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.
  
  `withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.

## 0.1.0-beta.7

### Patch Changes

- [#649](https://github.com/atom63/atom63-design-system/pull/649) [`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886) Thanks [@atom63](https://github.com/atom63)! - The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.
  
  Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.

## 0.1.0-beta.6

### Minor Changes

- [#607](https://github.com/atom63/atom63-design-system/pull/607) [`0714d0d`](https://github.com/atom63/atom63-design-system/commit/0714d0d28237a6f0a5bbea8585567d8f4b4c15aa) Thanks [@atom63](https://github.com/atom63)! - The rules now point consumers at public tokens they can trust, and catch the hardcoded values the public layer, motion, elevation and radius tokens replace.
  
  - `internal-token` and `internal-primitive` suggest only a public token with the same value, in every theme, mode and density (`--a63-overlay-shadow` → `--a63-elevation-3`, `--z-layer-sticky` → `--a63-layer-sticky`, `--a63-space-2` → `--a63-spacing-item`), and `--fix` swaps it in where the token is read. Where no public token has the same value, the message names the closest choice and says its value differs (`--duration-333` → `--a63-motion-duration-normal`). Before, the suggestion followed any token the value happened to read, so `--a63-text-tertiary` and `--a63-overlay-shadow` both pointed at `--a63-action-primary`.
  - New rules, warnings in `recommended` and errors in `strict`: `raw-z-index` (`z-50`, `z-[959]`, `z-index: 959`; 10 or less passes), `raw-motion` (`duration-300`, `ease-out`, `200ms`, `cubic-bezier()`; an `infinite` animation passes) and `raw-shadow` (`shadow-lg`, `drop-shadow-sm`, a literal blur; a hairline with no blur passes). `check:craft` and the CSS check also run `raw-radius` (`border-radius: 999px`).
  - New `atom63-craft-css` bin checks a project's stylesheets, which ESLint does not read, with the same scanner, a per-rule, per-file baseline and `--fix`. The rule data is exported as `@atom63/eslint-plugin/rule-data`.
  
  Migrating: run `eslint --fix` and `atom63-craft-css src --fix` for the same-value swaps, then record what is left with `atom63-lint-baseline` and `atom63-craft-css --baseline <file> --write-baseline`.

## 0.1.0-beta.5

### Minor Changes

- [#571](https://github.com/atom63/atom63-design-system/pull/571) [`f70755e`](https://github.com/atom63/atom63-design-system/commit/f70755e2a327246dc53dc625ea4ef6996a3afacb) Thanks [@atom63](https://github.com/atom63)! - Add `internal-primitive`, which holds the token tier to every prefix the manifest lists, not only `--a63-*`. It reports a read or write of an internal primitive (`var(--color-red-500)`, `z-(--z-layer-modal)`, `var(--duration-167)`, `--spacing-4: …`) and a numbered status-ramp utility (`bg-danger-500`, `text-success-700`), where the role (`bg-danger`, `text-success-text`) is the public surface. It is a warning in `recommended` and an error in `strict`; it joins `internal-token` as an error in the next major.
  
  Migrating: colours go to an `--a63-*` role or the `--a63-category-*` palette, durations and curves to `--a63-motion-*` (or `MOTION_DURATION_MS` from `@atom63/styles/motion`), stacking to the `--a63-layer-*` tokens, space, radius and type to their utilities and `--spacing()` / `--theme()`. Each message names the closest public token where one exists. A codebase with a baseline can record the new findings with `atom63-lint-baseline` and pay them down.

### Patch Changes

- [#575](https://github.com/atom63/atom63-design-system/pull/575) [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d) Thanks [@atom63](https://github.com/atom63)! - **Breaking:** the OS63 window layers move out of the foundation into the OS entry. `--z-layer-window`, `-window-overlay`, `-window-ceiling`, `-snap-preview`, `-launcher`, `-dock`, `-overview-backdrop`, `-overview-window`, `-overview-label`, `-switcher`, `-lock` and `-boot` are now declared by `@atom63/styles/os` (or `@atom63/styles/os/layers` alone), and their JS numbers come from `OS_Z_LAYERS` in the new `@atom63/styles/os/z-layers` entry instead of `Z_LAYERS`. The values do not change, and the foundation keeps the layers any product needs; product UI should keep using the public `--a63-layer-*` tokens.
  
  Migration: an OS63 shell that reads these layers imports `@atom63/styles/os/layers` (or `@atom63/styles/os`) in its global CSS, and reads `OS_Z_LAYERS.window`, `.windowCeiling`, `.snapPreview` and `.overview*` from `@atom63/styles/os/z-layers`.

- [#561](https://github.com/atom63/atom63-design-system/pull/561) [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886) Thanks [@atom63](https://github.com/atom63)! - Overlays can leave room for persistent bottom chrome. A new public token, `--a63-overlay-inset-bottom` (0 by default), is the room a dock or player bar takes from the bottom of the viewport while overlays are open. Set it once on `:root`: Dialog and AlertDialog end above it, and Sheet and Drawer pad their content past it where they reach the bottom edge. `--a63-drawer-gutter` (6rem) is now a public token too, so a host can read the drawer's gutter instead of the recipe's internal `--a63-drawer-viewport-gutter`, which keeps working.

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#566](https://github.com/atom63/atom63-design-system/pull/566) [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba) Thanks [@atom63](https://github.com/atom63)! - Add four public, read-only elevation levels, `--a63-elevation-1` to `--a63-elevation-4` (resting, raised, floating, lifted), which alias the shadows the components use at each depth and follow the theme, also inside a nested `[data-a63-theme]`. The overlay material (`--a63-overlay-backdrop`, `--a63-overlay-highlight`, `--a63-overlay-border-width`) and `--a63-shadow-color` join them in a new public "elevation" group. Import `@atom63/styles/tokens/elevation` on its own if needed.

- [#568](https://github.com/atom63/atom63-design-system/pull/568) [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16) Thanks [@atom63](https://github.com/atom63)! - The corner ladder is public and read-only: `--radius`, `--radius-2xs` to `--radius-4xl`, `--radius-full` and `--radius-pill`, the values the `rounded-*` utilities read. A corner of your own (`rounded-[calc(var(--radius-md)-2px)]`) no longer reports `internal-token`. "Extend Atom63" documents the tier model for the rest of the Tailwind theme: space, type and faces are public through their utilities and theme functions, while the numbered `--spacing-*` and `--font-family-*` primitives, the `--color-*` palette and `--z-layer-*` stay internal.

- [#562](https://github.com/atom63/atom63-design-system/pull/562) [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f) Thanks [@atom63](https://github.com/atom63)! - Add the spacing hierarchy as a foundation. `--a63-spacing-tight` (4), `-item` (8), `-group` (16), `-section` (24) and `-inset` (16) join the public tier as a read-only `spacing` group, follow density, and are Tailwind spacing keys (`gap-item`, `p-inset`, `space-y-section`). The new Spacing docs page and rule 18 of `atom63 rules` set spacing in two passes: whole steps first, then an optical pass measured ink to ink, with corrections in whole 4px steps so the result still lands on the ladder. The new `atom63 spacing <screenshot.png>` command measures the ink gaps of a screenshot and flags any more than 2px from its step.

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
