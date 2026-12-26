# @atom63/inform

## 0.2.0-beta.22

### Minor Changes

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove the deprecated names of the widget, MDX and inform packages:
  
  - widgets: the style helpers give way to the class helpers and the widget-unit utilities. `widgetTypeStyle` is `widgetTypeClass`, `widgetInsetStyle` is `widgetInsetClass`, `widgetClampRelief` is `widgetClampReliefClass`, `widgetChromeIconStyle` is `widgetChromeIconClass`, and `wuStyle.gap(6)` is `gap-wu-6` from `@atom63/widgets/tailwind.css`. `wuMerge`, `WIDGET_BODY_INSET_CLASS`, `widgetTypeRole` and the types `WidgetTypeRole`, `WidgetTypeRampRoleInput`, `WidgetTypeStyleOptions` and `WidgetTextToneInput` are gone. The ramp role `displayCompact` is `display-compact`, and WidgetText `tone="default"` is `"neutral"`.
  - mdx: `PhotoSwipeGallery`, `PhotoSwipeImage` and `usePhotoSwipe` give way to `FigureLightboxHost`, mounted once, and `FigureLightboxTrigger`. The type `PhotoSwipeImageData` stays.
  - inform: the severity `danger` is `error`; `informSeverity` and `InformSeverityInput` are gone.

### Patch Changes

