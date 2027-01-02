# @atom63/mdx

## 0.4.0-beta.70

### Patch Changes

- Updated dependencies [[`a2880fa`](https://github.com/atom63/atom63-design-system/commit/a2880fad65fd4df657707486e0a983e0d3082e89)]:
  - @atom63/styles@0.1.0-beta.66

## 0.4.0-beta.69

### Patch Changes

- [#1164](https://github.com/atom63/atom63-design-system/pull/1164) [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022) Thanks [@atom63](https://github.com/atom63)! - - **No hover colour stays after a tap.** On a touchscreen a tap leaves `:hover` on what it touched, so a tapped control kept its hover colour until the next tap. The hover of every component now needs a pointer that can hover, as `Button` and the hover plate already did: `ButtonGroup`, `Calendar`, `Carousel`, `ChatSources`, `ChatSteps`, `ConnectedPanel`, `DestinationLink`, `Input`, `MediaLightbox`, `ScrollArea`, `Sidebar`, `SidebarNavTree`, `Switch`, `TabBar`, `Table`, `Textarea`, `Toast`, `Toggle`, `ToggleGroup`, MDX prose links and tables, and the Windows caption and taskbar buttons. `TextTicker` and `Marquee` still answer a tap, which is how a finger runs or pauses them. `Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle` and `ToggleGroup` show that colour while the finger is down. With a mouse nothing changes.

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.
- Updated dependencies [[`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022), [`ef4a981`](https://github.com/atom63/atom63-design-system/commit/ef4a9819a5d8ef6fd4ef24acb16cea205ae1f022), [`57a810a`](https://github.com/atom63/atom63-design-system/commit/57a810aa3edabd021656a8dd02c4fe5895d3ef28), [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181), [`93b5e58`](https://github.com/atom63/atom63-design-system/commit/93b5e5877bec1e61a5855497f9ef5592946a760b), [`40c63f8`](https://github.com/atom63/atom63-design-system/commit/40c63f825f88b6b2eaa43e923f9e657d80d24b41)]:
  - @atom63/styles@0.1.0-beta.65

## 0.4.0-beta.68

### Patch Changes

- Updated dependencies [[`9f430c2`](https://github.com/atom63/atom63-design-system/commit/9f430c2381fdc15cdc3d9ba72c1153a1fe59d569)]:
  - @atom63/styles@0.1.0-beta.64

## 0.4.0-beta.67

### Patch Changes

- Updated dependencies [[`b983a34`](https://github.com/atom63/atom63-design-system/commit/b983a34b32cb918be677402991b8c028dbecc062)]:
  - @atom63/styles@0.1.0-beta.63

## 0.4.0-beta.66

### Patch Changes

- Updated dependencies [[`c2a9113`](https://github.com/atom63/atom63-design-system/commit/c2a9113b01e92f33444356b91f05e056182ffaf9), [`679c201`](https://github.com/atom63/atom63-design-system/commit/679c20122d328946cdf68ffb07bfd62c180cd537)]:
  - @atom63/styles@0.1.0-beta.62

## 0.4.0-beta.65

### Patch Changes

- Updated dependencies [[`f7ce174`](https://github.com/atom63/atom63-design-system/commit/f7ce174cfd66bf908141afdc5b67125deac13454)]:
  - @atom63/styles@0.1.0-beta.61

## 0.4.0-beta.64

### Patch Changes

- Updated dependencies [[`622593d`](https://github.com/atom63/atom63-design-system/commit/622593dba99a49188d9f03048efbce75b2959f01), [`78bf886`](https://github.com/atom63/atom63-design-system/commit/78bf8861ecc7b2758ab78bb9078553be0d27421a)]:
  - @atom63/styles@0.1.0-beta.60

## 0.4.0-beta.63

### Patch Changes

- Updated dependencies [[`5738bf2`](https://github.com/atom63/atom63-design-system/commit/5738bf254f3766867994ef109c0ebc45433cd1e9), [`8684d68`](https://github.com/atom63/atom63-design-system/commit/8684d68bcd7f801cbf91ee1ae3d4c8c64adf2237)]:
  - @atom63/styles@0.1.0-beta.59

## 0.4.0-beta.62

### Patch Changes

- [#1104](https://github.com/atom63/atom63-design-system/pull/1104) [`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10) Thanks [@atom63](https://github.com/atom63)! - Surfaces that play one role share one corner, and parts inside them follow it. In Modern, `AlertDialog`, the command palette and `Card variant="glass"` take Dialog's 14px corner instead of 18px. The palette's field, tray and rows, an outlined `Menubar`'s titles, a multiple `Combobox`'s chips and the MDX resource list's rows are concentric with the box around them. The media chip of `AlertDialog` and `FeedbackState`, Dialog's close button, a toast's action, an inform thumbnail, the MDX layer stack's badge, a resource list's favicon and `Kbd` follow the theme, so in Aqua and macOS none is rounder than its container. On the Windows taskbar, Task View takes the corner and the hover fill of the items beside it.
- Updated dependencies [[`b4604ed`](https://github.com/atom63/atom63-design-system/commit/b4604ed95c0800ce575765ec3189ed259f35ae10), [`57d645b`](https://github.com/atom63/atom63-design-system/commit/57d645b80c135ce55d71b93674797641badcbb45), [`4318d4b`](https://github.com/atom63/atom63-design-system/commit/4318d4bc0c57b5c8136548b53edc0df664e1286f), [`71b0a60`](https://github.com/atom63/atom63-design-system/commit/71b0a60fe0ba76cab93ea3743930c1dc1977b577), [`a23ca1a`](https://github.com/atom63/atom63-design-system/commit/a23ca1a3515a25c2b2e5e76baaea919c20dd2fed)]:
  - @atom63/styles@0.1.0-beta.58

## 0.4.0-beta.61

### Patch Changes

- Updated dependencies [[`71c53f9`](https://github.com/atom63/atom63-design-system/commit/71c53f911d28e91de8fb951ad035aa73f42a93d6)]:
  - @atom63/styles@0.1.0-beta.57

## 0.4.0-beta.60

### Patch Changes

- Updated dependencies [[`0201392`](https://github.com/atom63/atom63-design-system/commit/0201392c0085dcb2e97f3a85bea4094831e571c6)]:
  - @atom63/styles@0.1.0-beta.56

## 0.4.0-beta.59

### Patch Changes

- Updated dependencies [[`2ab1d4f`](https://github.com/atom63/atom63-design-system/commit/2ab1d4f04c1fb764cb06f5073af98eaf60f432b1)]:
  - @atom63/styles@0.1.0-beta.55

## 0.4.0-beta.58

### Patch Changes

- Updated dependencies [[`3e0570e`](https://github.com/atom63/atom63-design-system/commit/3e0570ef34a206c886edba058609872db56cc28d)]:
  - @atom63/styles@0.1.0-beta.54

## 0.4.0-beta.57

### Patch Changes

- Updated dependencies [[`47508e2`](https://github.com/atom63/atom63-design-system/commit/47508e2e290840d9533b1c3159ab91bb2578e5d9), [`23d3cb7`](https://github.com/atom63/atom63-design-system/commit/23d3cb78d6c4798121b39b5ba7c44a2ebd9263e5), [`1778c25`](https://github.com/atom63/atom63-design-system/commit/1778c25339c8cb1463b4ccfd3adc0f68c7f7abe3)]:
  - @atom63/styles@0.1.0-beta.53

## 0.4.0-beta.56

### Patch Changes

- Updated dependencies [[`56d04f6`](https://github.com/atom63/atom63-design-system/commit/56d04f601f5209376e36a60985913a2237ec1d7d)]:
  - @atom63/styles@0.1.0-beta.52

## 0.4.0-beta.55

### Minor Changes

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove the deprecated names of the widgets, MDX and inform:
  
  - widgets: the style helpers give way to the class helpers and the widget-unit utilities. `widgetTypeStyle` is `widgetTypeClass`, `widgetInsetStyle` is `widgetInsetClass`, `widgetClampRelief` is `widgetClampReliefClass`, `widgetChromeIconStyle` is `widgetChromeIconClass`, and `wuStyle.gap(6)` is `gap-wu-6` from `@atom63/ui-react/widgets/tailwind.css`. `wuMerge`, `WIDGET_BODY_INSET_CLASS`, `widgetTypeRole` and the types `WidgetTypeRole`, `WidgetTypeRampRoleInput`, `WidgetTypeStyleOptions` and `WidgetTextToneInput` are gone. The ramp role `displayCompact` is `display-compact`, and WidgetText `tone="default"` is `"neutral"`.
  - mdx: `PhotoSwipeGallery`, `PhotoSwipeImage` and `usePhotoSwipe` give way to `FigureLightboxHost`, mounted once, and `FigureLightboxTrigger`. The type `PhotoSwipeImageData` stays.
  - inform: the severity `danger` is `error`; `informSeverity` and `InformSeverityInput` are gone.

### Patch Changes

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - ImageCompare's labels and handle pass under a page's sticky bar. Their z-index (40 and 30) reached the page and drew over it.

- [#1044](https://github.com/atom63/atom63-design-system/pull/1044) [`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0) Thanks [@atom63](https://github.com/atom63)! - `@atom63/mdx` no longer lists `@base-ui/react` as a dependency; it never imported it. Token descriptions no longer point at a document that left the repository.

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:
  
  - `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
  - `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
  - `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.
  
  CSS classes and `data-slot` values have not changed.
- Updated dependencies [[`91b6d87`](https://github.com/atom63/atom63-design-system/commit/91b6d873691de63177de553ad8c2ed70d15b26c0), [`f375883`](https://github.com/atom63/atom63-design-system/commit/f37588304dede4e40b14bb0855649432eff7c5ea)]:
  - @atom63/styles@0.1.0-beta.51

## 0.4.0-beta.54

### Patch Changes

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - GitHub Flavored Markdown reads well on a phone. A table cell of text wraps, at no fewer than six characters a line, instead of pushing the table past the screen; short values and single words stay on one line, and body cells start at the top of their row. A task list shows its checkbox in place of the bullet, not beside it, in line with the items of any other list, and the checkbox is named by its task.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `compileMdx`, `useMdxRuntime` and `MdxLivePreview` take options. `format: 'md'` reads plain Markdown, `remarkPlugins` and
  `rehypePlugins` run your own plugins, and `allowCode: false` drops the code an MDX file carries (imports, exports,
  expressions, spreads, scripts and event handler strings) while its blocks still render. Runtime Markdown now reads GitHub
  Flavored Markdown, as the build does; pass `gfm: false` for the old reading. `useMdxRuntime(source, 300)` still works.

- [#1020](https://github.com/atom63/atom63-design-system/pull/1020) [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0) Thanks [@atom63](https://github.com/atom63)! - Every surface draws one edge. A muted `Frame` tray takes no `border` ring, because its fill is already its edge
  (`card` and `background` trays still do); in Aqua it takes the pane's fill under its drop shadow, through
  `--a63-frame-muted-tray-background`. An inset `ItemGroup` draws its edge over the rows, so a selected row no longer
  hides it, and the hairlines beside a selected row step aside. MDX keyboard keys and outputs lose the border on top of
  their fill. The data table block's phone rows are an inset `ItemGroup`.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - Code highlighting downloads only what a page shows. A `CodeBlock` given `children` highlighted at build time never loads
  Shiki, and one that highlights at runtime loads the grammar of its language, plus those of its fences for Markdown,
  instead of all twelve. `loadHighlighter('css', 'ts')` and `getLoadedHighlighter('css')` take the languages you need;
  with none they mean every supported language, as before. A failed download is retried by the next block.

- [#1025](https://github.com/atom63/atom63-design-system/pull/1025) [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12) Thanks [@atom63](https://github.com/atom63)! - `Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
  "Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
  `role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
  it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
  `aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.
- Updated dependencies [[`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`8280f69`](https://github.com/atom63/atom63-design-system/commit/8280f69d11f7a41dacb3f016f4ef72991fba5af0), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`99193b4`](https://github.com/atom63/atom63-design-system/commit/99193b447e2792dcbd70d52ebbfe68429c540368), [`375b357`](https://github.com/atom63/atom63-design-system/commit/375b3571c11101bb7ea8677e7a9033f9de03de12), [`2d412c6`](https://github.com/atom63/atom63-design-system/commit/2d412c6224823ad1da21a582f55d7c9bf99fe288)]:
  - @atom63/styles@0.1.0-beta.50

## 0.4.0-beta.53

### Patch Changes

- [#1009](https://github.com/atom63/atom63-design-system/pull/1009) [`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7) Thanks [@atom63](https://github.com/atom63)! - Components that kept a gap or a text size written as a literal now follow the density and type-scale
  axes: Badge, Card, Command, Item, Alert, Empty, ButtonGroup text, ScrollableList, Carousel, the toast
  button, inset menu items, and the MDX table of contents, frame eyebrow and media placeholder. Sizes at
  the default settings are the same. Mermaid diagrams are set in the page's monospace face, as
  intended, instead of the system font.
- Updated dependencies [[`3b88573`](https://github.com/atom63/atom63-design-system/commit/3b88573b98d28143f969f5352664723a9e94dfb7), [`d0b98fb`](https://github.com/atom63/atom63-design-system/commit/d0b98fb2ac977c8ebd43384ad684c3602ccfffe6)]:
  - @atom63/styles@0.1.0-beta.49

## 0.4.0-beta.52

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
- Updated dependencies [[`ccf45c4`](https://github.com/atom63/atom63-design-system/commit/ccf45c4575a985bdd20fc2ce47fea74c9668574b), [`5dcea8c`](https://github.com/atom63/atom63-design-system/commit/5dcea8c6296efb4259dcb059ef6205e1350223fe), [`8233933`](https://github.com/atom63/atom63-design-system/commit/8233933f3f0a97f9f710c69b601532dcf19bf081), [`992ffb2`](https://github.com/atom63/atom63-design-system/commit/992ffb2194ab5ee48153a48c6b2da45497e8ae81), [`4e9b848`](https://github.com/atom63/atom63-design-system/commit/4e9b848aad7b06af986f89665d301d9ba5f788f8), [`e61cdca`](https://github.com/atom63/atom63-design-system/commit/e61cdca42c1c9e37134fdf3484fc470e90bbd76a), [`58f7870`](https://github.com/atom63/atom63-design-system/commit/58f7870ce54128a5433c28de1ba774e6ca497dda), [`129ac8a`](https://github.com/atom63/atom63-design-system/commit/129ac8a7737efa35ca04c43023f0038f780396b4), [`92b686f`](https://github.com/atom63/atom63-design-system/commit/92b686f90b06d70d2455b3cbb7532596f6c1b719)]:
  - @atom63/styles@0.1.0-beta.48

## 0.4.0-beta.51

### Patch Changes

- Updated dependencies [[`91aa85a`](https://github.com/atom63/atom63-design-system/commit/91aa85a11c5d846442b1748dc01d8c2485ce1f07)]:
  - @atom63/styles@0.1.0-beta.47

## 0.4.0-beta.50

### Patch Changes

- [#972](https://github.com/atom63/atom63-design-system/pull/972) [`1676815`](https://github.com/atom63/atom63-design-system/commit/1676815b5c3cc2d989c59841dfca806ccce036f0) Thanks [@atom63](https://github.com/atom63)! - Text keeps its weight in every app font. Section titles, option labels, values, dialog titles, table
  headers, prose headings and the widget type ramp wrote their weight as a number, so with the pixel
  font (Retro) they stayed at 500 or 600, too thin to read beside text at 800. They now read
  `--font-weight-*`. Nothing changes in the sans, serif and mono fonts. `widgetTypeStyle` returns the
  weight as a `var()`, and each `WIDGET_TYPE_RAMP` role names its token in `weightVar`.
- Updated dependencies [[`7d963d6`](https://github.com/atom63/atom63-design-system/commit/7d963d673d91415310c23a158831755f1c0257de), [`f6b5303`](https://github.com/atom63/atom63-design-system/commit/f6b530325952f66eea625bae719c0549099b6970), [`b128927`](https://github.com/atom63/atom63-design-system/commit/b1289279b616afd2f5d893bf0551eefd644b750c), [`94abf1f`](https://github.com/atom63/atom63-design-system/commit/94abf1fe532c0924fba9f90e32993eacb5f987d4), [`445f1df`](https://github.com/atom63/atom63-design-system/commit/445f1df0563b05acb896cd3acfbe5c682360e26a), [`84f6c96`](https://github.com/atom63/atom63-design-system/commit/84f6c96b631f8f9da322b73c15f2d6a217e5e65c), [`a44be09`](https://github.com/atom63/atom63-design-system/commit/a44be092a45e41e15f86e6ea347fa416b1728485), [`a0fe5ca`](https://github.com/atom63/atom63-design-system/commit/a0fe5ca61ac003574e20aea514b00abaeeaf04c4)]:
  - @atom63/styles@0.1.0-beta.46

## 0.4.0-beta.49

### Patch Changes

- Updated dependencies [[`9bdf164`](https://github.com/atom63/atom63-design-system/commit/9bdf1641b2d20c62b346484008c73359b784af92), [`ad0c0b3`](https://github.com/atom63/atom63-design-system/commit/ad0c0b3b0c2a7acc71582202311268a8bcdc2087), [`ca5ffea`](https://github.com/atom63/atom63-design-system/commit/ca5ffeafa22afe32ecf5e6f0b4223153c99072c3)]:
  - @atom63/styles@0.1.0-beta.45

## 0.4.0-beta.48

### Patch Changes

- Updated dependencies [[`c57183b`](https://github.com/atom63/atom63-design-system/commit/c57183b0a4ec43065b05d5cc62aac193d1c8aaea), [`6d17f83`](https://github.com/atom63/atom63-design-system/commit/6d17f831d67173eddf245e6f2fb6520495767a54), [`dbd1e32`](https://github.com/atom63/atom63-design-system/commit/dbd1e32e0f5a50dcead17cb78875e79dd45494de)]:
  - @atom63/styles@0.1.0-beta.44

## 0.4.0-beta.47

### Patch Changes

- [#929](https://github.com/atom63/atom63-design-system/pull/929) [`dc4705e`](https://github.com/atom63/atom63-design-system/commit/dc4705e2345d305fbccf02d986b3bf28d73342e6) Thanks [@atom63](https://github.com/atom63)! - Draw the rest of the MDX article from recipes and remove `styles/base.css`. Tables, the article's rules for raw-JSX figures and body text, and the flow spacing of blocks (`mdxStyles.spacing`, now class hooks) join the `mdx-prose` recipe; captions, embedded media and raw-JSX figure media join `mdx-media`; a new `mdx-frame` spec draws the MDX frame's header and footer; an embedded code block in a frame item, a callout's flow and inner spacing and a key idea's paragraph spacing join their components' recipes. `mdxStyles.root` is now just the `mdx` hook and `mdxStyles.layout` is gone (the callout reads its spacing from its recipe). Table rows ease their hover veil with the Table's own control feedback instead of Tailwind's `transition-colors`.

- [#934](https://github.com/atom63/atom63-design-system/pull/934) [`7ec54ae`](https://github.com/atom63/atom63-design-system/commit/7ec54aeebe3a6d58b4452c3466ad791dd2d28f46) Thanks [@atom63](https://github.com/atom63)! - Draw the narrow and docs article variants from the `mdx-prose` recipe's new `variant` axis (`article | narrow | docs`): `articleNarrowProse` is now the `mdx-narrow` class hook and `docMdxStyles.root` the `mdx-docs` hook. The narrow column now centres a hero, an unmarked `.not-mdx` block and a `data-mdx-width` column block on the text column (the opt-out reset had pinned them to the inline start); docs code blocks no longer draw a second bordered panel inside the CodeBlock frame; docs column blocks start where the docs prose starts.

- [#935](https://github.com/atom63/atom63-design-system/pull/935) [`10c9592`](https://github.com/atom63/atom63-design-system/commit/10c959267488fa343b9368c228e1addaa2479100) Thanks [@atom63](https://github.com/atom63)! - Section's widths and Aside's margin hang now come from the `mdx-layout` recipe (`.mdx-section[data-section-width]`, `.mdx-aside[data-aside-side]`); Section gains the `mdx-section` class. `check:single-source` now reads class maps (`*Styles`, `*Prose`) as well as `className` and `*Class` constants.
- Updated dependencies [[`68513fb`](https://github.com/atom63/atom63-design-system/commit/68513fbd4651536f3e9e04394608c34768b73257), [`b592601`](https://github.com/atom63/atom63-design-system/commit/b592601bde7cdb0f7bf113e3925f49266596d9a2), [`d56a290`](https://github.com/atom63/atom63-design-system/commit/d56a290c4a64bf0459567225bbad56128a4d3b3d), [`1598eec`](https://github.com/atom63/atom63-design-system/commit/1598eeca5989eea476e830530cd733e4940cef49), [`ecfb7c6`](https://github.com/atom63/atom63-design-system/commit/ecfb7c6d9b5c15d5a47a1fdc8f0af494b37ebf9e)]:
  - @atom63/styles@0.1.0-beta.43

## 0.4.0-beta.46

### Patch Changes

- [#917](https://github.com/atom63/atom63-design-system/pull/917) [`1e99ed5`](https://github.com/atom63/atom63-design-system/commit/1e99ed52af9a3954e1b2b023a0b1f348e7329cc7) Thanks [@atom63](https://github.com/atom63)! - PageMeta, MediaPlaceholder, ScrollStage, VideoBlock and CreditsBlock draw from the `mdx-page-meta`, `mdx-media-placeholder`, `mdx-scroll-stage`, `mdx-video` and `mdx-credits` recipes instead of Tailwind utilities and hand-written sheets. They render as before, except that the CreditsBlock trigger's hover plate now eases with the control feedback motion (150ms, the standard curve, no motion under reduced motion) instead of a fixed 200ms ease-out.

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

- [#915](https://github.com/atom63/atom63-design-system/pull/915) [`fcffbe4`](https://github.com/atom63/atom63-design-system/commit/fcffbe47f2b4f17643ecb6c5c76f972ad6096fb9) Thanks [@atom63](https://github.com/atom63)! - Callout and KeyIdea draw from the `mdx-callout` and `mdx-key-idea` recipes instead of Tailwind utilities and base.css rules; nothing renders differently. Their flow margins and the spacing of the paragraphs and lists inside them stay with the MDX prose utilities until the prose draws from a recipe.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - MdxPageSkeleton draws its line sizes, stacks and gaps from a recipe (`mdx-page-skeleton`) instead of Tailwind utilities; the page renders the same. LayerStack, MermaidDiagram and PageTableOfContents import their generated sheets into the components layer, so a caller's utilities still win over them.

- [#921](https://github.com/atom63/atom63-design-system/pull/921) [`ed6aa21`](https://github.com/atom63/atom63-design-system/commit/ed6aa21225d1b8f878dd185cf73e82fa21c084ec) Thanks [@atom63](https://github.com/atom63)! - PageTableOfContents draws from a recipe in `packages/design` (`mdx-page-toc`): the rail's title and links, the floating panel's trigger, body, list and progress line, the dropdown menu and every link's layout, depth and hover, focus and current states. A link carries its layout in `data-layout`. Rail sub-headings now render at the extra-small step on a 16px line as intended (the 13px rail size used to outrank it), and the menu trigger's icon takes the Button's own small icon size. Links ease with the fast duration and standard ease tokens, static under reduced motion.

- [#925](https://github.com/atom63/atom63-design-system/pull/925) [`d9104b6`](https://github.com/atom63/atom63-design-system/commit/d9104b62dc06d85a4e38d4f2a76664310615403c) Thanks [@atom63](https://github.com/atom63)! - MDX prose draws from a recipe (`mdx-prose`): the headings, body text, lead and small print, links, inline elements, inline code, code blocks without highlighting, quotes, lists, the rule, keyboard keys and disclosures. `mdxStyles.headings`, `mdxStyles.text` and those `mdxStyles.content` entries are now class hooks (`mdx-h2`, `mdx-body mdx-p`, `mdx-link`, …) instead of Tailwind utilities, so the prose renders from `@atom63/mdx/styles` without a Tailwind scan of the package. The prose renders as before, except a link's resting underline, which now takes the `--a63-mix-ink-faint` ink (32%, was 30%) and eases only its colour on hover. `MDXContentProvider`'s root is the prose root (`data-slot="mdx"`). The recipe expression schema gains the keywords `italic`, `disc`, `decimal`, `sub`, `super`, `dotted` and `help`.

- [#913](https://github.com/atom63/atom63-design-system/pull/913) [`f0f1238`](https://github.com/atom63/atom63-design-system/commit/f0f1238899b3a4ae99db5ab8668da4fa9220a436) Thanks [@atom63](https://github.com/atom63)! - The first MDX blocks are drawn from recipes in `packages/design`: StatCard (`mdx-stat-card`), the frame item that Compare sets side by side (`mdx-frame-item`), and Compare (`mdx-compare`). Their type, colours and spacing moved out of Tailwind utilities and `styles/base.css` into the recipes; the generated stylesheets are imported into `@layer components`, and the frame item's after `base.css`, so every rule keeps the precedence the utility it replaces had. The blocks render the same. Each now sets `data-slot` on its own parts (`mdx-stat-card-value`, `mdx-frame-item-body`, `mdx-compare-items`, ...), and `@atom63/ui-foundation` exports their contracts. Recipe expressions accept the `ch` unit.

- [#916](https://github.com/atom63/atom63-design-system/pull/916) [`9520b2a`](https://github.com/atom63/atom63-design-system/commit/9520b2a581ee37ecda5e703a9dbf3241d67161e9) Thanks [@atom63](https://github.com/atom63)! - ResourceList draws its look from the `mdx-resource-list` recipe in `packages/design`: the panel rows, favicon, name, arrow and note, with the row hover and focus-visible states. Rendered output is unchanged.

- [#914](https://github.com/atom63/atom63-design-system/pull/914) [`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614) Thanks [@atom63](https://github.com/atom63)! - Recipes can name a container step (`when.container`, the steps in `packages/design/policies/containers.json`, which match Tailwind's container queries) and print the rule inside that `@container` query; golden cells come again at each step (`…@cq-md`) and are checked inside a query container of that width. Steps, Timeline and the sequence they share now draw from the `mdx-steps`, `mdx-timeline` and `mdx-sequence` recipes instead of Tailwind utilities; nothing renders differently.

- [#924](https://github.com/atom63/atom63-design-system/pull/924) [`157116a`](https://github.com/atom63/atom63-design-system/commit/157116a2735d263f4542262734abc38b890a11db) Thanks [@atom63](https://github.com/atom63)! - ResourceList's frame no longer paints its own shadow: the literal faint inset edge and 10px drop are gone, and the frame keeps Frame's tray and resting surface shadow (elevation 1) like every other framed MDX block, so each theme shows its signature edge (Aqua's gel shadow, Retro's bevel). A favicon that fails to load now gives its place to the fallback tile instead of being hidden, so the name and note stay in the text column and the row hairline lines up with them; an image that failed before hydration is caught on mount.
- Updated dependencies [[`9d07c95`](https://github.com/atom63/atom63-design-system/commit/9d07c950d686133b43f4005f0754d20223fab614), [`1aa1773`](https://github.com/atom63/atom63-design-system/commit/1aa1773107838f835e7b8c38c4d9271e9bfb1e15)]:
  - @atom63/styles@0.1.0-beta.42

## 0.4.0-beta.45

### Patch Changes

- Updated dependencies [[`adf0cab`](https://github.com/atom63/atom63-design-system/commit/adf0cabd2a244365f012fed70b27a2847bfafed9)]:
  - @atom63/styles@0.1.0-beta.41

## 0.4.0-beta.44

### Patch Changes

- Updated dependencies [[`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64)]:
  - @atom63/styles@0.1.0-beta.40

## 0.4.0-beta.43

### Patch Changes

- [#856](https://github.com/atom63/atom63-design-system/pull/856) [`5bb6438`](https://github.com/atom63/atom63-design-system/commit/5bb6438102a0fef5f6f3f84fa2035cda93b71f66) Thanks [@atom63](https://github.com/atom63)! - The springs and tweens components run in JavaScript (the media lightbox, Image, CopyButton, ConnectedPanel, Carousel, CreditsBlock, ImageCompare, PageTableOfContents and the hosted widget shell) are now design data in `@atom63/design`'s `motion/component-motion.json`, printed into each package as one generated module per component. Values that a motion token already held (the scrim and standard curves, the fast and normal durations) read the token. Every value is unchanged.

- [#868](https://github.com/atom63/atom63-design-system/pull/868) [`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73) Thanks [@atom63](https://github.com/atom63)! - FramePanel takes `surface="none"`: a flat panel with no fill and no shadow, for a tray that holds a
  single panel, so the tray's fill and edge are the block's one boundary. The MDX Notice and Sequence
  blocks (Callout, KeyIdea, Steps, Timeline) use it instead of restyling the panel from
  `@atom63/mdx`'s stylesheet, which set `--a63-surface-shadow` by hand. They look the same.
- Updated dependencies [[`04cce96`](https://github.com/atom63/atom63-design-system/commit/04cce9693f81a7fdf3e72538e160e04985f0cb73), [`5bd6096`](https://github.com/atom63/atom63-design-system/commit/5bd6096a8eb229d523404b1f0dc19801f3af00ea), [`0dd24eb`](https://github.com/atom63/atom63-design-system/commit/0dd24eb2c0e958be498437e6f324728452940df3), [`2b26126`](https://github.com/atom63/atom63-design-system/commit/2b261260b08c516cbbcffb986fa53f129990cbf9), [`169da16`](https://github.com/atom63/atom63-design-system/commit/169da16ac9accd7d5b7d2dacb67893fc1c37eb62), [`0374597`](https://github.com/atom63/atom63-design-system/commit/037459787c5068749a1eff386095475a3ed31a8c)]:
  - @atom63/styles@0.1.0-beta.39

## 0.4.0-beta.42

### Patch Changes

- [#823](https://github.com/atom63/atom63-design-system/pull/823) [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c) Thanks [@atom63](https://github.com/atom63)! - Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.
- Updated dependencies [[`eb92974`](https://github.com/atom63/atom63-design-system/commit/eb929746f46f7fb3c149582abb452a40f61e30cb), [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c), [`f9a5914`](https://github.com/atom63/atom63-design-system/commit/f9a591496cc5e3db29c2e3358b93fd192647b346), [`a599a84`](https://github.com/atom63/atom63-design-system/commit/a599a84033188d062bd8a2d612f4c12c9d64f9ba)]:
  - @atom63/styles@0.1.0-beta.38

## 0.4.0-beta.41

### Patch Changes

- Updated dependencies [[`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`df02413`](https://github.com/atom63/atom63-design-system/commit/df024139fe0b23ca6eab66d8af4106bb5503edb0), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756), [`2f2236f`](https://github.com/atom63/atom63-design-system/commit/2f2236f218e2ad025d3f2352b3f8c97f8acbf756)]:
  - @atom63/styles@0.1.0-beta.37

## 0.4.0-beta.40

### Patch Changes

- Updated dependencies [[`d927260`](https://github.com/atom63/atom63-design-system/commit/d927260be54e3b4713d4b201a5d02855f4f2ac11), [`5f15a7a`](https://github.com/atom63/atom63-design-system/commit/5f15a7a7d9eaa39111435da4f103bb7e11765775), [`7d3c65e`](https://github.com/atom63/atom63-design-system/commit/7d3c65e18b433092a718c9eff92e8a6808b02030), [`08b449e`](https://github.com/atom63/atom63-design-system/commit/08b449e357560d3bd8575d9fdddb8b78a81011ed)]:
  - @atom63/styles@0.1.0-beta.36

## 0.4.0-beta.39

### Patch Changes

- Updated dependencies [[`0b9deba`](https://github.com/atom63/atom63-design-system/commit/0b9deba09490c0ff539ef5a8ff2b0a2bcd2519dd)]:
  - @atom63/styles@0.1.0-beta.35

## 0.4.0-beta.38

### Patch Changes

- Updated dependencies [[`16fa569`](https://github.com/atom63/atom63-design-system/commit/16fa5692dc0d117615b0ae0528fd74e5872f7473)]:
  - @atom63/styles@0.1.0-beta.34

## 0.4.0-beta.37

### Patch Changes

- Updated dependencies [[`aadc555`](https://github.com/atom63/atom63-design-system/commit/aadc555b2444cc5d14d7bf1ac12d87f122ccc60c), [`72626e2`](https://github.com/atom63/atom63-design-system/commit/72626e2c0717f23c6b28c65a69f58be7f3ca6947), [`ef2e0cd`](https://github.com/atom63/atom63-design-system/commit/ef2e0cd6c326e7b2381e94b6efe849ca3919accc)]:
  - @atom63/styles@0.1.0-beta.33

## 0.4.0-beta.36

### Patch Changes

- Updated dependencies [[`51b8c71`](https://github.com/atom63/atom63-design-system/commit/51b8c712e776ccc3bdf8c8baad3a2d3cdb797d5a), [`bfd3639`](https://github.com/atom63/atom63-design-system/commit/bfd3639ab9135dcf76c5d99060c457b260550a76)]:
  - @atom63/styles@0.1.0-beta.32

## 0.4.0-beta.35

### Patch Changes

- Updated dependencies [[`207a06b`](https://github.com/atom63/atom63-design-system/commit/207a06be3ce7907a2bbb54942fd6912a71c168d5)]:
  - @atom63/styles@0.1.0-beta.31

## 0.4.0-beta.34

### Patch Changes

- Updated dependencies [[`4dc19b9`](https://github.com/atom63/atom63-design-system/commit/4dc19b9531ac9434622b91256952e8cce26196b4)]:
  - @atom63/styles@0.1.0-beta.30

## 0.4.0-beta.33

### Patch Changes

- Updated dependencies [[`806cf9e`](https://github.com/atom63/atom63-design-system/commit/806cf9ef426f6533e442dfd5c6b14ff321d5ae2f), [`96b4f89`](https://github.com/atom63/atom63-design-system/commit/96b4f891443fda21a21b722ce7342f02a975f1a3), [`a9facdc`](https://github.com/atom63/atom63-design-system/commit/a9facdc4206c1c6e261cbc9bcf7a215d1c459bda), [`cac8642`](https://github.com/atom63/atom63-design-system/commit/cac86424b63efdd49da6a06a2dfc6dcfd3a449e3)]:
  - @atom63/styles@0.1.0-beta.29

## 0.4.0-beta.32

### Patch Changes

- Updated dependencies [[`5705527`](https://github.com/atom63/atom63-design-system/commit/5705527345b053c10cefc2e6b08530b8cc26ada7)]:
  - @atom63/styles@0.1.0-beta.28

## 0.4.0-beta.31

### Patch Changes

- Updated dependencies [[`4fba245`](https://github.com/atom63/atom63-design-system/commit/4fba24517ce5e5dcc154c5e1cf2830d5bcbb5fe0)]:
  - @atom63/styles@0.1.0-beta.27

## 0.4.0-beta.30

### Patch Changes

- Updated dependencies [[`9b2faf0`](https://github.com/atom63/atom63-design-system/commit/9b2faf073c663f231e876efd80f072d68f8a3886)]:
  - @atom63/styles@0.1.0-beta.26

## 0.4.0-beta.29

### Patch Changes

- Updated dependencies [[`e05bc72`](https://github.com/atom63/atom63-design-system/commit/e05bc72212a4f4a398a3e0c9096331be1c1f061d)]:
  - @atom63/styles@0.1.0-beta.25

## 0.4.0-beta.28

### Patch Changes

- [#618](https://github.com/atom63/atom63-design-system/pull/618) [`6406a2a`](https://github.com/atom63/atom63-design-system/commit/6406a2ab3368bd9f232bfa354aa0c2eae59383b6) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update runtime dependencies: `lucide-react` 1.87, `react-resizable-panels` 4.27 and `tailwind-merge` 3.7.3.

## 0.4.0-beta.27

### Patch Changes

- Updated dependencies [[`ce9395e`](https://github.com/atom63/atom63-design-system/commit/ce9395e6e1a0723db0babc423e63587f4811651f), [`ec76cd7`](https://github.com/atom63/atom63-design-system/commit/ec76cd707644a3919d9deee968b2082d1b78340d)]:
  - @atom63/styles@0.1.0-beta.24

## 0.4.0-beta.26

### Minor Changes

- [#611](https://github.com/atom63/atom63-design-system/pull/611) [`3f936e1`](https://github.com/atom63/atom63-design-system/commit/3f936e19ced3781b3b5a2a862bc3ff3f17fb5757) Thanks [@atom63](https://github.com/atom63)! - `useActiveHeading` and `useScrollProgress` (from `@atom63/mdx/blocks`) expose the heading tracking and reading progress behind `PageTableOfContents` without its UI, for a contents rail, a current-section label or a progress bar of your own. `PageTableOfContents` now runs on them; its behaviour is unchanged.

### Patch Changes

- Updated dependencies [[`5183605`](https://github.com/atom63/atom63-design-system/commit/5183605d46e78d52acceb21e122ad53aaaf407f7), [`2d6e0fb`](https://github.com/atom63/atom63-design-system/commit/2d6e0fbcf2fa5d415a83c817ee7baf42ac99328d), [`d8ba794`](https://github.com/atom63/atom63-design-system/commit/d8ba7949b99c469bf27c31e9f39e2a3a5b4a31db)]:
  - @atom63/styles@0.1.0-beta.23

## 0.4.0-beta.25

### Patch Changes

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#563](https://github.com/atom63/atom63-design-system/pull/563) [`4ae2452`](https://github.com/atom63/atom63-design-system/commit/4ae2452def821fb3d0b10bb8cef390860f62921d) Thanks [@atom63](https://github.com/atom63)! - Widen the `@atom63/ui-react` peer range to `^0.2.0-beta.29` instead of the release each package was built against, so moving ui-react's dist-tags back to an earlier beta no longer leaves an unmeetable peer.
- Updated dependencies [[`9be7715`](https://github.com/atom63/atom63-design-system/commit/9be77158657e3e90f59e1f8547f00fa48905e10b), [`862b0c2`](https://github.com/atom63/atom63-design-system/commit/862b0c26a709ecd57306db42d89e4d3e34be60d0), [`67fe35d`](https://github.com/atom63/atom63-design-system/commit/67fe35d2a49809a8897d5c3e2b4e4dabaf904092), [`85c850b`](https://github.com/atom63/atom63-design-system/commit/85c850b5b741f8c77ba2c9262761effb7fcbc88d), [`6a2887c`](https://github.com/atom63/atom63-design-system/commit/6a2887cde677e1d28b37c9948e9aebe1d1149886), [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568), [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616), [`50c5ad6`](https://github.com/atom63/atom63-design-system/commit/50c5ad6ca66f91102ffdf2371f374a0bb9b1c616), [`1b08a86`](https://github.com/atom63/atom63-design-system/commit/1b08a86ad7e3064cddf2598a797139911c8ea6ba), [`e75dfb5`](https://github.com/atom63/atom63-design-system/commit/e75dfb58a5677eb91159235a30907c5eb8eebe16), [`859bc74`](https://github.com/atom63/atom63-design-system/commit/859bc741c9e7774642587472dce248b019c9da1f)]:
  - @atom63/styles@0.1.0-beta.22

## 0.4.0-beta.24

### Patch Changes

- Updated dependencies [[`bb42e4c`](https://github.com/atom63/atom63-design-system/commit/bb42e4cb888062f7a47fb091f3c3bee650324fc2), [`83a29a1`](https://github.com/atom63/atom63-design-system/commit/83a29a16bd1431a6f05e2987e81c5a4b1ce80b34), [`e9b1fbc`](https://github.com/atom63/atom63-design-system/commit/e9b1fbce284b9bbeab0343b9c973a46437da9039), [`cc199b0`](https://github.com/atom63/atom63-design-system/commit/cc199b0512891cfdc9a8db3259331e8ec2feacac), [`7efa219`](https://github.com/atom63/atom63-design-system/commit/7efa21999aa283674c9383cbab0aea05131ccb3c), [`f681bdf`](https://github.com/atom63/atom63-design-system/commit/f681bdfef6e8cbf9bf9331894a92e89df6fe6e16)]:
  - @atom63/styles@0.1.0-beta.21
  - @atom63/ui-react@0.2.0-beta.32

## 0.4.0-beta.23

### Minor Changes

- [#506](https://github.com/atom63/atom63-design-system/pull/506) [`75848f5`](https://github.com/atom63/atom63-design-system/commit/75848f508b41577ebbcaeb5d3aad083c20d628cb) Thanks [@atom63](https://github.com/atom63)! - `CodeBlock` takes an optional `title`, such as a file name, and shows it in the header in place of the language. In MDX, write it on the fence: ```` ```md title="AGENTS.md" ````. The `figure` that rehype-pretty-code wraps around a titled fence now moves its caption into the block's header, so the title no longer renders as loose text above the block. Any other `figure` renders as written.

### Patch Changes

- Updated dependencies [[`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`551ea9a`](https://github.com/atom63/atom63-design-system/commit/551ea9ae424baab8844fcf5308b13091e7708b2b), [`e2c0991`](https://github.com/atom63/atom63-design-system/commit/e2c0991dbbc3d0df8553ffb050196d1d5460844b), [`f860416`](https://github.com/atom63/atom63-design-system/commit/f8604166a6b856826b2d275a612e7b4961484c55), [`e2c0991`](https://github.com/atom63/atom63-design-system/commit/e2c0991dbbc3d0df8553ffb050196d1d5460844b), [`75848f5`](https://github.com/atom63/atom63-design-system/commit/75848f508b41577ebbcaeb5d3aad083c20d628cb)]:
  - @atom63/ui-react@0.2.0-beta.31
  - @atom63/styles@0.1.0-beta.20

## 0.4.0-beta.22

### Minor Changes

- [#528](https://github.com/atom63/atom63-design-system/pull/528) [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e) Thanks [@atom63](https://github.com/atom63)! - Guard layouts against sideways scrolling on phones and squeezed columns beside a sidebar.
  
  - `@atom63/eslint-plugin`: new `grid-columns` rule (also in `check:craft`). It flags a base `grid` or `inline-grid` with no column template, whose implicit `auto` column grows to its widest content; WebKit on iPhone does this even for an image with `max-width: 100%`. Add `grid-cols-1` (`minmax(0, 1fr)`).
  - `@atom63/mdx`: `Grid`, `StatGrid`, `Timeline`, `Compare`, `ComparisonPair`, `ScrollStage` and `DemoStage` switch their columns, direction and aspect on their own width (container queries) instead of the viewport, so they stay one column in a narrow reading column at any viewport. `Grid` and `StatGrid` now render an outer `@container` element around the grid; `StatGrid`'s `className` stays on the outer element.
  - `@atom63/ui-react`: the Dialog, AlertDialog, Drawer and Sheet viewports and `FormItem` hold their single column to the container (`minmax(0, 1fr)`), so wide content cannot widen them. The prebuilt utilities in `styles.css` now sit in a `utilities.prebuilt` sub-layer, so an app that also runs Tailwind keeps its own utilities: before, a loaded `styles.css` beat the app's responsive variants (its `.grid-cols-1` overrode the app's `@xl:grid-cols-2`).
  - `@atom63/cli`: new agent rule `fluid-layout`.
  - `@atom63/create`: the starters' grids have a base column template, so they pass `grid-columns`.

### Patch Changes

- Updated dependencies [[`c19cad9`](https://github.com/atom63/atom63-design-system/commit/c19cad9773f5d38f72799cbfca9287acef9d1947), [`6af3559`](https://github.com/atom63/atom63-design-system/commit/6af3559b9273a04f8cd53e32c2b761638b0f536e)]:
  - @atom63/ui-react@0.2.0-beta.30

## 0.4.0-beta.21

### Patch Changes

- [#512](https://github.com/atom63/atom63-design-system/pull/512) [`f90c1c1`](https://github.com/atom63/atom63-design-system/commit/f90c1c1d9f8d0a7d976171164a1220428ee9d366) Thanks [@atom63](https://github.com/atom63)! - Code blocks highlight Swift. `lang="swift"` now gets syntax colours instead of plain text.

- [#521](https://github.com/atom63/atom63-design-system/pull/521) [`b62d29d`](https://github.com/atom63/atom63-design-system/commit/b62d29da724330fdea95f35c8852ef3368ae9d27) Thanks [@atom63](https://github.com/atom63)! - SidebarNavTree rows keep their own `--a63-control-font-size-sm` instead of the Sidebar size ramp's xs font, so a phone scope sets them at body size (17px) to match their 44px touch rows; desktop stays 12px. LayerStack lays out by its own width (container queries) instead of the viewport, so it no longer breaks one word per line in a reading column beside a sidebar.

- [#492](https://github.com/atom63/atom63-design-system/pull/492) [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53) Thanks [@atom63](https://github.com/atom63)! - `Skeleton` takes `shape`: `block` (default, unchanged), `text` for a line of text with the smaller `--radius-sm`, and `circle` for an avatar or icon. The contract lists the shapes (`skeletonShapes`). The stat-row and dashboard templates and `MdxPageSkeleton` use it instead of `rounded-*` overrides, and render the same.
- Updated dependencies [[`ae65cc8`](https://github.com/atom63/atom63-design-system/commit/ae65cc82daa7da85a71cff915dcacc947d0b92ea), [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a), [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178), [`66f461a`](https://github.com/atom63/atom63-design-system/commit/66f461a580dc18227a625ad4c1c9986970b6315d), [`f990653`](https://github.com/atom63/atom63-design-system/commit/f99065319fd3734a60e8f66203811a8da9afd903), [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970), [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a), [`b62d29d`](https://github.com/atom63/atom63-design-system/commit/b62d29da724330fdea95f35c8852ef3368ae9d27), [`e33421e`](https://github.com/atom63/atom63-design-system/commit/e33421e458c34df2bde6893c4be09edaf6044d1d), [`27991d4`](https://github.com/atom63/atom63-design-system/commit/27991d4c26d18aa7b0836b2a4671bff2ddf75baf), [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b), [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7), [`5e390dc`](https://github.com/atom63/atom63-design-system/commit/5e390dc4d9aa8136bacf9faeca92db42290284d9), [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53)]:
  - @atom63/ui-react@0.2.0-beta.29

## 0.4.0-beta.20

### Patch Changes

- [#479](https://github.com/atom63/atom63-design-system/pull/479) [`e4e7193`](https://github.com/atom63/atom63-design-system/commit/e4e7193cc1baf96073999335f002a40436a2fa42) Thanks [@atom63](https://github.com/atom63)! - `PageTableOfContents` now marks the last heading once the reader scrolls to the bottom of the page. Short closing sections could never reach the active line, so the highlight used to stop on an earlier heading.

## 0.4.0-beta.19

### Patch Changes

- Updated dependencies [[`4b25925`](https://github.com/atom63/atom63-design-system/commit/4b2592591bd372262d5ded467ff825b83a8e89ce), [`7571d28`](https://github.com/atom63/atom63-design-system/commit/7571d28b7ea42ef582ce20f82ed1b40054803305)]:
  - @atom63/ui-react@0.2.0-beta.28
  - @atom63/styles@0.1.0-beta.19

## 0.4.0-beta.18

### Patch Changes

- [#452](https://github.com/atom63/atom63-design-system/pull/452) [`49710eb`](https://github.com/atom63/atom63-design-system/commit/49710ebc61e46f489f3f159ad3a80088d7fc8eed) Thanks [@atom63](https://github.com/atom63)! - CodeBlock draws one boundary: the frame's tray keeps its edge, and the code panel inside it no longer adds a second ring, fill and shadow.

- [#452](https://github.com/atom63/atom63-design-system/pull/452) [`49710eb`](https://github.com/atom63/atom63-design-system/commit/49710ebc61e46f489f3f159ad3a80088d7fc8eed) Thanks [@atom63](https://github.com/atom63)! - Tables in MDX prose show their scroll shadows only while the table is wider than its column. Chromium drew both edge shadows on a table that fit.

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
- Updated dependencies [[`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855), [`9526de0`](https://github.com/atom63/atom63-design-system/commit/9526de044e32d214d41e24d197928ee0e8c88b12), [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4), [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc)]:
  - @atom63/ui-react@0.2.0-beta.27
  - @atom63/styles@0.1.0-beta.18

## 0.4.0-beta.17

### Patch Changes

- [#440](https://github.com/atom63/atom63-design-system/pull/440) [`cb6ae1b`](https://github.com/atom63/atom63-design-system/commit/cb6ae1b0dfdc50101b6cb6e88189070e1c5960ef) Thanks [@atom63](https://github.com/atom63)! - Build class names with `cn()` or a joined array instead of template strings. `AppearanceMenu`'s `panelClassName` now merges through `cn()`, so it can override the panel's own fill and shadow classes.
- Updated dependencies [[`cbb1046`](https://github.com/atom63/atom63-design-system/commit/cbb10468e9a4da216c7434782ff9948a9ab662ea), [`7f67c71`](https://github.com/atom63/atom63-design-system/commit/7f67c714b58a5ec7f763d0fff9bfb2f43cae4713), [`cb6ae1b`](https://github.com/atom63/atom63-design-system/commit/cb6ae1b0dfdc50101b6cb6e88189070e1c5960ef), [`3dfd57a`](https://github.com/atom63/atom63-design-system/commit/3dfd57a6eb663ee01668932a696d372578d0fcfd), [`17fadda`](https://github.com/atom63/atom63-design-system/commit/17fadda05a0f1f470a0062ff10dfc22e42c328db), [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a), [`cceec9f`](https://github.com/atom63/atom63-design-system/commit/cceec9f8d267b158f8cdcd7224bbfa87e11f84b7), [`218de41`](https://github.com/atom63/atom63-design-system/commit/218de41ddd069ba9ddecc653e8e51340c48e245a), [`40a67e0`](https://github.com/atom63/atom63-design-system/commit/40a67e04ccab532c34b28ecc582be3cc657bec60)]:
  - @atom63/ui-react@0.2.0-beta.26
  - @atom63/styles@0.1.0-beta.17

## 0.4.0-beta.16

### Patch Changes

- [#429](https://github.com/atom63/atom63-design-system/pull/429) [`cf400c6`](https://github.com/atom63/atom63-design-system/commit/cf400c6afdd996121fed9c3483f41f297100be27) Thanks [@atom63](https://github.com/atom63)! - `MermaidDiagram` loads no fonts from Google. The renderer added `@import` rules for its `font` option (the page's own font stack, so the request always failed) and for JetBrains Mono, which it used for class diagram members. Both requests sent every reader's address to a third party and broke under a strict CSP. The imports are dropped, and class members now use the page's monospace font, so class diagrams change from JetBrains Mono to the theme's mono face.
- Updated dependencies [[`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`79e1510`](https://github.com/atom63/atom63-design-system/commit/79e1510b0b6866f5072093c1352d19f15bc85c5f), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7), [`6075d27`](https://github.com/atom63/atom63-design-system/commit/6075d2769abdac3077b25b4e79929bdc2bad83c7)]:
  - @atom63/ui-react@0.2.0-beta.25
  - @atom63/styles@0.1.0-beta.16

## 0.4.0-beta.15

### Minor Changes

- [#404](https://github.com/atom63/atom63-design-system/pull/404) [`d3e527c`](https://github.com/atom63/atom63-design-system/commit/d3e527c1b230a776637041087d6089f9e9d60c15) Thanks [@atom63](https://github.com/atom63)! - Take `@atom63/ui-react` as a peer dependency instead of an exact-pinned dependency. The published range is `^` the `@atom63/ui-react` version each package was built against, so an app installs one copy of `@atom63/ui-react` and these packages render with it, rather than each pulling its own pinned copy. Apps must now install `@atom63/ui-react` themselves, along with its required peer `react-hook-form`; the install docs say so.

### Patch Changes

- Updated dependencies [[`29e8260`](https://github.com/atom63/atom63-design-system/commit/29e8260c37326d457232b1d14d81255474add031), [`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c), [`df1bcf2`](https://github.com/atom63/atom63-design-system/commit/df1bcf2eedde4d3cd96f2040c44d70c5123baacf), [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb), [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16), [`f9d873a`](https://github.com/atom63/atom63-design-system/commit/f9d873a30aca96246d75d1bd7fd8eec9a578fe55), [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5), [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16), [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5), [`c5345ca`](https://github.com/atom63/atom63-design-system/commit/c5345caa1ce855b8a7f1beebd6b9b2727446f53d)]:
  - @atom63/ui-react@0.2.0-beta.24
  - @atom63/styles@0.1.0-beta.15

## 0.4.0-beta.14

### Patch Changes

- [#379](https://github.com/atom63/atom63-design-system/pull/379) [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a) Thanks [@atom63](https://github.com/atom63)! - Raise the minimum `lucide-react` to `^1.78.0` (ui-react, mdx, widgets), `react-resizable-panels` to `^4.24.1` and `tailwind-merge` to `^3.7.1` (ui-react).

- [#378](https://github.com/atom63/atom63-design-system/pull/378) [`a43c257`](https://github.com/atom63/atom63-design-system/commit/a43c257d9e4141d70c9b4de4adad1d472c3a52d6) Thanks [@atom63](https://github.com/atom63)! - Keep `PageTableOfContents` and `ComparisonPair` text at 4.5:1 in light mode. Inactive inline links,
  inactive depth-3 rail links and the comparison badge and switch labels now read in
  `--a63-text-secondary` at full strength instead of an alpha-dimmed mix of a text token, which
  dropped depth-3 links to 3.31:1 on a light surface. Depth-3 links still step down through their
  smaller size and indent.
- Updated dependencies [[`4369b49`](https://github.com/atom63/atom63-design-system/commit/4369b494a2838cf68c1976f3a22b203685bb0e55), [`1206029`](https://github.com/atom63/atom63-design-system/commit/12060292b40e0704a603ab8f54484392567953dd), [`a43c257`](https://github.com/atom63/atom63-design-system/commit/a43c257d9e4141d70c9b4de4adad1d472c3a52d6), [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335), [`8ac4924`](https://github.com/atom63/atom63-design-system/commit/8ac4924d1271e9243d2061598449eb6a663b7e67), [`14f2481`](https://github.com/atom63/atom63-design-system/commit/14f248101418ff39e72731be3f4f82cfebbdd761), [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988)]:
  - @atom63/ui-react@0.2.0-beta.23
  - @atom63/styles@0.1.0-beta.14

## 0.4.0-beta.13

### Patch Changes

- [#375](https://github.com/atom63/atom63-design-system/pull/375) [`0ff95c3`](https://github.com/atom63/atom63-design-system/commit/0ff95c37b637c9ca02c0e75349deddd44846fc4d) Thanks [@atom63](https://github.com/atom63)! - Mark every client component with `'use client'` so it keeps a client boundary in React Server Components. CodeBlock, CreditsBlock, DemoConfigPanel, DocExample, FigureBlock, MermaidDiagram, PageTableOfContents, the figure lightbox host, the MDX components map, the live preview, the source editor and view, Reveal, Stagger and the example context called hooks without the directive, so the build shipped them unmarked and a server component that imported them failed. Each block folder's barrel now builds one file per module, as the public entries do, so DemoConfigPanel sits apart from the server-safe DemoStage.
- Updated dependencies [[`9b01a87`](https://github.com/atom63/atom63-design-system/commit/9b01a875f706becf9fcd163f689e1e9484e345c9)]:
  - @atom63/ui-react@0.2.0-beta.22

## 0.4.0-beta.12

### Patch Changes

- Updated dependencies [[`f00d3b0`](https://github.com/atom63/atom63-design-system/commit/f00d3b0efeacade5986cf1b97dbf12b12441ab32)]:
  - @atom63/ui-react@0.2.0-beta.21

## 0.4.0-beta.11

### Patch Changes

- Updated dependencies [[`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0)]:
  - @atom63/ui-react@0.2.0-beta.20

## 0.4.0-beta.10

### Patch Changes

- Updated dependencies [[`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18)]:
  - @atom63/ui-react@0.2.0-beta.19

## 0.4.0-beta.9

### Patch Changes

- Updated dependencies [[`06093d4`](https://github.com/atom63/atom63-design-system/commit/06093d44b3e1525c699e8806e8761fcd70daa408), [`d9114fe`](https://github.com/atom63/atom63-design-system/commit/d9114fed7fdbdc72762b74d1db8c8981f00fc46f), [`091a94c`](https://github.com/atom63/atom63-design-system/commit/091a94c24f70993fb7fc54f1b34b974c08ba1915), [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a), [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023), [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f), [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2), [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81), [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038), [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299), [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463), [`251c53e`](https://github.com/atom63/atom63-design-system/commit/251c53ec14d8161f7858457440c9d852ad50aa5f)]:
  - @atom63/ui-react@0.2.0-beta.18
  - @atom63/styles@0.1.0-beta.13

## 0.4.0-beta.8

### Patch Changes

- [#344](https://github.com/atom63/atom63-design-system/pull/344) [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92) Thanks [@atom63](https://github.com/atom63)! - Danger text, edges and accents no longer read the danger button fill. The inform danger border uses `--a63-border-danger` and its danger text `--a63-text-danger`; the widget error badge draws its border in `--a63-border-danger` and its tint from `--a63-status-danger`; the ComparisonPair "before" dot uses `--a63-status-danger`.

- [#344](https://github.com/atom63/atom63-design-system/pull/344) [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92) Thanks [@atom63](https://github.com/atom63)! - Built files keep `'use client'`. A post-build step puts the directive back at the top of every built file that holds a `'use client'` source module, including the `provider`, `atom63-theme` and lightbox parts entries, so React Server Components bundlers see the client boundary. Three ui-react files that also carry server-safe exports (the `theme` and `media` entries and the lightbox internals) stay unmarked.
- Updated dependencies [[`a4ff444`](https://github.com/atom63/atom63-design-system/commit/a4ff444ae401d612979f81e145e274d11882097e), [`84c3d08`](https://github.com/atom63/atom63-design-system/commit/84c3d085c8d2449e14d88628d4beaab21e087dc2), [`866802a`](https://github.com/atom63/atom63-design-system/commit/866802aaca193d28791737d9d0be959ce014e514), [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92)]:
  - @atom63/ui-react@0.2.0-beta.17
  - @atom63/styles@0.1.0-beta.12

## 0.4.0-beta.7

### Patch Changes

- [#334](https://github.com/atom63/atom63-design-system/pull/334) [`380497a`](https://github.com/atom63/atom63-design-system/commit/380497abd2b9a06bce66fe6488dcf6e7b2dd9cc2) Thanks [@atom63](https://github.com/atom63)! - The `@atom63/mdx` entries now tree-shake. Each module a public entry re-exports is built as its own file, and the entries are lists of re-exports over them, so a bundler drops the blocks an app does not import. One import now costs a consumer bundle 0.8 kB gzip for `isExternalMdxHref` (was 160.9 kB) and 19.7 kB for `Accordion` from `./blocks` (was 100.8 kB). The public exports are unchanged.
  
  `createMdxComponents`, `mdxComponents` and `blockMdxComponents` now register every name in `portableBlockNames`: `KeyIdea`, `Compare`, `ImageCompare`, `LayerStack` and `MdxPageSkeleton` work in MDX without being passed in.
  
  `KeyIdea`, `Steps` and `Timeline` draw one boundary: the tray keeps its fill and shadow, and the panel inside it has no ring, fill or shadow.
- Updated dependencies [[`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`986777c`](https://github.com/atom63/atom63-design-system/commit/986777cf20470248992e09e56ad89a3aa40fc149), [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa), [`a5e997e`](https://github.com/atom63/atom63-design-system/commit/a5e997ec97a7dca091e32beb86f8b7a9c6ab00bc)]:
  - @atom63/ui-react@0.2.0-beta.16
  - @atom63/styles@0.1.0-beta.11

## 0.4.0-beta.6

### Patch Changes

- Updated dependencies [[`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987), [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994), [`593d783`](https://github.com/atom63/atom63-design-system/commit/593d783b1d730f1eabb94039036767fbd8e54996), [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd), [`b496558`](https://github.com/atom63/atom63-design-system/commit/b496558edfb8fed1fe7a4cf89a89a56da978b5f1), [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d)]:
  - @atom63/ui-react@0.2.0-beta.15
  - @atom63/styles@0.1.0-beta.10

## 0.4.0-beta.5

### Patch Changes

- Updated dependencies [[`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32), [`336a05c`](https://github.com/atom63/atom63-design-system/commit/336a05c908f7ba943cc9cff76a62c9c9c48a1e2c), [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e)]:
  - @atom63/ui-react@0.2.0-beta.14

## 0.4.0-beta.4

### Minor Changes

- [#304](https://github.com/atom63/atom63-design-system/pull/304) [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3) Thanks [@atom63](https://github.com/atom63)! - Fix feedback, status and media accessibility gaps from the readiness review:
  
  - `Alert`'s info, success and warning action labels use their status `-subtle-foreground` text step, so they reach 4.5:1 on the tinted fill in every theme and mode. The live region follows the tone: error and warning render `role="alert"` (assertive); default, info and success render `role="status"` (polite). Pass `role` to override.
  - `EmptyErrorDetail`'s "Show details" toggle is a muted ghost Button, so its label rests in the secondary text colour (4.5:1) instead of a 60% mix of it.
  - `FeedbackState` keeps one live region mounted in every state: polite (`role="status"`) for loading and the result states, assertive (`role="alert"`) for an error. It is no longer `aria-busy` while loading, which silenced it. Its title is a heading, level 3 unless `level` sets another.
  - `LoadMoreTrigger`'s Retry action gets a hit area of `--a63-control-min-target` (44px on coarse pointers) around its text.
  - `@atom63/mdx` `VideoBlock` does not autoplay when the reader prefers reduced motion. An autoplaying video without `controls` gets a pause and play toggle (an overlay Button named by `pauseLabel` and `playLabel`), and a decorative video without controls is `aria-hidden` instead of labelled.
  - `@atom63/widgets` controls reach a 44 physical px hit area on coarse pointers: inside a widget, a Button's hit area grows to `--widget-interaction-target` while the control keeps its 24px proportion.

### Patch Changes

- [#288](https://github.com/atom63/atom63-design-system/pull/288) [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071) Thanks [@atom63](https://github.com/atom63)! - Add the danger status role: `--a63-status-danger` (step 600 in light mode, 500 in dark mode) with `-foreground`, `-subtle` and `-subtle-foreground`, for error icons, borders and tints. `--a63-action-danger` stays the danger button fill. The contrast test now checks `--a63-status-danger` (3:1) and `--a63-text-danger` (4.5:1) in every theme and mode, and `compat/a63-from-shadcn.css` maps both from `--destructive`.
  
  Alert's error tone draws its icon, border and fill from `--a63-status-danger` and its action label in `--a63-text-danger`, and its action sits at the inline end, so it no longer covers the title in right-to-left layouts. In `@atom63/mdx`, KeyIdea's eyebrow and the active PageTableOfContents link use `--a63-text-accent`; Compare's negative item, StatCard's down trend, the MermaidDiagram and live-preview error text use `--a63-text-danger`; the error Callout and Compare's negative marker use `--a63-status-danger`. The CLI agent index lists the new tokens.

- [#306](https://github.com/atom63/atom63-design-system/pull/306) [`bdcee47`](https://github.com/atom63/atom63-design-system/commit/bdcee4751d28defbc59ef3f5aefad0aad4bfc89a) Thanks [@atom63](https://github.com/atom63)! - Document every `@atom63/mdx` block. A new docs page, "MDX blocks" (`atom63 docs pattern-mdx-blocks`), gives each of the 30 blocks what it is for, a working example and its props, read from the block's TypeScript types with defaults and doc comments. `atom63 api <Block>` now prints that section, so `atom63 api KeyIdea` answers with the purpose, an example and the props, not only the import line. The `@atom63/mdx` README points to the page.

- [#293](https://github.com/atom63/atom63-design-system/pull/293) [`66a0aca`](https://github.com/atom63/atom63-design-system/commit/66a0aca3394b62efe3530e34919fd31327fdf8b8) Thanks [@atom63](https://github.com/atom63)! - `VideoBlock` takes `trackLang` (default `en`) and `trackLabel` for its caption track. The default label is the language's own name ("English", "Deutsch"), replacing the fixed "English captions". Adds render and accessibility tests for `ColorSwatchItem`, `KeyIdea`, `MdxPageSkeleton`, `MediaCaption`, `MediaPlaceholder`, `PageMeta`, `ResourceList`, `VideoBlock` and `ExampleContainer`.

- [#279](https://github.com/atom63/atom63-design-system/pull/279) [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65) Thanks [@dependabot](https://github.com/apps/dependabot)! - Depend on motion ^14.14.0 instead of ^13.1.1. Motion 14 has no breaking changes to its public API.

- [#305](https://github.com/atom63/atom63-design-system/pull/305) [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba) Thanks [@atom63](https://github.com/atom63)! - The README says the stability column is the API tier of each entry while the package is still beta.
- Updated dependencies [[`5304568`](https://github.com/atom63/atom63-design-system/commit/5304568ca070b05305f865b2b8d411c8667c48b9), [`9d419a3`](https://github.com/atom63/atom63-design-system/commit/9d419a3c93fb3bd92cbecff32176b0c637ce402c), [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582), [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071), [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3), [`09a3299`](https://github.com/atom63/atom63-design-system/commit/09a3299b1e7c1ce2498e3c1ed10a6f6f4ee4e7c8), [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1), [`2cea63d`](https://github.com/atom63/atom63-design-system/commit/2cea63dc522d9597dfccea2f61410c6f36ece136), [`77fd109`](https://github.com/atom63/atom63-design-system/commit/77fd109bb3277687a709be96abb7a0b280525ea9), [`a4188c4`](https://github.com/atom63/atom63-design-system/commit/a4188c47cab00e73439be61c39be0c2424644176), [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65), [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754), [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba), [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba), [`34d8578`](https://github.com/atom63/atom63-design-system/commit/34d85787157a079355820596ddb437dea0962d97)]:
  - @atom63/ui-react@0.2.0-beta.13
  - @atom63/styles@0.1.0-beta.9

## 0.4.0-beta.3

### Patch Changes

- [#195](https://github.com/atom63/atom63-design-system/pull/195) [`39c39c2`](https://github.com/atom63/atom63-design-system/commit/39c39c2280cf3fdfae86572b09f8d64a1923e791) Thanks [@dependabot](https://github.com/apps/dependabot)! - Raise runtime dependency floors: `@atom63/ui-react` now needs `react-day-picker` `^10.0.2` and `react-resizable-panels` `^4.14.6`, and `@atom63/mdx` needs `shiki` `^4.5.0`.
- Updated dependencies [[`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`88bf796`](https://github.com/atom63/atom63-design-system/commit/88bf79612ed208ee8b1161334c17c2a1c0b95cb2), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65), [`105231e`](https://github.com/atom63/atom63-design-system/commit/105231e3d30eb89e3e220b548b11480282855d26), [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`60f82a5`](https://github.com/atom63/atom63-design-system/commit/60f82a530e79e693dc6343cfcca105766cfc206d), [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493), [`82e55eb`](https://github.com/atom63/atom63-design-system/commit/82e55eb7951009488ae297d613e9ca0ece904bbc), [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9), [`292bd89`](https://github.com/atom63/atom63-design-system/commit/292bd899e32b8c62b9811567f4dc3047d41befe7), [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5), [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89), [`0819d54`](https://github.com/atom63/atom63-design-system/commit/0819d54264e2219b6cb049e854e2e5e9c5c7f791), [`c537c27`](https://github.com/atom63/atom63-design-system/commit/c537c278e6b56f6b5dea557ad8b22b1ef75a4ea2), [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e), [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5), [`b070cf4`](https://github.com/atom63/atom63-design-system/commit/b070cf4a007c8529bf6d13454e8716740c20dc5c), [`39c39c2`](https://github.com/atom63/atom63-design-system/commit/39c39c2280cf3fdfae86572b09f8d64a1923e791), [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a), [`70edde7`](https://github.com/atom63/atom63-design-system/commit/70edde79b9f3bab35680c2c471b4a23d65bb0984), [`07e274e`](https://github.com/atom63/atom63-design-system/commit/07e274ee36c53520a3e23f1617e84377f1653ed0), [`addae94`](https://github.com/atom63/atom63-design-system/commit/addae94c49a53d5e930509a5ab46e8b8e4955079), [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3), [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b), [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3), [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4), [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d), [`54ac87f`](https://github.com/atom63/atom63-design-system/commit/54ac87f0cf53ac8fcac439f8590cf3155fd49f86), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9), [`29e5fe7`](https://github.com/atom63/atom63-design-system/commit/29e5fe7843afa99897735df73586f14c3b4389c2), [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7), [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28), [`6701b2b`](https://github.com/atom63/atom63-design-system/commit/6701b2b67daf3c920c84aa87a72a498d27bf31d6), [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b), [`b018329`](https://github.com/atom63/atom63-design-system/commit/b0183290e065750a4d319dc30d5d975dd50d8f68), [`76f2a23`](https://github.com/atom63/atom63-design-system/commit/76f2a23688dca40b03d3778e21ab6358d52c46e9), [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236), [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160), [`42cc6b8`](https://github.com/atom63/atom63-design-system/commit/42cc6b81bc6fc1f6b4aed43c459554d5ddbb0c89), [`c0c30ea`](https://github.com/atom63/atom63-design-system/commit/c0c30eafb87fa8e94c1470973af888a76e7c9923), [`9e6182b`](https://github.com/atom63/atom63-design-system/commit/9e6182b6a00413aee4c57f46b54169b4d7bda951), [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2), [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb), [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308), [`f7b6dcb`](https://github.com/atom63/atom63-design-system/commit/f7b6dcb0f3bd52a1880a40fad31070fa094ae494), [`ada3ca5`](https://github.com/atom63/atom63-design-system/commit/ada3ca5b4a97a0195f7398b55146ce5929fa5566), [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f)]:
  - @atom63/ui-react@0.2.0-beta.12
  - @atom63/styles@0.1.0-beta.8

## 0.4.0-beta.2

### Patch Changes

- Updated dependencies [[`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6), [`52c5bb5`](https://github.com/atom63/atom63-design-system/commit/52c5bb52e9df8cec06492bf4fcabfa8b0f7e0ff8), [`5eae380`](https://github.com/atom63/atom63-design-system/commit/5eae38029e462db7ae671a4b5227d20d3cae8eb4), [`5047bc7`](https://github.com/atom63/atom63-design-system/commit/5047bc7b069223eb1949cbe4ce323bd7275a85cc), [`6c2845b`](https://github.com/atom63/atom63-design-system/commit/6c2845b4d4faeee76c0a08c10e289d6c7518c337), [`8087c69`](https://github.com/atom63/atom63-design-system/commit/8087c69bcce189266b1c90221987e654bab72f21), [`aec1a7d`](https://github.com/atom63/atom63-design-system/commit/aec1a7d8f1c30ede29b16bbc57d89f9d342c3f19), [`c152bb1`](https://github.com/atom63/atom63-design-system/commit/c152bb1f2a0f3e53340d8bd0a6f9ab7ff3cab61d), [`7ab659e`](https://github.com/atom63/atom63-design-system/commit/7ab659e77f34a4fe6195ef91a4102a1784931d5c), [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51)]:
  - @atom63/styles@0.1.0-beta.7
  - @atom63/ui-react@0.2.0-beta.11

## 0.4.0-beta.1

### Patch Changes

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

- [#69](https://github.com/atom63/atom63-design-system/pull/69) [`ff25f46`](https://github.com/atom63/atom63-design-system/commit/ff25f46fb317c1224fa170856d852f7ef859bf33) Thanks [@atom63](https://github.com/atom63)! - Publish `@atom63/mdx` from the release workflow, alongside the other design system packages.
- Updated dependencies [[`dfe96a4`](https://github.com/atom63/atom63-design-system/commit/dfe96a4d508abb209bc4a11782252d867fac6ad7), [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba), [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3), [`be6077c`](https://github.com/atom63/atom63-design-system/commit/be6077c79fc1d3126427f9e44dc8f9446a06bbcd), [`0a538ef`](https://github.com/atom63/atom63-design-system/commit/0a538ef579c3841dcfae600403ce98f47053bd52), [`db5fadc`](https://github.com/atom63/atom63-design-system/commit/db5fadc3d5326f22a063fb2ea2dbaf78acc9e25c), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`a76b878`](https://github.com/atom63/atom63-design-system/commit/a76b878ea50c2ebbe75f4e4261cab42a89e22077), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`457b90e`](https://github.com/atom63/atom63-design-system/commit/457b90e066b29fac5181cb709fc349f324e9262d), [`948aa37`](https://github.com/atom63/atom63-design-system/commit/948aa3772be67e1a27c8e007c7e014d32a17d0ca), [`78af86a`](https://github.com/atom63/atom63-design-system/commit/78af86a8af0f89a11b536109f4a0ef6e319478db), [`0b83864`](https://github.com/atom63/atom63-design-system/commit/0b8386419fb36738ea80a142b38ba523fb281983), [`cc43c53`](https://github.com/atom63/atom63-design-system/commit/cc43c539453f0d8d60209d0e99c5bcc3b1edcf1a), [`8f58388`](https://github.com/atom63/atom63-design-system/commit/8f583887296639967fe0f7c183d96e496f4e6ac0), [`7fc3f86`](https://github.com/atom63/atom63-design-system/commit/7fc3f86e4e4fe820972b417fe23f14e51f5be9c9), [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3), [`85c29a5`](https://github.com/atom63/atom63-design-system/commit/85c29a53491c3c96ca3076e0964d138d5ec9ff75), [`f321b96`](https://github.com/atom63/atom63-design-system/commit/f321b961a259bcbfe422f07387ca72856f6f912d), [`aa077f9`](https://github.com/atom63/atom63-design-system/commit/aa077f9b547d15ca61f21c65367b49f03ab414d1), [`f297a4f`](https://github.com/atom63/atom63-design-system/commit/f297a4ff8f933b52c5dac74f86f17950486fe563), [`2cd2cb1`](https://github.com/atom63/atom63-design-system/commit/2cd2cb17474284abf5b58c47e864f4127190677d), [`3de1dce`](https://github.com/atom63/atom63-design-system/commit/3de1dcee52dc86436a0530d6849727705bc48945), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`541e675`](https://github.com/atom63/atom63-design-system/commit/541e67582f86b9d9987b2ac41923dc9e5706ec95), [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217), [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b), [`f89eda9`](https://github.com/atom63/atom63-design-system/commit/f89eda9abc960caf880b57b1e41f73a7b4e8dd68), [`c3bdaf8`](https://github.com/atom63/atom63-design-system/commit/c3bdaf8648b67d7ce63bac343a5b9e42fafb5bae), [`b8a42d8`](https://github.com/atom63/atom63-design-system/commit/b8a42d86c445889f24ca80ca63e2c8433b9ae778), [`2f46468`](https://github.com/atom63/atom63-design-system/commit/2f46468f5a4b1b223f6a4235f15a47e2a0f393f4), [`38430d0`](https://github.com/atom63/atom63-design-system/commit/38430d06d2a691a43beb177906d2c8270e14b84c), [`b784cf5`](https://github.com/atom63/atom63-design-system/commit/b784cf5413e82a0343162ef1824ed73e9c19850d)]:
  - @atom63/ui-react@0.2.0-beta.10
  - @atom63/styles@0.1.0-beta.6

## 0.3.2

### Patch Changes

- Updated dependencies [[`058173d`](https://github.com/atom63/atom63-vite/commit/058173d4a52a21ac2114ad201d8d441de6fb8f07)]:
  - @atom63/ui-react@0.1.1

## 0.3.1

### Patch Changes

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`acf02b8`](https://github.com/atom63/atom63-vite/commit/acf02b8536e1c6485d0226b1ddb2763824203302) Thanks [@atom63](https://github.com/atom63)! - Fix callout paragraph and list typography, which never rendered.

  The callout recipe composed its scoped classes at runtime via an internal
  `scopeMdx` helper. Tailwind's scanner is a static lexer over source text, so it
  never saw `[&_p]:mt-1.5`, `[&_li]:text-inherit`, or the four other classes the
  helper produced — no rules were generated and the styling silently did nothing.
  Callout paragraphs now get their spacing and leading, and list items inherit the
  callout's tone color.

  `scopeMdx` is removed. It was internal (never exported from the package entry)
  and every class it produced was, by construction, invisible to the scanner.
  Scoped classes are now written out literally at the point of use.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Stack VideoDialog above detail modals and keep PhotoSwipe Escape from dismissing the case-study overlay.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`0b8c5f0`](https://github.com/atom63/atom63-vite/commit/0b8c5f087a5712bdd015ad7841efa7e6c2e9e674) Thanks [@atom63](https://github.com/atom63)! - Fix docs prose leading so it survives type scaling.

  Docs paragraphs paired `text-base` — which is `15px * --typography-scale`, a
  user-adjustable axis — with `leading-7`, a fixed 28px step. Leading froze while
  the text grew, so the ratio fell from 1.87 at the default scale to 1.24 at scale
  1.5, where lines nearly collide. Paragraphs, the page lead, and blockquotes now
  use a `1.75` ratio, which holds at every scale.

  The docs variant's paragraph and list classes are also written out literally
  instead of being composed by `scopeMdx`. Tailwind's scanner is static and cannot
  see a class assembled at runtime, so those rules were never generated from
  source — the list classes never existed at all, and the paragraph rule only
  resolved because a unit test happened to hardcode the same string as an expected
  value. `mdxTypography.docsBody`, `docsLead`, and `docsListItem` are removed;
  they described styling they could not produce.

- [#297](https://github.com/atom63/atom63-vite/pull/297) [`550fe7d`](https://github.com/atom63/atom63-vite/commit/550fe7dea75ae2a9259986b6c341f6097a9d1feb) Thanks [@atom63](https://github.com/atom63)! - Strengthen the docs variant page-title hierarchy: `h1` moves from `text-2xl`/`sm:text-3xl` semibold to `text-4xl`/`sm:text-5xl` medium, so the title reads clearly above the `h2` ramp instead of as its sibling.

- [#276](https://github.com/atom63/atom63-vite/pull/276) [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300) Thanks [@atom63](https://github.com/atom63)! - Fix PhotoSwipe: FigureLightboxHost now handles custom gallery ids from ImageBlock and ImageGrid (not only the default MDX gallery).

- [`7664581`](https://github.com/atom63/atom63-vite/commit/766458112df88d10f12c159ba053a940d85d4710) Thanks [@atom63](https://github.com/atom63)! - Load PhotoSwipe styles on demand when opening MDX figure lightboxes instead of including them in the shared MDX consumer stylesheet.

- [`894c17d`](https://github.com/atom63/atom63-vite/commit/894c17d2f356803b425402eac792e9eb6067f758) Thanks [@atom63](https://github.com/atom63)! - Add narrow subpath exports for `CreditsBlock` and `MediaCaption` so apps can consume lightweight MDX blocks without importing the full blocks barrel.

- [#318](https://github.com/atom63/atom63-vite/pull/318) [`98eb54c`](https://github.com/atom63/atom63-vite/commit/98eb54c86604ee6c7d67a7a5f8e5b466ff675d3e) Thanks [@atom63](https://github.com/atom63)! - Align article and example code content to the same frame inset, and remove duplicate padding from highlighted article code blocks.

- [#316](https://github.com/atom63/atom63-vite/pull/316) [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa) Thanks [@atom63](https://github.com/atom63)! - Add compact menu and embedded-list variants to `PageTableOfContents`, including active-section
  label reporting for responsive documentation chrome.
- Updated dependencies [[`c069a57`](https://github.com/atom63/atom63-vite/commit/c069a575b6f8bf4e3818742da3827c604fc4f480), [`869844f`](https://github.com/atom63/atom63-vite/commit/869844fab00764665f03530c9226efdbed5ee3f6), [`3ab5e63`](https://github.com/atom63/atom63-vite/commit/3ab5e63b016b63471b59c153b37d1fbfedebe88a), [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1), [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa), [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`f8cbf00`](https://github.com/atom63/atom63-vite/commit/f8cbf00f05e252c272dcf048fbb69030271b12b1), [`475b376`](https://github.com/atom63/atom63-vite/commit/475b376ca05270b49803c8c52aa22873fc6047f4), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`2e7663f`](https://github.com/atom63/atom63-vite/commit/2e7663fcc0561542b8a7d7dccdb2617732ce07fa), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`fd3f3c4`](https://github.com/atom63/atom63-vite/commit/fd3f3c4014952d5ff960ec31ad476376d330cbc0), [`7484e2f`](https://github.com/atom63/atom63-vite/commit/7484e2f373d30a8a5eaf80809d82346cae1d0b05), [`d1e3103`](https://github.com/atom63/atom63-vite/commit/d1e31032c26ede436172aea520bc1aeee26445f2), [`b0f4a28`](https://github.com/atom63/atom63-vite/commit/b0f4a285854a92799673d0518799e49998d36fa0), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300), [`ae98a86`](https://github.com/atom63/atom63-vite/commit/ae98a86ed635b527e1865457e0fbedc92f4cea7f), [`0b5b534`](https://github.com/atom63/atom63-vite/commit/0b5b5341cd1fe2a7babf0c1abfe68a8015eb1300)]:
  - @atom63/ui-react@0.1.0
  - @atom63/styles@0.0.1

## 0.3.0

### Minor Changes

- [#243](https://github.com/atom63/atom63-vite/pull/243) [`513125e`](https://github.com/atom63/atom63-vite/commit/513125e896d8f015b8d3627ebfa5992d3dfa60a3) Thanks [@atom63](https://github.com/atom63)! - Editorial engine: primitives, slots, richer blocks, and motion.

  **Layout & motion primitives** (`@atom63/mdx/primitives`): `Section` (`column`/`wide`/`bleed`), `Grid`, `Stack`, `Bleed`, `Aside`, plus `Reveal` and `Stagger` backed by motion tokens and a single `useMdxReducedMotion` gate.

  **Named-slot composition**: `createSlot` / `hasSlot` / `pickSlot` / `pickRest`. `Callout` and `FigureBlock` gain named slots (`Callout.Icon/Title/Body/Actions`, `FigureBlock.Caption/Aside`); `Compare` gains `Compare.Title/Description`; `DocExample` gains `Title/Preview/Code` — all backward-compatible with existing props.

  **New content blocks**: `Tabs`, `Accordion` (wrapping the accessible `@atom63/ui` components), `Steps`, `Timeline`, `StatCard`/`StatGrid`, and `ScrollStage` (scrollytelling with a pinned, crossfading media pane; reduced-motion-safe). `MermaidDiagram` gains an optional `animated` draw-on-reveal.

  **i18n**: hardcoded UI/aria strings in `LayerStack`, `CodeBlock`, `DocExample`, `ComparisonPair`, `CreditsBlock`, and `MermaidDiagram` are now overridable props/label objects with English defaults.

  **Breaking (pre-1.0)**: `CodeBlockVariantProvider` is no longer a public export — it moved to an internal module. Removing a public export is a breaking change; per pre-1.0 semver it rides this `minor` bump. No known consumer imported it (`Compare` uses it internally); if you did, wrap embedded code differently or file an issue.

### Patch Changes

- Updated dependencies [[`5f3a502`](https://github.com/atom63/atom63-vite/commit/5f3a5026f3b3b11b6d17587d3c25f5352dc28321)]:
  - @atom63/ui@0.2.1

## 0.2.0

### Minor Changes

- [#106](https://github.com/atom63/atom63-vite/pull/106) [`c9fc8af`](https://github.com/atom63/atom63-vite/commit/c9fc8aff741746094196fc9626252822c1160054) Thanks [@atom63](https://github.com/atom63)! - Initial release to GitHub Packages

### Patch Changes

- Updated dependencies [[`c9fc8af`](https://github.com/atom63/atom63-vite/commit/c9fc8aff741746094196fc9626252822c1160054)]:
  - @atom63/ui@0.2.0
