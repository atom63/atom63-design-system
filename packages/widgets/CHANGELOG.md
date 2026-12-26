# @atom63/widgets

## 0.1.0-beta.26

### Minor Changes

- [#1042](https://github.com/atom63/atom63-design-system/pull/1042) [`6c3aede`](https://github.com/atom63/atom63-design-system/commit/6c3aede1a6fc9890664fd3fa6879e91b81f62be9) Thanks [@atom63](https://github.com/atom63)! - Remove the deprecated names of the widget, MDX and inform packages:
  
  - widgets: the style helpers give way to the class helpers and the widget-unit utilities. `widgetTypeStyle` is `widgetTypeClass`, `widgetInsetStyle` is `widgetInsetClass`, `widgetClampRelief` is `widgetClampReliefClass`, `widgetChromeIconStyle` is `widgetChromeIconClass`, and `wuStyle.gap(6)` is `gap-wu-6` from `@atom63/widgets/tailwind.css`. `wuMerge`, `WIDGET_BODY_INSET_CLASS`, `widgetTypeRole` and the types `WidgetTypeRole`, `WidgetTypeRampRoleInput`, `WidgetTypeStyleOptions` and `WidgetTextToneInput` are gone. The ramp role `displayCompact` is `display-compact`, and WidgetText `tone="default"` is `"neutral"`.
  - mdx: `PhotoSwipeGallery`, `PhotoSwipeImage` and `usePhotoSwipe` give way to `FigureLightboxHost`, mounted once, and `FigureLightboxTrigger`. The type `PhotoSwipeImageData` stays.
  - inform: the severity `danger` is `error`; `informSeverity` and `InformSeverityInput` are gone.

## 0.1.0-beta.25

### Patch Changes

- [#972](https://github.com/atom63/atom63-design-system/pull/972) [`1676815`](https://github.com/atom63/atom63-design-system/commit/1676815b5c3cc2d989c59841dfca806ccce036f0) Thanks [@atom63](https://github.com/atom63)! - Text keeps its weight in every app font. Section titles, option labels, values, dialog titles, table
  headers, prose headings and the widget type ramp wrote their weight as a number, so with the pixel
  font (Retro) they stayed at 500 or 600, too thin to read beside text at 800. They now read
  `--font-weight-*`. Nothing changes in the sans, serif and mono fonts. `widgetTypeStyle` returns the
  weight as a `var()`, and each `WIDGET_TYPE_RAMP` role names its token in `weightVar`.

## 0.1.0-beta.24

### Minor Changes

- [#909](https://github.com/atom63/atom63-design-system/pull/909) [`5611d2c`](https://github.com/atom63/atom63-design-system/commit/5611d2cd067e2824f06a88f7ebec320b7036a0c2) Thanks [@atom63](https://github.com/atom63)! - Draw every widget component from a recipe in `@atom63/design`: WidgetText, WidgetSurface, WidgetCard, WidgetAvatar, WidgetStateFeedback, the hosted shell, WidgetImage, the type and inset ramp, and WidgetGrid each have a component spec, a recipe and golden cells.
  
  - The components no longer write design values inline: type, insets and the chrome icon come from the ramp classes (`widgetTypeClass`, `widgetInsetClass`, the new `widgetChromeIconClass`), and the TypeScript ramps (`WIDGET_TYPE_RAMP`, `WIDGET_BODY_INSET`, `WIDGET_BODY_GAP`) are generated from the same recipe. Two designed values that the inline styles used to hide now draw: the compact state's title and description leading (1.25 and 1.375) and the error fallback's space-3 gap.
  - WidgetGrid draws its grid from `widget-grid.css`; its `columns` and `gap` props only override `--widget-cols` and `--widget-gap`.
  - `WidgetTextTone` is `neutral | muted`; `default` is a deprecated alias of `neutral`. The `displayCompact` ramp role is now `display-compact`; `displayCompact` is a deprecated alias (`widgetTypeRole`).
  - Recipes gain `axisEnvironments` (an axis value that sets a design-system environment on the root, such as WidgetStateFeedback's compact density, computes its cells in it) and `portalParts`.

### Patch Changes

- [#926](https://github.com/atom63/atom63-design-system/pull/926) [`54be184`](https://github.com/atom63/atom63-design-system/commit/54be1847acbc5af0069e3a549f0e4a7a8be4bfdf) Thanks [@atom63](https://github.com/atom63)! - WidgetAvatar's status dot and WidgetStateFeedback's badge read their small shadow from the design source's `--effect-shadow-sm` instead of the Tailwind alias `--shadow-sm`. They render the same, and the golden cells now carry the shadow, so a native renderer can draw it instead of meeting an unset token.

- [#911](https://github.com/atom63/atom63-design-system/pull/911) [`25c6570`](https://github.com/atom63/atom63-design-system/commit/25c65708b5164fe0eb489db567a46870a5ff73ee) Thanks [@atom63](https://github.com/atom63)! - `@atom63/widgets/tailwind.css` is generated from `packages/design/components/widget-type/utilities.json`: the widget-unit utilities and their unit are written once in the design source. The utilities are unchanged.

## 0.1.0-beta.23

### Patch Changes

- [#886](https://github.com/atom63/atom63-design-system/pull/886) [`77fe4ef`](https://github.com/atom63/atom63-design-system/commit/77fe4ef4968a2ef83179a247324940a7e6910f64) Thanks [@atom63](https://github.com/atom63)! - Draw backdrop blurs from tokens. Two new public, read-only tokens: `--a63-scrim-backdrop` (the blur behind a modal scrim, `blur(var(--blur-xs))`) and `--a63-glass-backdrop` (the frost behind a translucent control over content or a picture, `blur(var(--blur-md)) saturate(1.25)`). Dialog, AlertDialog, Drawer, Sheet and Command scrims read the first, so Sheet and Command now blur 4px like the rest instead of 2px; the glass Button and the ScrollableList chips read the second, so the chip's frost is 12px at 1.25 saturation like the glass Button instead of 14px at 1.6. WidgetAvatar's shuffle drops its 1px backdrop blur, and its icon takes `--a63-on-media-shadow`.

- [#889](https://github.com/atom63/atom63-design-system/pull/889) [`55f5bd3`](https://github.com/atom63/atom63-design-system/commit/55f5bd38f7133fd385d0ee7f8d836729020b33fe) Thanks [@atom63](https://github.com/atom63)! - Muted ink in a hosted widget now blends with the card face. The crossfade slot of `WidgetHostedShell` no longer sets `isolation: isolate`, and its layers (content and title) hold `will-change` only while they animate. Either one made an isolated group with a transparent backdrop, so `text-weather-muted` and `text-on-media-muted` drew as plain 60% white instead of adding light to the face.

## 0.1.0-beta.22

### Patch Changes

- [#856](https://github.com/atom63/atom63-design-system/pull/856) [`5bb6438`](https://github.com/atom63/atom63-design-system/commit/5bb6438102a0fef5f6f3f84fa2035cda93b71f66) Thanks [@atom63](https://github.com/atom63)! - The springs and tweens components run in JavaScript (the media lightbox, Image, CopyButton, ConnectedPanel, Carousel, CreditsBlock, ImageCompare, PageTableOfContents and the hosted widget shell) are now design data in `@atom63/design`'s `motion/component-motion.json`, printed into each package as one generated module per component. Values that a motion token already held (the scrim and standard curves, the fast and normal durations) read the token. Every value is unchanged.

## 0.1.0-beta.21

### Patch Changes

- [#823](https://github.com/atom63/atom63-design-system/pull/823) [`3243947`](https://github.com/atom63/atom63-design-system/commit/32439474a3682458b74966f94ec4e9e1aea0db8c) Thanks [@atom63](https://github.com/atom63)! - Add the purpose-named mix scale: 25 `--a63-mix-*` weights (tone wash, fill, edge and strong; state hover, active and fade; ink lean, wash, faint and soft; edge faint and soft; focus soft and edge; veil faint, default and strong; fill quiet; shadow and shadow faint; media plate, edge and shadow). Every `color-mix()` in the system's own stylesheets and recipes now reads one of them instead of a literal weight (197 literals in 47 values before), and a recipe with a literal mix weight fails validation. Tone wash and ink wash are stronger in dark mode, where the same weight reads half as strong. Visible change is small (at most 21/255 in one channel): dark alerts, callouts and feedback states wash a little stronger, and prose admonitions draw their edge at the same weight as Alert.

- [#831](https://github.com/atom63/atom63-design-system/pull/831) [`448f219`](https://github.com/atom63/atom63-design-system/commit/448f219130fc3f766d3638553c480d4052fec533) Thanks [@atom63](https://github.com/atom63)! - `WidgetViewport` measures every viewport on the page through one shared `ResizeObserver` and reads all of them before writing any scale. It no longer measures synchronously in a layout effect, so a page of widgets pays one layout on its first frame instead of one per widget.

## 0.1.0-beta.20

### Patch Changes

- [#618](https://github.com/atom63/atom63-design-system/pull/618) [`6406a2a`](https://github.com/atom63/atom63-design-system/commit/6406a2ab3368bd9f232bfa354aa0c2eae59383b6) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update runtime dependencies: `lucide-react` 1.87, `react-resizable-panels` 4.27 and `tailwind-merge` 3.7.3.

## 0.1.0-beta.19

### Patch Changes

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

- [#563](https://github.com/atom63/atom63-design-system/pull/563) [`4ae2452`](https://github.com/atom63/atom63-design-system/commit/4ae2452def821fb3d0b10bb8cef390860f62921d) Thanks [@atom63](https://github.com/atom63)! - Widen the `@atom63/ui-react` peer range to `^0.2.0-beta.29` instead of the release each package was built against, so moving ui-react's dist-tags back to an earlier beta no longer leaves an unmeetable peer.

## 0.1.0-beta.18

### Minor Changes

- [#558](https://github.com/atom63/atom63-design-system/pull/558) [`836823d`](https://github.com/atom63/atom63-design-system/commit/836823dcd57b2e9c9023bca022ff4fe32f66d76b) Thanks [@atom63](https://github.com/atom63)! - Widget units no longer need a `style` prop, so widget content passes `atom63/no-inline-style` ([#543](https://github.com/ATOM63/atom63-design-system/issues/543)).
  
  - `widgetTypeClass(role, size)`, `widgetInsetClass(size, mode, options)` and `widgetClampReliefClass(content)` return classes from `@atom63/widgets/styles.css` that compute exactly what `widgetTypeStyle`, `widgetInsetStyle` and `widgetClampRelief` did. The classes sit in the `components` layer, so a utility in the same `className` (`font-medium`, `leading-none`, `pb-0`, `gap-2`) now overrides one property, where the inline style used to win.
  - The new `@atom63/widgets/tailwind.css` adds Tailwind v4 utilities that take a design-px count: `p-wu-16`, `px-wu-*`, `py-wu-*`, `pt-wu-*`, `pb-wu-*`, `ps-wu-*`, `pe-wu-*`, `gap-wu-6`, `gap-x-wu-*`, `gap-y-wu-*`, the matching `m*-wu-*` margins, `size-wu-*`, `w-wu-*`, `h-wu-*`, `rounded-wu-*`, and `text-wu-20` with `text-wu-14/12` for a size floored at 12 CSS px. Import it after `tailwindcss`.
  - `widgetTypeStyle`, `widgetInsetStyle`, `widgetClampRelief`, `wuStyle` and `wuMerge` are deprecated and keep working. The Widgets docs page maps each one to its replacement: `wuStyle.gap(6)` is `gap-wu-6`, `wuStyle.mr(3)` is `me-wu-3`, `widgetTypeStyle(role, size, { weight: 500 })` is `cn(widgetTypeClass(role, size), 'font-medium')`.

### Patch Changes

- Updated dependencies [[`cc199b0`](https://github.com/atom63/atom63-design-system/commit/cc199b0512891cfdc9a8db3259331e8ec2feacac), [`7efa219`](https://github.com/atom63/atom63-design-system/commit/7efa21999aa283674c9383cbab0aea05131ccb3c), [`f681bdf`](https://github.com/atom63/atom63-design-system/commit/f681bdfef6e8cbf9bf9331894a92e89df6fe6e16)]:
  - @atom63/ui-react@0.2.0-beta.32

## 0.1.0-beta.17

### Patch Changes

- [#508](https://github.com/atom63/atom63-design-system/pull/508) [`382bf3a`](https://github.com/atom63/atom63-design-system/commit/382bf3aa260f9b76e14afddab2b6e594a4d3ff74) Thanks [@atom63](https://github.com/atom63)! - `WidgetHostContentTransition` no longer forces a layout of the page when it mounts or swaps content. It keeps the outgoing layer's width with a `ResizeObserver` instead of reading `offsetWidth` in a layout effect, which made every widget that mounted mid-scroll pay for a full-page layout inside its commit. The exit animation is unchanged; without `ResizeObserver` it measures as before.

- [#488](https://github.com/atom63/atom63-design-system/pull/488) [`da377db`](https://github.com/atom63/atom63-design-system/commit/da377db86e785cf960842e6585401c9eaabedb53) Thanks [@atom63](https://github.com/atom63)! - Add `WidgetText` to `@atom63/widgets/primitives`: text on the widget type ramp (`variant="display"`, `"label"`, …) that sizes itself in widget units from the enclosing card, takes `tone="muted"` for the secondary text color, and renders another element through `render` (a router link). Use it instead of spreading `widgetTypeStyle()` into a `style` prop. The portfolio starter's widget board now uses it, with no inline styles left.

- [#490](https://github.com/atom63/atom63-design-system/pull/490) [`78e9279`](https://github.com/atom63/atom63-design-system/commit/78e92790ab3196e441793a3b16d1e91eff5655c4) Thanks [@atom63](https://github.com/atom63)! - Centre the `WidgetCardTitle` icon on the label's capitals. The label's line box is trimmed to its cap height with `text-box`, so uppercase chrome labels no longer sit about 1.75px above the icon's centre; browsers without `text-box` keep the previous layout.
- Updated dependencies [[`ae65cc8`](https://github.com/atom63/atom63-design-system/commit/ae65cc82daa7da85a71cff915dcacc947d0b92ea), [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a), [`c67d8f7`](https://github.com/atom63/atom63-design-system/commit/c67d8f7690ebfb2360f073a002a7062bf25fb178), [`66f461a`](https://github.com/atom63/atom63-design-system/commit/66f461a580dc18227a625ad4c1c9986970b6315d), [`f990653`](https://github.com/atom63/atom63-design-system/commit/f99065319fd3734a60e8f66203811a8da9afd903), [`82f22f9`](https://github.com/atom63/atom63-design-system/commit/82f22f9df5f48cfc73d03e9e6736eb085807c970), [`6ae5d3c`](https://github.com/atom63/atom63-design-system/commit/6ae5d3cff5a39f328c428c538383d147f9712c7a), [`b62d29d`](https://github.com/atom63/atom63-design-system/commit/b62d29da724330fdea95f35c8852ef3368ae9d27), [`e33421e`](https://github.com/atom63/atom63-design-system/commit/e33421e458c34df2bde6893c4be09edaf6044d1d), [`27991d4`](https://github.com/atom63/atom63-design-system/commit/27991d4c26d18aa7b0836b2a4671bff2ddf75baf), [`3ab609d`](https://github.com/atom63/atom63-design-system/commit/3ab609de825c20e6b15444877f1be6e94ac2592b), [`ef726b8`](https://github.com/atom63/atom63-design-system/commit/ef726b8c97ccd8d38e5a0d16cd861551b0daaab7), [`5e390dc`](https://github.com/atom63/atom63-design-system/commit/5e390dc4d9aa8136bacf9faeca92db42290284d9), [`7234127`](https://github.com/atom63/atom63-design-system/commit/72341273ed3b3b9d0e7f85f4ccad7333f2ccea53)]:
  - @atom63/ui-react@0.2.0-beta.29

## 0.1.0-beta.16

### Patch Changes

- [#468](https://github.com/atom63/atom63-design-system/pull/468) [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4) Thanks [@atom63](https://github.com/atom63)! - - The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
  - `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
  - The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
- Updated dependencies [[`0266b00`](https://github.com/atom63/atom63-design-system/commit/0266b00f8ed33a664bd3878e75dbc1636ca91855), [`9526de0`](https://github.com/atom63/atom63-design-system/commit/9526de044e32d214d41e24d197928ee0e8c88b12), [`0d8ca47`](https://github.com/atom63/atom63-design-system/commit/0d8ca472d7f21352e30f9f939907d5467bde90b4), [`433b358`](https://github.com/atom63/atom63-design-system/commit/433b35828713977224cc244aa8a0201338b663bc)]:
  - @atom63/ui-react@0.2.0-beta.27

## 0.1.0-beta.15

### Minor Changes

- [#404](https://github.com/atom63/atom63-design-system/pull/404) [`d3e527c`](https://github.com/atom63/atom63-design-system/commit/d3e527c1b230a776637041087d6089f9e9d60c15) Thanks [@atom63](https://github.com/atom63)! - Take `@atom63/ui-react` as a peer dependency instead of an exact-pinned dependency. The published range is `^` the `@atom63/ui-react` version each package was built against, so an app installs one copy of `@atom63/ui-react` and these packages render with it, rather than each pulling its own pinned copy. Apps must now install `@atom63/ui-react` themselves, along with its required peer `react-hook-form`; the install docs say so.

### Patch Changes

- Updated dependencies [[`29e8260`](https://github.com/atom63/atom63-design-system/commit/29e8260c37326d457232b1d14d81255474add031), [`a738222`](https://github.com/atom63/atom63-design-system/commit/a73822250b04c60a55c73dcf019b3566fed6785c), [`df1bcf2`](https://github.com/atom63/atom63-design-system/commit/df1bcf2eedde4d3cd96f2040c44d70c5123baacf), [`fa6e1a9`](https://github.com/atom63/atom63-design-system/commit/fa6e1a945de87ee9e23a00c3869408eeb88752cb), [`0b04982`](https://github.com/atom63/atom63-design-system/commit/0b049827b4b39ee8eb818944b7854df2c4d0e5f5), [`2f129d3`](https://github.com/atom63/atom63-design-system/commit/2f129d384e97da61be19de154863941dd6ca1f16)]:
  - @atom63/ui-react@0.2.0-beta.24

## 0.1.0-beta.14

### Patch Changes

- [#379](https://github.com/atom63/atom63-design-system/pull/379) [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a) Thanks [@atom63](https://github.com/atom63)! - Raise the minimum `lucide-react` to `^1.78.0` (ui-react, mdx, widgets), `react-resizable-panels` to `^4.24.1` and `tailwind-merge` to `^3.7.1` (ui-react).
- Updated dependencies [[`4369b49`](https://github.com/atom63/atom63-design-system/commit/4369b494a2838cf68c1976f3a22b203685bb0e55), [`1206029`](https://github.com/atom63/atom63-design-system/commit/12060292b40e0704a603ab8f54484392567953dd), [`af1aeeb`](https://github.com/atom63/atom63-design-system/commit/af1aeeb08a3f8979a9a73b027a720e5600aac30a), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`ca7e14b`](https://github.com/atom63/atom63-design-system/commit/ca7e14b1d3c845511c04c3a3ee3c8fe2c8f89504), [`5b987d8`](https://github.com/atom63/atom63-design-system/commit/5b987d850a0f46a70f6855a5536289b054f71335), [`8ac4924`](https://github.com/atom63/atom63-design-system/commit/8ac4924d1271e9243d2061598449eb6a663b7e67), [`14f2481`](https://github.com/atom63/atom63-design-system/commit/14f248101418ff39e72731be3f4f82cfebbdd761), [`759862d`](https://github.com/atom63/atom63-design-system/commit/759862d8328a66181d9f175685729b2e97831988)]:
  - @atom63/ui-react@0.2.0-beta.23

## 0.1.0-beta.13

### Patch Changes

- Updated dependencies [[`9b01a87`](https://github.com/atom63/atom63-design-system/commit/9b01a875f706becf9fcd163f689e1e9484e345c9)]:
  - @atom63/ui-react@0.2.0-beta.22

## 0.1.0-beta.12

### Patch Changes

- Updated dependencies [[`f00d3b0`](https://github.com/atom63/atom63-design-system/commit/f00d3b0efeacade5986cf1b97dbf12b12441ab32)]:
  - @atom63/ui-react@0.2.0-beta.21

## 0.1.0-beta.11

### Patch Changes

- Updated dependencies [[`317cd31`](https://github.com/atom63/atom63-design-system/commit/317cd314aeb634191b8f972ab7b24720688d67f0)]:
  - @atom63/ui-react@0.2.0-beta.20

## 0.1.0-beta.10

### Patch Changes

- Updated dependencies [[`51c78c9`](https://github.com/atom63/atom63-design-system/commit/51c78c929aa9ad9f6fef4b15206b906508d43a18)]:
  - @atom63/ui-react@0.2.0-beta.19

## 0.1.0-beta.9

### Patch Changes

- [#327](https://github.com/atom63/atom63-design-system/pull/327) [`6a70335`](https://github.com/atom63/atom63-design-system/commit/6a70335ecbea924373a5d595c5c4bed2cc121e8f) Thanks [@atom63](https://github.com/atom63)! - Give every `WIDGET_TYPE_RAMP` role its own unitless `leading`, so widget type no longer inherits the page's line height. `@atom63/styles` sets `body` to the body role with a fixed 23px line ([#241](https://github.com/ATOM63/atom63-design-system/issues/241)), and roles without a leading picked that up: a 12.5px `body` row sat on a 23px line instead of the 1.5x it was designed on. `label`, `body`, `name`, `title` and `stat` now use 1.5, and `display` and `displayCompact` use 1, the value every shipped call site already passed. `chrome` (1) and `headline` (1.18) are unchanged, and a `leading` option still overrides the role.
- Updated dependencies [[`06093d4`](https://github.com/atom63/atom63-design-system/commit/06093d44b3e1525c699e8806e8761fcd70daa408), [`d9114fe`](https://github.com/atom63/atom63-design-system/commit/d9114fed7fdbdc72762b74d1db8c8981f00fc46f), [`091a94c`](https://github.com/atom63/atom63-design-system/commit/091a94c24f70993fb7fc54f1b34b974c08ba1915), [`a4f01d4`](https://github.com/atom63/atom63-design-system/commit/a4f01d4bd008a72f702d4307c1545590df932c0a), [`d53bffe`](https://github.com/atom63/atom63-design-system/commit/d53bffe8acab6e68a6687230b7c9f362c9145023), [`fdbe267`](https://github.com/atom63/atom63-design-system/commit/fdbe2670698a40448943822a5adc27eb8ee16e2f), [`759fd86`](https://github.com/atom63/atom63-design-system/commit/759fd866fb7d87375716f192d80bb090cb873bf2), [`27dff37`](https://github.com/atom63/atom63-design-system/commit/27dff3757204017cf40ce68e3b1a314ca7baab81), [`9b9f44f`](https://github.com/atom63/atom63-design-system/commit/9b9f44f6861b0958e7c61c3871ddea0140cd8038), [`d00c3cf`](https://github.com/atom63/atom63-design-system/commit/d00c3cfaf7b33744c94e2cc7c64b32612ba98299), [`aea925d`](https://github.com/atom63/atom63-design-system/commit/aea925d372feb22601767fbbf2ba8218046cd463), [`251c53e`](https://github.com/atom63/atom63-design-system/commit/251c53ec14d8161f7858457440c9d852ad50aa5f)]:
  - @atom63/ui-react@0.2.0-beta.18

## 0.1.0-beta.8

### Patch Changes

- [#344](https://github.com/atom63/atom63-design-system/pull/344) [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92) Thanks [@atom63](https://github.com/atom63)! - Danger text, edges and accents no longer read the danger button fill. The inform danger border uses `--a63-border-danger` and its danger text `--a63-text-danger`; the widget error badge draws its border in `--a63-border-danger` and its tint from `--a63-status-danger`; the ComparisonPair "before" dot uses `--a63-status-danger`.
- Updated dependencies [[`a4ff444`](https://github.com/atom63/atom63-design-system/commit/a4ff444ae401d612979f81e145e274d11882097e), [`84c3d08`](https://github.com/atom63/atom63-design-system/commit/84c3d085c8d2449e14d88628d4beaab21e087dc2), [`98bb017`](https://github.com/atom63/atom63-design-system/commit/98bb01790dade54585dc348509940c70a478ff92)]:
  - @atom63/ui-react@0.2.0-beta.17

## 0.1.0-beta.7

### Patch Changes

- Updated dependencies [[`8576bae`](https://github.com/atom63/atom63-design-system/commit/8576bae9a0066d7a4db91addf639327bad4129de), [`986777c`](https://github.com/atom63/atom63-design-system/commit/986777cf20470248992e09e56ad89a3aa40fc149), [`567dbbf`](https://github.com/atom63/atom63-design-system/commit/567dbbf9a706f3bddfb839600eac069e30ec5baa)]:
  - @atom63/ui-react@0.2.0-beta.16

## 0.1.0-beta.6

### Patch Changes

- Updated dependencies [[`2720544`](https://github.com/atom63/atom63-design-system/commit/2720544eec4f8bf4701366ccff064f015815e987), [`dc9e86d`](https://github.com/atom63/atom63-design-system/commit/dc9e86d5a8ffd8aeec63c082589e8c02334a6994), [`593d783`](https://github.com/atom63/atom63-design-system/commit/593d783b1d730f1eabb94039036767fbd8e54996), [`d88a387`](https://github.com/atom63/atom63-design-system/commit/d88a3870ffc2e14613dd0a4c48dd89e3c7958abd), [`a63a96a`](https://github.com/atom63/atom63-design-system/commit/a63a96a1cd37311aeaa313dc1fa951d3ae008c9d)]:
  - @atom63/ui-react@0.2.0-beta.15

## 0.1.0-beta.5

### Patch Changes

- [#284](https://github.com/atom63/atom63-design-system/pull/284) [`13bf48d`](https://github.com/atom63/atom63-design-system/commit/13bf48d6ff84ab404244ee6867c10a2a87b80356) Thanks [@atom63](https://github.com/atom63)! - Make the WidgetAvatar face fill the token box even when a later same-layer `.a63-Avatar` default redeclares `--avatar-size`. The fill rule is now `.a63-WidgetAvatar .a63-WidgetAvatar-avatar`, sets `--avatar-size: 100%`, and sizes the face with `inline-size` and `block-size: 100%`.
  
  Reserve 4px of margin on `.a63-WidgetAvatar` for the page ring, busy ring, and outline so overflow:hidden widget hosts no longer clip the top edge.
- Updated dependencies [[`099d1eb`](https://github.com/atom63/atom63-design-system/commit/099d1eba7a4db553969c367618d2e6f402d57a32), [`336a05c`](https://github.com/atom63/atom63-design-system/commit/336a05c908f7ba943cc9cff76a62c9c9c48a1e2c), [`0d9b571`](https://github.com/atom63/atom63-design-system/commit/0d9b5713c2f6b794b3aff9e1dd997da410c26c3e)]:
  - @atom63/ui-react@0.2.0-beta.14

## 0.1.0-beta.4

### Patch Changes

- [#304](https://github.com/atom63/atom63-design-system/pull/304) [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3) Thanks [@atom63](https://github.com/atom63)! - Fix feedback, status and media accessibility gaps from the readiness review:
  
  - `Alert`'s info, success and warning action labels use their status `-subtle-foreground` text step, so they reach 4.5:1 on the tinted fill in every theme and mode. The live region follows the tone: error and warning render `role="alert"` (assertive); default, info and success render `role="status"` (polite). Pass `role` to override.
  - `EmptyErrorDetail`'s "Show details" toggle is a muted ghost Button, so its label rests in the secondary text colour (4.5:1) instead of a 60% mix of it.
  - `FeedbackState` keeps one live region mounted in every state: polite (`role="status"`) for loading and the result states, assertive (`role="alert"`) for an error. It is no longer `aria-busy` while loading, which silenced it. Its title is a heading, level 3 unless `level` sets another.
  - `LoadMoreTrigger`'s Retry action gets a hit area of `--a63-control-min-target` (44px on coarse pointers) around its text.
  - `@atom63/mdx` `VideoBlock` does not autoplay when the reader prefers reduced motion. An autoplaying video without `controls` gets a pause and play toggle (an overlay Button named by `pauseLabel` and `playLabel`), and a decorative video without controls is `aria-hidden` instead of labelled.
  - `@atom63/widgets` controls reach a 44 physical px hit area on coarse pointers: inside a widget, a Button's hit area grows to `--widget-interaction-target` while the control keeps its 24px proportion.

- [#279](https://github.com/atom63/atom63-design-system/pull/279) [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65) Thanks [@dependabot](https://github.com/apps/dependabot)! - Depend on motion ^14.14.0 instead of ^13.1.1. Motion 14 has no breaking changes to its public API.

- [#293](https://github.com/atom63/atom63-design-system/pull/293) [`66a0aca`](https://github.com/atom63/atom63-design-system/commit/66a0aca3394b62efe3530e34919fd31327fdf8b8) Thanks [@atom63](https://github.com/atom63)! - `WidgetStateFeedback` takes a `labels` prop (`Partial<WidgetErrorLabels>`) for the error state's retry, details and copy strings, with the English defaults exported as `DEFAULT_WIDGET_ERROR_LABELS`. `WidgetHostErrorFallback` takes `retryLabel` and now says "Try again", the same verb as the error state.
- Updated dependencies [[`5304568`](https://github.com/atom63/atom63-design-system/commit/5304568ca070b05305f865b2b8d411c8667c48b9), [`9d419a3`](https://github.com/atom63/atom63-design-system/commit/9d419a3c93fb3bd92cbecff32176b0c637ce402c), [`7ab4fc9`](https://github.com/atom63/atom63-design-system/commit/7ab4fc97d5ce63f3f3c7237e4db61a3dc6954582), [`adc4b50`](https://github.com/atom63/atom63-design-system/commit/adc4b5086f4f3da6c651fad03471f4f6875d8071), [`2c9247b`](https://github.com/atom63/atom63-design-system/commit/2c9247b6a597171efd84e0eecfd1fc61ab4b09e3), [`09a3299`](https://github.com/atom63/atom63-design-system/commit/09a3299b1e7c1ce2498e3c1ed10a6f6f4ee4e7c8), [`426b77e`](https://github.com/atom63/atom63-design-system/commit/426b77e7399bca33758193001e29c3cd498ae4f1), [`2cea63d`](https://github.com/atom63/atom63-design-system/commit/2cea63dc522d9597dfccea2f61410c6f36ece136), [`77fd109`](https://github.com/atom63/atom63-design-system/commit/77fd109bb3277687a709be96abb7a0b280525ea9), [`a4188c4`](https://github.com/atom63/atom63-design-system/commit/a4188c47cab00e73439be61c39be0c2424644176), [`b3410a1`](https://github.com/atom63/atom63-design-system/commit/b3410a1e54be91f79db37d01758b017dc1467a65), [`524fd93`](https://github.com/atom63/atom63-design-system/commit/524fd93260a5405a3becfe9e8ceb9e35d6bf6754), [`eef5f6f`](https://github.com/atom63/atom63-design-system/commit/eef5f6f4072ad0d64e366d9a325d8e2fde1742ba), [`34d8578`](https://github.com/atom63/atom63-design-system/commit/34d85787157a079355820596ddb437dea0962d97)]:
  - @atom63/ui-react@0.2.0-beta.13

## 0.1.0-beta.3

### Patch Changes

- [#219](https://github.com/atom63/atom63-design-system/pull/219) [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28) Thanks [@atom63](https://github.com/atom63)! - Adds `--radius-pill`, a fixed `9999px` radius that stays a circle or capsule at any size and on every radius axis value, with a `rounded-pill` Tailwind theme entry. The Tailwind `rounded-full` utility now draws `--radius-pill` too, so it is a true circle at any size; the `--radius-full` CSS variable is unchanged and stays the soft step. Components that promise a circle or pill now use `--radius-pill`: Button `shape="round"`, the dashed Button, the spinner and the indicator, Switch, Radio, Slider, the toggle-group pills, Badge and carousel dots, the input-group button, the carousel, scrollable-list and lightbox overlay buttons, the scroll-area thumb, the card overlay button and cursor label, the widget state badge, and the Avatar and WidgetAvatar fallback radius. A round Button larger than 56px is now a circle instead of a rounded square.
- Updated dependencies [[`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`88bf796`](https://github.com/atom63/atom63-design-system/commit/88bf79612ed208ee8b1161334c17c2a1c0b95cb2), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`08e15ab`](https://github.com/atom63/atom63-design-system/commit/08e15abdd2588bb13260b494611e3bc0d030d31d), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`1d1a536`](https://github.com/atom63/atom63-design-system/commit/1d1a536af297623afee814a0bcff1483f67e6f65), [`105231e`](https://github.com/atom63/atom63-design-system/commit/105231e3d30eb89e3e220b548b11480282855d26), [`03a3cc6`](https://github.com/atom63/atom63-design-system/commit/03a3cc6bc1e8eb0e4fb7fbb889b7aa989b737ecc), [`9bc6357`](https://github.com/atom63/atom63-design-system/commit/9bc6357002be5f7305d6688ab64862f321e7ff04), [`60f82a5`](https://github.com/atom63/atom63-design-system/commit/60f82a530e79e693dc6343cfcca105766cfc206d), [`c625d3a`](https://github.com/atom63/atom63-design-system/commit/c625d3ac03571a863f2c325a0fd9083261dd0493), [`82e55eb`](https://github.com/atom63/atom63-design-system/commit/82e55eb7951009488ae297d613e9ca0ece904bbc), [`e5d395b`](https://github.com/atom63/atom63-design-system/commit/e5d395b48c402ad8421912f273274635cb33bfd1), [`1881a52`](https://github.com/atom63/atom63-design-system/commit/1881a52447cacc0f135d7a6c53bf4bf88489b7d2), [`b0c2c05`](https://github.com/atom63/atom63-design-system/commit/b0c2c052a58a3ba5c939bfadebdf3284b546cae9), [`292bd89`](https://github.com/atom63/atom63-design-system/commit/292bd899e32b8c62b9811567f4dc3047d41befe7), [`f3dfc11`](https://github.com/atom63/atom63-design-system/commit/f3dfc117b18676eb56d70a8f8daf14a70f5d50a5), [`57a4a41`](https://github.com/atom63/atom63-design-system/commit/57a4a4191f29ffef0eaf823d17f84f9da0e97e89), [`0819d54`](https://github.com/atom63/atom63-design-system/commit/0819d54264e2219b6cb049e854e2e5e9c5c7f791), [`32e030a`](https://github.com/atom63/atom63-design-system/commit/32e030a63a913ae631a4083d55b881ecf246080e), [`7b1bb6e`](https://github.com/atom63/atom63-design-system/commit/7b1bb6e88af05c22c58415ac39392a500e7686c5), [`b070cf4`](https://github.com/atom63/atom63-design-system/commit/b070cf4a007c8529bf6d13454e8716740c20dc5c), [`39c39c2`](https://github.com/atom63/atom63-design-system/commit/39c39c2280cf3fdfae86572b09f8d64a1923e791), [`f207dc7`](https://github.com/atom63/atom63-design-system/commit/f207dc774c67667e1e527d2f05580aa8ce4b6f4a), [`e3e846f`](https://github.com/atom63/atom63-design-system/commit/e3e846f828d35554705ae71b0d7a52bf582253a3), [`f04dc6e`](https://github.com/atom63/atom63-design-system/commit/f04dc6e502c16abee43933109017e0cc7b60e01b), [`f0f16e1`](https://github.com/atom63/atom63-design-system/commit/f0f16e15ded421195835d722362566b1e1fa4ca3), [`bd0d15e`](https://github.com/atom63/atom63-design-system/commit/bd0d15e6319422a2e3b9abdbef5f4cbb4e436bf4), [`87825b2`](https://github.com/atom63/atom63-design-system/commit/87825b29ad11a0e09cbb666d3bb443da9a99b93d), [`54ac87f`](https://github.com/atom63/atom63-design-system/commit/54ac87f0cf53ac8fcac439f8590cf3155fd49f86), [`c0c8fe5`](https://github.com/atom63/atom63-design-system/commit/c0c8fe5c0ad2226ab1e51ad859c80eae9521d03b), [`b1ec823`](https://github.com/atom63/atom63-design-system/commit/b1ec82312e90d848d8e7629ef05536a48a8efad9), [`d8ef144`](https://github.com/atom63/atom63-design-system/commit/d8ef1448eb1eadfeb6aab67c0c5da853d74630d9), [`29e5fe7`](https://github.com/atom63/atom63-design-system/commit/29e5fe7843afa99897735df73586f14c3b4389c2), [`34859e0`](https://github.com/atom63/atom63-design-system/commit/34859e0e4159b77b0a4d928b02fb53bc87764ba7), [`343e7a3`](https://github.com/atom63/atom63-design-system/commit/343e7a32072539f5fe5dceac3d046f2a884c8a28), [`70c1964`](https://github.com/atom63/atom63-design-system/commit/70c1964f52f4a2805a01572deb861b8f8d607b0b), [`b018329`](https://github.com/atom63/atom63-design-system/commit/b0183290e065750a4d319dc30d5d975dd50d8f68), [`76f2a23`](https://github.com/atom63/atom63-design-system/commit/76f2a23688dca40b03d3778e21ab6358d52c46e9), [`452732e`](https://github.com/atom63/atom63-design-system/commit/452732e3a0b090a5040f60f1e7fbddbecf580236), [`b72b8a8`](https://github.com/atom63/atom63-design-system/commit/b72b8a8cd81f6bf9724ea05ff31b2ab91a22f160), [`42cc6b8`](https://github.com/atom63/atom63-design-system/commit/42cc6b81bc6fc1f6b4aed43c459554d5ddbb0c89), [`c0c30ea`](https://github.com/atom63/atom63-design-system/commit/c0c30eafb87fa8e94c1470973af888a76e7c9923), [`9e6182b`](https://github.com/atom63/atom63-design-system/commit/9e6182b6a00413aee4c57f46b54169b4d7bda951), [`4456f3e`](https://github.com/atom63/atom63-design-system/commit/4456f3ec076b52fc40dad7116e20711847f570d2), [`8b9830a`](https://github.com/atom63/atom63-design-system/commit/8b9830a79d5bf0123f5c3a0a7531d108ae79f1fb), [`1d7bc85`](https://github.com/atom63/atom63-design-system/commit/1d7bc858d02f0a3f3fde54abc96632577b351308), [`f7b6dcb`](https://github.com/atom63/atom63-design-system/commit/f7b6dcb0f3bd52a1880a40fad31070fa094ae494), [`5221ab3`](https://github.com/atom63/atom63-design-system/commit/5221ab3a231e3cceb8c1a286e2b70036e5568a9f)]:
  - @atom63/ui-react@0.2.0-beta.12

## 0.1.0-beta.2

### Patch Changes

- Updated dependencies [[`b9170fd`](https://github.com/atom63/atom63-design-system/commit/b9170fd68cc540f22166cdd973f016778d86d5e6), [`52c5bb5`](https://github.com/atom63/atom63-design-system/commit/52c5bb52e9df8cec06492bf4fcabfa8b0f7e0ff8), [`5eae380`](https://github.com/atom63/atom63-design-system/commit/5eae38029e462db7ae671a4b5227d20d3cae8eb4), [`aec1a7d`](https://github.com/atom63/atom63-design-system/commit/aec1a7d8f1c30ede29b16bbc57d89f9d342c3f19), [`c152bb1`](https://github.com/atom63/atom63-design-system/commit/c152bb1f2a0f3e53340d8bd0a6f9ab7ff3cab61d), [`a0c90bd`](https://github.com/atom63/atom63-design-system/commit/a0c90bddfc4901472bea054c45f29ae8a0626c51)]:
  - @atom63/ui-react@0.2.0-beta.11

## 0.1.0-beta.1

### Patch Changes

- [#74](https://github.com/atom63/atom63-design-system/pull/74) [`c9dd25f`](https://github.com/atom63/atom63-design-system/commit/c9dd25f6810edbb17ccd9927bd15298d3a74421a) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/widgets` to the design system: the widget foundation moved from atom63-vite. `@atom63/widgets` has the unit model (spans, presentation scale, type ramp, insets, `WidgetGrid`, `WidgetViewport`), `WidgetImage` and the link and destination helpers; `@atom63/widgets/primitives` has `WidgetSurface`, `WidgetCard` and its parts, `WidgetBlock` and `WidgetAvatar`; `@atom63/widgets/state` has `WidgetStateFeedback` and the state helpers; `@atom63/widgets/runtime` has `WidgetHostedShell`, the transitions, the loading shell and the error fallback. The components no longer need the consumer's Tailwind: import `@atom63/widgets/styles.css` after the `@atom63/ui-react` recipes. `WIDGET_RIM_SHELL_CLASS` and `WIDGET_CARD_SURFACE_CLASS` now hold the stylesheet's class names, `cn` joins classes without merging them, and the state and fallback icons are lucide icons. The host chrome and the collection views stay in atom63-vite.
- Updated dependencies [[`dfe96a4`](https://github.com/atom63/atom63-design-system/commit/dfe96a4d508abb209bc4a11782252d867fac6ad7), [`bbd4c87`](https://github.com/atom63/atom63-design-system/commit/bbd4c877ff39d9a58746997cc4b5b2b3a9c928ba), [`ad62b14`](https://github.com/atom63/atom63-design-system/commit/ad62b1480089c5b92f984313c1045586e2dba7e3), [`db5fadc`](https://github.com/atom63/atom63-design-system/commit/db5fadc3d5326f22a063fb2ea2dbaf78acc9e25c), [`11555a8`](https://github.com/atom63/atom63-design-system/commit/11555a8d79f53ed5bcdbf4dc6476eecdc85dddac), [`457b90e`](https://github.com/atom63/atom63-design-system/commit/457b90e066b29fac5181cb709fc349f324e9262d), [`cc43c53`](https://github.com/atom63/atom63-design-system/commit/cc43c539453f0d8d60209d0e99c5bcc3b1edcf1a), [`8f58388`](https://github.com/atom63/atom63-design-system/commit/8f583887296639967fe0f7c183d96e496f4e6ac0), [`7fc3f86`](https://github.com/atom63/atom63-design-system/commit/7fc3f86e4e4fe820972b417fe23f14e51f5be9c9), [`ffc8394`](https://github.com/atom63/atom63-design-system/commit/ffc8394d5f1e4cb9f5eb7ab922c3c7b5b125f9c3), [`aa077f9`](https://github.com/atom63/atom63-design-system/commit/aa077f9b547d15ca61f21c65367b49f03ab414d1), [`f297a4f`](https://github.com/atom63/atom63-design-system/commit/f297a4ff8f933b52c5dac74f86f17950486fe563), [`541e675`](https://github.com/atom63/atom63-design-system/commit/541e67582f86b9d9987b2ac41923dc9e5706ec95), [`614e4a5`](https://github.com/atom63/atom63-design-system/commit/614e4a5a1b02d0422aaf53920d6a6f840042b217), [`9109b20`](https://github.com/atom63/atom63-design-system/commit/9109b2076a71764d3869c3932ad9fdc0d676dd5b), [`c3bdaf8`](https://github.com/atom63/atom63-design-system/commit/c3bdaf8648b67d7ce63bac343a5b9e42fafb5bae)]:
  - @atom63/ui-react@0.2.0-beta.10