- [#1045](https://github.com/atom63/atom63-design-system/pull/1045) [`b0c09f1`](https://github.com/atom63/atom63-design-system/commit/b0c09f13f793233677bfbba743898605b132dd1d) Thanks [@atom63](https://github.com/atom63)! - Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:
  
  - `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
  - `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
  - `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.
  
  CSS classes and `data-slot` values have not changed.

## 0.2.0-beta.21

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

- [#990](https://github.com/atom63/atom63-design-system/pull/990) [`c552415`](https://github.com/atom63/atom63-design-system/commit/c552415f3ddfde4517cd4770524e97c5d34b2775) Thanks [@atom63](https://github.com/atom63)! - `installStaleChunkReload` holds back every chunk that fails while its reload is on the way. A page that asked for several chunks at once after a deploy showed the error page until the reload landed, because only the first failure was held back.

## 0.2.0-beta.20

### Minor Changes

- [#907](https://github.com/atom63/atom63-design-system/pull/907) [`2797376`](https://github.com/atom63/atom63-design-system/commit/2797376c8521708dac8dd11b5563aef726b369b7) Thanks [@atom63](https://github.com/atom63)! - The inform surfaces are drawn from recipes (`packages/design/components/inform`, `inform-banner`, `inform-corner-flyout`, `inform-dialog` and `inform-spotlight`), the first components outside `@atom63/ui-react` to be: the recipe pipeline now reads web bindings from inform, widgets and mdx as well. Nothing looks different. Every surface now styles its title and the banner its edge from `data-severity`, so the surfaces no longer add `a63-Inform-text-*` or `a63-Inform-border-*` classes, and `SEVERITY_TEXT_CLASS` and `SEVERITY_BORDER_CLASS` are removed: a surface of your own styles itself from `data-severity` the same way. The banner sets `data-slot="inform-banner"`. `@atom63/ui-foundation` exports the five contracts.

- [#906](https://github.com/atom63/atom63-design-system/pull/906) [`e77b565`](https://github.com/atom63/atom63-design-system/commit/e77b5655999b33af0552d645c88196a3824793f2) Thanks [@atom63](https://github.com/atom63)! - The error severity is now named `error`, as every other status list in the design system names it (Alert, Toast, FeedbackState, ChatSteps). `InformSeverity` is `'info' | 'success' | 'warning' | 'error'`, surfaces render `data-severity="error"`, and the part classes are `a63-Inform-border-error` and `a63-Inform-text-error`. Surfaces and messages still accept `danger` through the new `InformSeverityInput` type and read it as `error`; `danger` is deprecated and will be removed in a later release. `informSeverity()` normalises a severity the same way.

### Patch Changes

- [#912](https://github.com/atom63/atom63-design-system/pull/912) [`f869508`](https://github.com/atom63/atom63-design-system/commit/f869508c8073fd57f8c50da17e62694d16dff697) Thanks [@atom63](https://github.com/atom63)! - InformFlyoutStack takes its geometry from the corner flyout recipe (part `stack`): the edge inset, the 14px peek, the 5% narrowing per card and the item-spacing gap are recipe slots, and the stack's width is a recipe value. The component only measures card heights and passes them as custom properties; the stylesheet draws the offsets. Placement and rendering are unchanged.

## 0.2.0-beta.19

### Patch Changes

- [#823](https://github.com/atom63/atom63-design-system/pull/823) [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c) Thanks [@atom63](https://github.com/atom63)! - Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.

## 0.2.0-beta.18

### Minor Changes

- [#820](https://github.com/atom63/atom63-design-system/pull/820) [`72908ed`](https://github.com/atom63/atom63-design-system/commit/72908ed72a9501b6f7790ef2e5925d143a7b96a9) Thanks [@atom63](https://github.com/atom63)! - Add the new-version pattern three Atom63 sites each carried a copy of: `@atom63/inform/vite` (`buildManifest()`, a Vite plugin that stamps each build with the commit as its id and writes `/build-manifest.json`), `@atom63/inform/updates` (`watchForUpdates`, which checks after load, on an interval only while the tab is visible and when it is shown again, and never counts a failed fetch as an update; `installStaleChunkReload`, which reloads once on `vite:preloadError` with a cooldown) and `useAppUpdate` in `@atom63/inform/react`, one persistent Refresh toast that never reloads on its own. The pattern page has a Deploy updates section.

## 0.2.0-beta.17

### Patch Changes

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#563](https://github.com/atom63/atom63-design-system/pull/563) [`4ae2452`](https://github.com/atom63/atom63-design-system/commit/4ae2452def821fb3d0b10bb8cef390860f62921d) Thanks [@atom63](https://github.com/atom63)! - Widen the `@atom63/ui-react` peer range to `^0.2.0-beta.29` instead of the release each package was built against, so moving ui-react's dist-tags back to an earlier beta no longer leaves an unmeetable peer.

## 0.2.0-beta.16

### Patch Changes

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
- Updated dependencies [[`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855), [`9526de0`](https://github.com/atom63/atom63-design-system/commit/9526de044e32d214d41e24d197928ee0e8c88b12), [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4), [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc)]:
  - @atom63/ui-react@0.2.0-beta.27

## 0.2.0-beta.15

### Minor Changes

- [#404](https://github.com/atom63/atom63-design-system/pull/404) [`d3e527c`](https://github.com/atom63/atom63-design-system/commit/d3e527c1b230a776637041087d6089f9e9d60c15) Thanks [@atom63](https://github.com/atom63)! - Take `@atom63/ui-react` as a peer dependency instead of an exact-pinned dependency. The published range is `^` the `@atom63/ui-react` version each package was built against, so an app installs one copy of `@atom63/ui-react` and these packages render with it, rather than each pulling its own pinned copy. Apps must now install `@atom63/ui-react` themselves, along with its required peer `react-hook-form`; the install docs say so.

### Patch Changes

- Updated dependencies [[`29e8260`](https://github.com/atom63/atom63-design-system/commit/29e8260c37326d457232b1d14d81255474add031), [`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c), [`df1bcf2`](https://github.com/atom63/atom63-design-system/commit/df1bcf2eedde4d3cd96f2040c44d70c5123baacf), [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb), [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5), [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16)]:
  - @atom63/ui-react@0.2.0-beta.24

## 0.2.0-beta.14

### Patch Changes

- Updated dependencies [[`4369b49`](https://github.com/atom63/atom63-design-system/commit/4369b494a2838cf68c1976f3a22b203685bb0e55), [`1206029`](https://github.com/atom63/atom63-design-system/commit/12060292b40e0704a603ab8f54484392567953dd), [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335), [`8ac4924`](https://github.com/atom63/atom63-design-system/commit/8ac4924d1271e9243d2061598449eb6a663b7e67), [`14f2481`](https://github.com/atom63/atom63-design-system/commit/14f248101418ff39e72731be3f4f82cfebbdd761), [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988)]:
  - @atom63/ui-react@0.2.0-beta.23

## 0.2.0-beta.13

### Patch Changes

- Updated dependencies [[`9b01a87`](https://github.com/atom63/atom63-design-system/commit/9b01a875f706becf9fcd163f689e1e9484e345c9)]:
  - @atom63/ui-react@0.2.0-beta.22

## 0.2.0-beta.12

### Patch Changes

- Updated dependencies [[`f00d3b0`](https://github.com/atom63/atom63-design-system/commit/f00d3b0efeacade5986cf1b97dbf12b12441ab32)]:
  - @atom63/ui-react@0.2.0-beta.21

## 0.2.0-beta.11

### Patch Changes

- Updated dependencies [[`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0)]:
  - @atom63/ui-react@0.2.0-beta.20

## 0.2.0-beta.10

### Patch Changes

- Updated dependencies [[`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18)]:
  - @atom63/ui-react@0.2.0-beta.19

## 0.2.0-beta.9

### Patch Changes

- Updated dependencies [[`06093d4`](https://github.com/atom63/atom63-design-system/commit/06093d44b3e1525c699e8806e8761fcd70daa408), [`d9114fe`](https://github.com/atom63/atom63-design-system/commit/d9114fed7fdbdc72762b74d1db8c8981f00fc46f), [`091a94c`](https://github.com/atom63/atom63-design-system/commit/091a94c24f70993fb7fc54f1b34b974c08ba1915), [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a), [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023), [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f), [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2), [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81), [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038), [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299), [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463), [`251c53e`](https://github.com/atom63/atom63-design-system/commit/251c53ec14d8161f7858457440c9d852ad50aa5f)]:
  - @atom63/ui-react@0.2.0-beta.18

## 0.2.0-beta.8

### Patch Changes

- [#344](https://github.com/atom63/atom63-design-system/pull/344) [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92) Thanks [@atom63](https://github.com/atom63)! - Danger text, edges and accents no longer read the danger button fill. The inform danger border uses `--a63-border-danger` and its danger text `--a63-text-danger`; the widget error badge draws its border in `--a63-border-danger` and its tint from `--a63-status-danger`; the ComparisonPair "before" dot uses `--a63-status-danger`.
- Updated dependencies [[`a4ff444`](https://github.com/atom63/atom63-design-system/commit/a4ff444ae401d612979f81e145e274d11882097e), [`84c3d08`](https://github.com/atom63/atom63-design-system/commit/84c3d085c8d2449e14d88628d4beaab21e087dc2), [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92)]:
  - @atom63/ui-react@0.2.0-beta.17

## 0.2.0-beta.7

### Patch Changes

- Updated dependencies [[`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`986777c`](https://github.com/atom63/atom63-design-system/commit/986777cf20470248992e09e56ad89a3aa40fc149), [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa)]:
  - @atom63/ui-react@0.2.0-beta.16

## 0.2.0-beta.6

### Patch Changes

- Updated dependencies [[`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987), [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994), [`593d783`](https://github.com/atom63/atom63-design-system/commit/593d783b1d730f1eabb94039036767fbd8e54996), [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd), [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d)]:
  - @atom63/ui-react@0.2.0-beta.15

## 0.2.0-beta.5

### Patch Changes

- Updated dependencies [[`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32), [`336a05c`](https://github.com/atom63/atom63-design-system/commit/336a05c908f7ba943cc9cff76a62c9c9c48a1e2c), [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e)]:
  - @atom63/ui-react@0.2.0-beta.14

## 0.2.0-beta.4

### Patch Changes

- [#293](https://github.com/atom63/atom63-design-system/pull/293) [`66a0aca`](https://github.com/atom63/atom63-design-system/commit/66a0aca3394b62efe3530e34919fd31327fdf8b8) Thanks [@atom63](https://github.com/atom63)! - `InformSpotlight` now honours `dismissable` (default `true`) and `dismissLabel`: it shows a dismiss button in the bubble and closes on a press on the scrim as well as on Escape, so touch users have a way out. With `dismissable={false}` none of those close it. `InformDialog` with `dismissable={false}` now ignores Escape and outside presses instead of reporting a dismissal, and `InformOutlet` passes a message's `dismiss: 'none'` policy to the spotlight, so standing messages stay until an action resolves them.
- Updated dependencies [[`5304568`](https://github.com/atom63/atom63-design-system/commit/5304568ca070b05305f865b2b8d411c8667c48b9), [`9d419a3`](https://github.com/atom63/atom63-design-system/commit/9d419a3c93fb3bd92cbecff32176b0c637ce402c), [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582), [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071), [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3), [`09a3299`](https://github.com/atom63/atom63-design-system/commit/09a3299b1e7c1ce2498e3c1ed10a6f6f4ee4e7c8), [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1), [`2cea63d`](https://github.com/atom63/atom63-design-system/commit/2cea63dc522d9597dfccea2f61410c6f36ece136), [`77fd109`](https://github.com/atom63/atom63-design-system/commit/77fd109bb3277687a709be96abb7a0b280525ea9), [`a4188c4`](https://github.com/atom63/atom63-design-system/commit/a4188c47cab00e73439be61c39be0c2424644176), [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65), [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754), [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba), [`34d8578`](https://github.com/atom63/atom63-design-system/commit/34d85787157a079355820596ddb437dea0962d97)]:
  - @atom63/ui-react@0.2.0-beta.13

## 0.2.0-beta.3

### Patch Changes

- Updated dependencies [[`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`88bf796`](https://github.com/atom63/atom63-design-system/commit/88bf79612ed208ee8b1161334c17c2a1c0b95cb2), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65), [`105231e`](https://github.com/atom63/atom63-design-system/commit/105231e3d30eb89e3e220b548b11480282855d26), [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`60f82a5`](https://github.com/atom63/atom63-design-system/commit/60f82a530e79e693dc6343cfcca105766cfc206d), [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493), [`82e55eb`](https://github.com/atom63/atom63-design-system/commit/82e55eb7951009488ae297d613e9ca0ece904bbc), [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9), [`292bd89`](https://github.com/atom63/atom63-design-system/commit/292bd899e32b8c62b9811567f4dc3047d41befe7), [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5), [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89), [`0819d54`](https://github.com/atom63/atom63-design-system/commit/0819d54264e2219b6cb049e854e2e5e9c5c7f791), [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e), [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5), [`b070cf4`](https://github.com/atom63/atom63-design-system/commit/b070cf4a007c8529bf6d13454e8716740c20dc5c), [`39c39c2`](https://github.com/atom63/atom63-design-system/commit/39c39c2280cf3fdfae86572b09f8d64a1923e791), [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a), [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3), [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b), [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3), [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4), [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d), [`54ac87f`](https://github.com/atom63/atom63-design-system/commit/54ac87f0cf53ac8fcac439f8590cf3155fd49f86), [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9), [`29e5fe7`](https://github.com/atom63/atom63-design-system/commit/29e5fe7843afa99897735df73586f14c3b4389c2), [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7), [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28), [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b), [`b018329`](https://github.com/atom63/atom63-design-system/commit/b0183290e065750a4d319dc30d5d975dd50d8f68), [`76f2a23`](https://github.com/atom63/atom63-design-system/commit/76f2a23688dca40b03d3778e21ab6358d52c46e9), [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236), [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160), [`42cc6b8`](https://github.com/atom63/atom63-design-system/commit/42cc6b81bc6fc1f6b4aed43c459554d5ddbb0c89), [`c0c30ea`](https://github.com/atom63/atom63-design-system/commit/c0c30eafb87fa8e94c1470973af888a76e7c9923), [`9e6182b`](https://github.com/atom63/atom63-design-system/commit/9e6182b6a00413aee4c57f46b54169b4d7bda951), [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2), [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb), [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308), [`f7b6dcb`](https://github.com/atom63/atom63-design-system/commit/f7b6dcb0f3bd52a1880a40fad31070fa094ae494), [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f)]:
  - @atom63/ui-react@0.2.0-beta.12

## 0.2.0-beta.2

### Patch Changes

- Updated dependencies [[`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6), [`52c5bb5`](https://github.com/atom63/atom63-design-system/commit/52c5bb52e9df8cec06492bf4fcabfa8b0f7e0ff8), [`5eae380`](https://github.com/atom63/atom63-design-system/commit/5eae38029e462db7ae671a4b5227d20d3cae8eb4), [`aec1a7d`](https://github.com/atom63/atom63-design-system/commit/aec1a7d8f1c30ede29b16bbc57d89f9d342c3f19), [`c152bb1`](https://github.com/atom63/atom63-design-system/commit/c152bb1f2a0f3e53340d8bd0a6f9ab7ff3cab61d), [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51)]:
  - @atom63/ui-react@0.2.0-beta.11

## 0.2.0-beta.1

### Patch Changes

- [#71](https://github.com/atom63/atom63-design-system/pull/71) [`40c8897`](https://github.com/atom63/atom63-design-system/commit/40c8897fd7e6f9805d37d6d7e108ccd039671c83) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/inform` to the design system: the message registry, the arbiter, the React runtime (`InformProvider`, `InformOutlet`, `useInform`) and the banner, dialog, corner flyout and spotlight surfaces, moved from atom63-vite. The surfaces no longer need the consumer's Tailwind: import `@atom63/inform/styles.css` after the `@atom63/ui-react` recipes. `SLOT_SIZE_CLASS`, `SEVERITY_BORDER_CLASS` and `SEVERITY_TEXT_CLASS` now hold the stylesheet's `.a63-Inform-*` class names instead of Tailwind utilities. Severity titles mix the status color toward the text color so they meet WCAG AA contrast, and the spotlight dialog is named by its title (or its body when it has none).
- Updated dependencies [[`dfe96a4`](https://github.com/atom63/atom63-design-system/commit/dfe96a4d508abb209bc4a11782252d867fac6ad7), [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba), [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3), [`db5fadc`](https://github.com/atom63/atom63-design-system/commit/db5fadc3d5326f22a063fb2ea2dbaf78acc9e25c), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`457b90e`](https://github.com/atom63/atom63-design-system/commit/457b90e066b29fac5181cb709fc349f324e9262d), [`cc43c53`](https://github.com/atom63/atom63-design-system/commit/cc43c539453f0d8d60209d0e99c5bcc3b1edcf1a), [`8f58388`](https://github.com/atom63/atom63-design-system/commit/8f583887296639967fe0f7c183d96e496f4e6ac0), [`7fc3f86`](https://github.com/atom63/atom63-design-system/commit/7fc3f86e4e4fe820972b417fe23f14e51f5be9c9), [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3), [`aa077f9`](https://github.com/atom63/atom63-design-system/commit/aa077f9b547d15ca61f21c65367b49f03ab414d1), [`f297a4f`](https://github.com/atom63/atom63-design-system/commit/f297a4ff8f933b52c5dac74f86f17950486fe563), [`541e675`](https://github.com/atom63/atom63-design-system/commit/541e67582f86b9d9987b2ac41923dc9e5706ec95), [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217), [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b), [`c3bdaf8`](https://github.com/atom63/atom63-design-system/commit/c3bdaf8648b67d7ce63bac343a5b9e42fafb5bae)]:
  - @atom63/ui-react@0.2.0-beta.10
