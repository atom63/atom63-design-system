# Contrast invariants

Every text and graphic role meets its contrast floor on everything it may sit on, in every
combination of the axes that change colour. Held by
`packages/styles/src/tokens/contrast-invariants.browser.test.ts`; measured on 2026-12-07. The
counterexamples are grouped by cause; each cause is an `it.todo` in the test and a row below. A
colour change is YZ's call: causes 1, 2, 3, 9 and 11, and cause 10 on the page, were fixed on
2026-12-07 (see Fixed).

## Domain

56416 contexts:

- **Grid:** theme (modern, aqua, retro, terminal) × mode (light, dark) × brand (none, blue, orange, green, pink, violet, rose) ×
  surface palette (none, gray, mauve, slate, sage, olive, sand) × `--a63-surface-tint` at every whole percent from 0 to 100. The
  appearance slider writes integers, and the controller clamps them to 0–100. 39592 contexts.
- **Wallpaper ramps:** brand `auto` with no plate, using the ramp the personalization controller
  writes from a wallpaper (`applyAutoColorRamp`): the fallback colour, grey, and 12 hues ×
  saturation 0.45 and 0.9. × theme × mode × surface palette × tint 0–100% in steps of 10. 16016
  contexts.
- **Plate:** a plate scope (`data-a63-plate` with brand `auto`, the plate-scope test's fixture
  palette) × theme × mode × every tint. 808 contexts.

The colour axes are the `data-a63-*` attributes in the scopes of the manifest's colour
declarations. The test fails when a new axis or value appears. Density, radius, type scale, font,
input and form factor set no colour roles. The OS axis sets Windows title-bar colours outside the
manifest, which this test does not walk (see Later in the task).

## Pair rule

- **Surfaces:** every `--a63-surface-*` token whose values are colours: page, panel, overlay,
  muted, control, control-hover, sidebar, sidebar-selected and recessed. Border-style, gloss, highlight, backdrop and
  the texture tokens are keywords, not fills. Every surface must resolve in every context, and the
  test fails otherwise. A translucent surface (control-hover is an 80% plate) is composited over
  the page and over the panel.
- **Text:** every `--a63-text-*` token on every surface, at 4.5:1, with one exception.
  `--a63-text-tertiary` is held only where its role doc promises it, by YZ's decision ("tertiary
  收窄规则"). semantics.css says it "keeps WCAG AA 4.5:1 on the page, the panel, the field fill and
  the muted fill of a filled field … so it keeps 4.5:1 as the surfaces tint". public-tier.json says
  it "clears 4.5:1 on the default page but not on every surface and theme, so anything that must
  be read takes secondary". So tertiary is measured on page, panel, control and muted only.
- **Graphic:** every `--a63-border-*` token, `--a63-focus-ring` and every status accent
  `--a63-status-<name>`, on every surface, at 3:1. `--a63-border-subtle` and
  `--a63-border-control` are exempt as decorative, per their docs. The info and warning
  accents and `--a63-border-input` are not measured on the hover plate: nobody draws them there (see
  Not on the hover plate).
- **Fill:** every `<x>-foreground` on its fill (`<x>` or `<x>-background`) and on that fill's
  `-hover`, `-active` and `-pressed` states, at 4.5:1 (2.5:1 for a disabled label). Translucent
  fills are composited over the page and over the panel. Foregrounds with no fill token are listed
  in the test with where they sit, and a new one fails.
- **Recipe:** every rule in the ui-react, inform, widgets and mdx stylesheets that sets a
  foreground and a background each as one token. These are `color` with `background(-color)`, and
  `--<p>-foreground` with `--<p>…-background`, which covers a component's base, hover and active
  fills, the primary button's hover and the message bubbles among them. Fills a recipe mixes
  itself toward transparent are not measured: what shows through is the component's parent, which
  a stylesheet scan cannot know.
- **Step:** `--a63-text-secondary`'s contrast divided by `--a63-text-tertiary`'s, on tertiary's
  surfaces.
- **State:** a hover, highlight or selection fill against the host it sits on, as OKLab lightness:
  the menu highlight on the popup, the sidebar selection on the sidebar, the ghost hover on the page
  and the panel, and the outline hover over its rest fill. The fill is composited over its host
  first.

Every role is checked as measured in every context. A token that does not resolve is a recorded
finding, not a crash.

## Floors

| Pair | Floor | Source |
| --- | --- | --- |
| Text, foregrounds on fills, recipe pairs | 4.5:1 | WCAG 1.4.3 AA |
| Graphic roles | 3:1 | WCAG 1.4.11 |
| Disabled label on its fill | 2.5:1 | `contrast.browser.test.ts` |
| Secondary over tertiary | 1.3 | the placeholder step in `contrast.browser.test.ts` |
| State fill against its host | OKLab ΔL 0.015 | main sits at 0.017–0.021 at the default settings (sidebar, outline, menu), so 0.03 would fail the shipped look |

**Modern, for the roles it takes from shadcn:** YZ (2026-12-23): "match shadcn，不用管wcag". Secondary and tertiary
text, every danger role and the focus ring are held at 2.8:1 (text) and 1.5:1 (graphics) in Modern, and its secondary
and tertiary text are one grey, so the step is not asked for (`SHADCN_ROLE`). Every other role in Modern, and every
role in the other themes, keeps the floors above.

## Replayed fixes

| Test | Fix | Fails on | What it asserts |
| --- | --- | --- | --- |
| `replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces` | #332 | `a5e997ec^` | both greys measured in every context, and no failure beyond the pinned causes |
| `replays #145 (8087c69b): focus ring against the control and the page` | #145 | `8087c69b^` | the focus ring measured in every context, and no failure beyond the pinned causes (none are pinned) |
| `replays #506 (75848f50): light text-secondary a clear step above tertiary` | #506 | `75848f50^` | the step on the untinted light page is at least 1.3 in all 147 contexts outside Modern; and the step elsewhere |

Each replay failed on its own assertion when the parent's token values were set inline on the
root: the focus ring at 1.27:1, tertiary on the muted fill at 3.63:1, and the light page step at
1.14. A token that is missing on a parent commit is recorded, not thrown, so the replays still run
there.

## Counterexamples

A pinned pair records the contexts it breaks in (a count and a fingerprint of their indices) and
its worst ratio. The test fails when a pair breaks anywhere else, breaks worse, or stops breaking,
so the rows below stay true.

| # | Cause | Pairs | Contexts (largest pair) | Worst | Worst context |
| --- | --- | --- | --- | --- | --- |
| 12 | the neutral menu highlight on the popup in dark at a high surface tint: the popup reaches the plate's 0.32 cap, so the highlight cannot sit apart from it (a per-menu token leaks into nested themes) | 1 | 431 | ΔL 0.00 | modern/dark brand=rose surface=sand tint=57% |
| 13 | the danger border on the hover plate under a wallpaper plate (light): the plate's hover fill steps 0.03 below the plate's own page tone so it stays apart from it, and the danger border falls just under 3:1 | 2 | 8 | 2.95 | modern/light brand=auto surface=- tint=0% plate |
| 4 | the primary text and the neutral selection on the muted, overlay and menu fills | 7 | 1086 | 3.90 | terminal/dark brand=green surface=- tint=98% |
| 5 | --a63-text-danger on the muted fill | 3 | 99 | 4.47 | aqua/light brand=rose surface=- tint=99% |
| 6 | --a63-text-accent on the muted fill with a wallpaper ramp | 3 | 950 | 4.26 | modern/light brand=auto(h120 s0.9) surface=- tint=100% |
| 7 | the sky, fuchsia and red chips: -subtle-foreground on its own wash over the page | 3 | 1874 | 4.29 | modern/light brand=rose surface=- tint=98% |
| 8 | the accent selection: its foreground on its wash, with a wallpaper ramp or the plate | 4 | 2981 | 4.08 | aqua/light brand=auto(h120 s0.9) surface=sage tint=0% |
| 10 | --a63-text-tertiary on the muted fill, one of the surfaces its doc promises | 1 | 6 | 4.49 | modern/light brand=violet surface=mauve tint=2% |

The pairs in each cause:

- Cause 12: `state menu highlight on the menu popup: ΔL < 0.015`
- Cause 13: `--a63-border-danger on --a63-surface-control-hover over --a63-surface-page < 3:1`, `--a63-border-danger on --a63-surface-control-hover over --a63-surface-panel < 3:1`
- Cause 4: `--a63-selected-foreground on --a63-selected-background < 4.5:1`, `--a63-text-primary on --a63-surface-muted < 4.5:1`, `--a63-text-primary on --a63-surface-overlay < 4.5:1`, `var(--a63-selected-foreground) on var(--a63-selected-background) < 4.5:1`, `var(--a63-text-primary) on var(--a63-menu-popup-background, var(--a63-surface-overlay)) < 4.5:1`, `var(--a63-text-primary) on var(--a63-surface-muted) < 4.5:1`, `var(--a63-text-primary) on var(--a63-surface-overlay) < 4.5:1`
- Cause 5: `--a63-text-danger on --a63-surface-muted < 4.5:1`, `--a63-text-danger on --a63-surface-recessed < 4.5:1`, `--a63-text-danger on --a63-surface-sidebar < 4.5:1`
- Cause 6: `--a63-text-accent on --a63-surface-muted < 4.5:1`, `--a63-text-accent on --a63-surface-recessed < 4.5:1`, `--a63-text-accent on --a63-surface-sidebar < 4.5:1`
- Cause 7: `--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page < 4.5:1`, `--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page < 4.5:1`, `--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page < 4.5:1`
- Cause 8: `--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page < 4.5:1`, `--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-panel < 4.5:1`, `var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-page < 4.5:1`, `var(--a63-selected-accent-foreground) on var(--a63-selected-accent-background) over --a63-surface-panel < 4.5:1`
- Cause 10: `--a63-text-tertiary on --a63-surface-muted < 4.5:1`

## Fixed

Each fix changes a mix that applies in every context, keyed to `--a63-surface-tint` where the
failure came from the tint, so the default (untinted) colours move only where they failed untinted.

| # | Pairs | Change | Defaults moved (no tint, default brand) |
| --- | --- | --- | --- |
| 1 | text, borders and status accents on the hover and selection plate (`--a63-surface-control-hover`) and the outline button's hover fill (`--a63-control-outline-hover-background`): 29 pairs, worst 1.48 | The plate still bends toward the brand by the tint (YZ picked "B2": the brand hue stays visible), but its OKLCH lightness is clamped: at least 0.94 in light, at most 0.32 in dark, at most 0.24 in terminal dark (its phosphor text follows the brand). The dark outline fills (rest 32%, hover 64% of the control border) cap the border colour's lightness at 0.38, so the hover stays lighter than the rest fill. 12 pairs nobody draws are no longer measured on the plate (Not on the hover plate). After review, each state fill keeps apart from its host (the state pairs): the light sidebar selection is its own token, `--a63-surface-sidebar-selected`, the muted fill 0.025 darker, or 0.025 lighter where muted is under 0.96; terminal dark's plate is the page 0.04 darker; terminal dark's outline rest fill is 16% of the border (hover stays 64%); the light outline hover is three quarters of the plate; a wallpaper plate sets its own hover plate, its page tone 0.03 darker (light) or 0.06 darker (dark). | Plate lightness: light 0.931 → 0.94, dark 0.348 → 0.32, terminal dark below its page. Dark outline fills 0.40 → 0.38; terminal's phosphor rest fill fainter (16%). Light sidebar selection lighter than muted on tinted surfaces. |
| 2 | `--a63-border-input` on every surface | Light: tints toward brand 600 instead of 500. Dark: six parts step 9 to four parts step 10, tinting toward brand 400 instead of 500. Terminal dark: the phosphor at 60% plus a fifth of the tint. | Dark input border #6e6e6e → #737373: 2.81 → 3.03:1 on the overlay, 3.70 → 3.98 on the page. |
| 3 | `--a63-border-danger`, `--a63-status-success`, `--a63-status-warning` on the muted fill and the page | Light danger border: step 600 at 64% (was 62%), plus 0.36 × tint, so it is opaque at full tint. Light warning: toward step 700 by 0.3 × tint. Light success: step 700 above 60% tint (a true switch, `round(up, tint - 60%, 100%)`, so no tint, whole or fractional, lands between the steps; not a blend: step 600 sits just above the lightness where its solid-fill foreground flips, and a blend would pass through it). | Light danger border alpha 62% → 64%: 3.02 → 3.11:1 on the muted fill, 3.14 → 3.24 on the page. |
| 9 | `--a63-action-disabled-foreground` on `--a63-action-disabled-background` | Darkens toward brand 800 (light) or lightens toward brand 100 (dark) by 0.3 × tint, as the muted fill does. | None. |
| 11 | the secondary/tertiary step on page, panel, control and muted | Light secondary darkens toward brand 900 instead of 800. Terminal dark secondary lightens toward brand 50 by 0.3 × tint (it did not follow the tint; tertiary did). Under a plate, the plate scope (`scripts/design-system/lib/plate-palette.mjs`) now sets tertiary as well as secondary, picked on the least favourable of the plate's page tone and the theme fills the text also sits on (panel, field and muted keep the theme's; `THEME_SURFACES` holds the darkest light one and the lightest dark one, and the test fails if a theme fill goes past them): tertiary at 4.6:1 there, secondary targeted at 1.35 times that (the floor is 1.3), both following the tint like the theme greys (secondary toward brand 900 or 50, tertiary toward brand 800 or 100). The picks are checked after that mix, at every 5% of tint from 0 to 100 (contrast is not monotone in the tint, as the text and the fills both move), against the page tone and the least favourable theme fill tinted toward brand 200 (light) or 800 (dark); where 0.3 of the tint would break them, the text follows less of it (0.2, 0.1 or none). With no accent the ramp is blue, which `--a63-brand-*` falls back to (`FALLBACK_RAMP`, also guarded by the test). Before, the scope set only secondary, against the page tone only, and the theme's tertiary could be as dark as it. The theme tertiaries are unchanged. | None in the themes. The test fixture's plate: light tertiary (theme's) → #64696f, dark tertiary (theme's) → #878c92; secondaries unchanged (#4f555c, #adb1b6). |

## Not on the hover plate

YZ (2026-12-07): "c3 选 B2，那 14 组不测，outline 按钮 hover 底色一起修". Review then found one the scan missed:
CopyButton draws `--a63-status-success` (`copy-button.css`) on a ghost Button, whose hover is the plate. So
`--a63-status-success` is measured again (and holds), and 12 pairs are left: `--a63-text-info`,
`--a63-text-success`, `--a63-text-warning`, `--a63-status-info`, `--a63-status-warning`
and `--a63-border-input` on `--a63-surface-control-hover`, each over the page and over the panel
(`NOT_ON_HOVER_PLATE` in the test; the same six are skipped on `--a63-surface-sidebar-selected`). A scan of the ui-react, inform, widgets and mdx recipes, the contracts, themes,
Tailwind roles, the shadcn compat layer and the className strings in `.tsx` files found none of them on the plate or
on the outline hover fill; the file dropzone's hover border mixes `--a63-border-input` with 18% text-primary
(`file-dropzone.css`), which is not the token. They carried all 4 default-setting failures (dark `border-input` in
modern, aqua and retro, about 2.6:1; aqua light `status-warning`, 2.95:1), which only a dark plate too faint to read
as hover would hold. What is drawn on the plate, and held: text-primary, text-secondary, text-accent, text-danger,
`--a63-border-danger`, `--a63-status-danger`, `--a63-status-success` and the focus ring; on the outline hover fill,
text-primary.

The plate's tertiary also fixed cause 10 on the page: all 30 of its contexts were under the plate, so
that pair left the test's todo with cause 11. Cause 10 now is the muted fill only: 1 pair, 9 contexts,
worst 4.49 at modern/light brand=violet surface=mauve tint=2%, unchanged.

The test also walks tints between the whole steps (0.5, 12.34, 33.33, 59.98, 60.02, 66.67, 87.65 and
99.5% over every theme, mode, brand and surface palette) and fails on any pair there that is not
pinned, or more than 0.05 below its pinned worst.

---

# 对比度不变量

每个文字和图形角色，在会改变颜色的各个轴的所有组合下，对它可能坐在上面的每个底色都达到对比度下限。由
`packages/styles/src/tokens/contrast-invariants.browser.test.ts` 守住，测量于 2026-12-07。反例按成因分组：每个成因在测试里是
一条 `it.todo`，在下表里是一行。改不改颜色由 YZ 决定：成因 1、2、3、9、11，以及成因 10 在 page 上的部分，已于 2026-12-07 修复（见「已修复」）。

## Domain

共 56416 个上下文：

- **网格**：theme（modern、aqua、retro、terminal）× mode（light、dark）× brand（无、blue、orange、green、pink、violet、rose）× surface 调色板（无、gray、mauve、slate、sage、olive、sand）×
  `--a63-surface-tint` 从 0 到 100 的每个整数百分比。外观滑杆写入的是整数，controller 会把它夹在 0–100。共 39592 个。
- **壁纸色阶**：没有 plate 时的 brand `auto`，用个性化 controller 根据壁纸写入的色阶（`applyAutoColorRamp`）：回落色、灰色，
  以及 12 个色相 × 饱和度 0.45 和 0.9。再 × theme × mode × surface 调色板 × tint 0–100%（步长 10）。共 16016 个。
- **Plate**：一个 plate scope（`data-a63-plate` 加 brand `auto`，用 plate-scope 测试的 fixture 调色板）× theme × mode ×
  每个 tint。共 808 个。

颜色轴取自 manifest 里颜色声明 scope 中出现的 `data-a63-*` 属性；出现新的轴或取值时测试会失败。density、radius、type scale、
font、input、form factor 不设置颜色角色。OS 轴会设置 Windows 标题栏颜色，但这些不在 manifest 里，本测试没有遍历（见任务里的 Later）。

## 配对规则

- **底色**：值是颜色的每个 `--a63-surface-*` token，即 page、panel、overlay、muted、control、control-hover、sidebar、sidebar-selected、recessed。
  border-style、gloss、highlight、backdrop 和 texture 类 token 的值是关键字，不是填充。每个底色必须在每个上下文里都能解析，否则测试失败。
  半透明的底色（control-hover 是 80% 不透明的底板）分别叠在 page 和 panel 上计算。
- **文字**：每个 `--a63-text-*` token 放在每个底色上，下限 4.5:1，有一个例外。按 YZ 的决定（"tertiary 收窄规则"），
  `--a63-text-tertiary` 只在它的角色文档承诺的地方要求达标。semantics.css 写的是："keeps WCAG AA 4.5:1 on the page, the panel,
  the field fill and the muted fill of a filled field … so it keeps 4.5:1 as the surfaces tint"；public-tier.json 写的是："clears
  4.5:1 on the default page but not on every surface and theme, so anything that must be read takes secondary"。所以 tertiary
  只在 page、panel、control、muted 上测。
- **图形**：每个 `--a63-border-*`、`--a63-focus-ring` 和每个状态强调色 `--a63-status-<name>`，放在每个底色上，下限 3:1。
  `--a63-border-subtle` 和 `--a63-border-control` 按其文档属于装饰，豁免。info、warning 强调色和 `--a63-border-input`
  不在 hover 底板上测：没有组件把它们画在那里（见「不在 hover 底板上的配对」）。
- **填充**：每个 `<x>-foreground` 放在它的填充色（`<x>` 或 `<x>-background`）上，也放在该填充的 `-hover`、`-active`、`-pressed`
  状态上，下限 4.5:1（禁用态文字 2.5:1）。半透明填充分别叠在 page 和 panel 上计算。没有填充 token 的 foreground 在测试里逐个注明位置，
  出现新的会失败。
- **Recipe**：ui-react、inform、widgets、mdx 样式表里，前景和背景都各写成一个 token 的规则。包括 `color` 配
  `background(-color)`，以及 `--<p>-foreground` 配 `--<p>…-background`，覆盖组件的默认、hover、active 填充，其中包括主按钮的
  hover 和消息气泡。组件自己用 color-mix 混向 transparent 的填充不测：透出来的是组件的父元素，样式表扫描无法知道。
- **级差**：在 tertiary 的底色上，`--a63-text-secondary` 的对比度除以 `--a63-text-tertiary` 的对比度。
- **状态**：hover、高亮或选中填充和它所在的宿主比 OKLab 明度：菜单高亮对弹层、侧栏选中对侧栏、ghost hover 对 page 和 panel、
  outline hover 对它的静止填充。填充先叠到宿主上再量。

测试会检查每个角色在每个上下文里都被测到。解析不出的 token 记成一条 finding，不会让测试崩溃。

## 下限

| 配对 | 下限 | 来源 |
| --- | --- | --- |
| 文字、foreground 对填充、recipe 配对 | 4.5:1 | WCAG 1.4.3 AA |
| 图形角色 | 3:1 | WCAG 1.4.11 |
| 禁用态文字对其填充 | 2.5:1 | `contrast.browser.test.ts` |
| secondary 相对 tertiary | 1.3 | `contrast.browser.test.ts` 里的 placeholder 级差 |
| 状态填充相对宿主 | OKLab ΔL 0.015 | main 在默认设置下就只有 0.017–0.021（侧栏、outline、菜单），0.03 会让现有外观失败 |

**Modern 里取自 shadcn 的角色**：YZ（2026-12-23）：「match shadcn，不用管wcag」。secondary、tertiary 文字、所有 danger 角色和 focus ring
在 Modern 里只要求 2.8:1（文字）和 1.5:1（图形）；secondary 和 tertiary 是同一个灰，所以不要求级差（`SHADCN_ROLE`）。Modern 的其他角色，
以及其他 theme 的所有角色，仍按上面的下限。

## 重放的修复

| 测试 | 修复 | 应在其上失败 | 断言内容 |
| --- | --- | --- | --- |
| `replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces` | #332 | `a5e997ec^` | 两级灰阶在每个上下文都被测到，且没有超出已钉住成因的失败 |
| `replays #145 (8087c69b): focus ring against the control and the page` | #145 | `8087c69b^` | focus ring 在每个上下文都被测到，且没有超出已钉住成因的失败（它没有被钉住的成因） |
| `replays #506 (75848f50): light text-secondary a clear step above tertiary` | #506 | `75848f50^` | 未加 tint 的浅色 page 上，Modern 以外 147 个上下文的级差全部不低于 1.3；其他底色上的级差另行检查 |

把各父提交的 token 值以内联方式写到 root 上时，每个重放都在自己的断言上失败：focus ring 1.27:1，tertiary 在 muted 上
3.63:1，浅色 page 的级差 1.14。父提交上缺失的 token 会被记录，不会抛错，所以重放在那里仍能跑完。

## 反例

每个被钉住的配对记录它失败的上下文（数量和索引指纹）以及最差比值。某个配对在别处失败、变得更差、或不再失败时，测试都会失败，
所以下表始终是真实的。

| # | 成因 | 配对数 | 上下文数（最多的一对） | 最差值 | 最差的上下文 |
| --- | --- | --- | --- | --- | --- |
| 12 | 深色、高 tint 下中性菜单高亮放在弹层上：弹层本身到了底板的 0.32 上限，高亮分不开（单独的菜单 token 会泄漏进嵌套主题） | 1 | 431 | ΔL 0.00 | modern/dark brand=rose surface=sand tint=57% |
| 13 | 壁纸 plate 下 hover 底板上的 danger 边框（浅色）：plate 的 hover 底比它自己的 page 色调暗 0.03 才分得开，danger 边框因此略低于 3:1 | 2 | 8 | 2.95 | modern/light brand=auto surface=- tint=0% plate |
| 4 | primary 文字和中性选中态，放在 muted、overlay 和菜单底色上 | 7 | 1086 | 3.90 | terminal/dark brand=green surface=- tint=98% |
| 5 | `--a63-text-danger` 放在 muted 底色上 | 3 | 99 | 4.47 | aqua/light brand=rose surface=- tint=99% |
| 6 | `--a63-text-accent` 在壁纸色阶下放在 muted 底色上 | 3 | 950 | 4.26 | modern/light brand=auto(h120 s0.9) surface=- tint=100% |
| 7 | sky、fuchsia、red 标签：-subtle-foreground 放在自己叠在 page 上的 wash 上 | 3 | 1874 | 4.29 | modern/light brand=rose surface=- tint=98% |
| 8 | 强调色选中态：前景放在自己的 wash 上，出现在壁纸色阶或 plate 下 | 4 | 2981 | 4.08 | aqua/light brand=auto(h120 s0.9) surface=sage tint=0% |
| 10 | `--a63-text-tertiary` 放在 muted 上（文档承诺的底色之一） | 1 | 6 | 4.49 | modern/light brand=violet surface=mauve tint=2% |

各成因包含的配对见英文部分的列表。

## 已修复

每个修复改的都是在所有上下文都生效的混合；失败来自 tint 的，就按 `--a63-surface-tint` 调整，所以默认（无 tint）颜色只在无 tint 时就失败的地方变动。

| # | 配对 | 改动 | 默认值变化（无 tint、默认品牌） |
| --- | --- | --- | --- |
| 1 | hover 和选中底板（`--a63-surface-control-hover`）以及 outline 按钮 hover 填充（`--a63-control-outline-hover-background`）上的文字、边框和状态强调色：29 对，最差 1.48 | 底板仍按 tint 偏向品牌色（YZ 选了「B2」，保留品牌色调），但它的 OKLCH 明度被夹住：浅色不低于 0.94，深色不高于 0.32，terminal 深色不高于 0.24（它的荧光文字随品牌变）。深色 outline 填充（静止 32%、hover 64% 的控件边框色）把边框色的明度上限设为 0.38，hover 仍比静止亮。没人画的 12 对不再在底板上测（见「不在 hover 底板上的配对」）。评审之后，每个状态填充都和宿主分得开（状态配对）：浅色侧栏选中用自己的 token `--a63-surface-sidebar-selected`，比 muted 暗 0.025，muted 低于 0.96 时改成亮 0.025；terminal 深色底板是 page 再暗 0.04；terminal 深色 outline 静止填充是边框色的 16%（hover 仍是 64%）；浅色 outline hover 是四分之三的底板；壁纸 plate 自己设 hover 底板，比它的 page 色调暗 0.03（浅色）或 0.06（深色）。 | 底板明度：浅色 0.931 → 0.94，深色 0.348 → 0.32，terminal 深色低于它的 page。深色 outline 填充 0.40 → 0.38；terminal 荧光静止填充更淡（16%）。着色底面上浅色侧栏选中比 muted 亮。 |
| 2 | `--a63-border-input` 在所有底色上 | 浅色：随 tint 混向 brand 600（原 500）。深色：step 9 与 step 10 六比四，随 tint 混向 brand 400（原 500）。terminal 深色：荧光色 60% 再加 tint 的五分之一。 | 深色输入框边框 #6e6e6e → #737373：overlay 上 2.81 → 3.03:1，page 上 3.70 → 3.98。 |
| 3 | `--a63-border-danger`、`--a63-status-success`、`--a63-status-warning` 在 muted 和 page 上 | 浅色 danger 边框：step 600 取 64%（原 62%），再加 0.36 × tint，tint 满时不透明。浅色 warning：按 0.3 × tint 混向 step 700。浅色 success：tint 超过 60% 时切到 step 700（真正的阶跃，`round(up, tint - 60%, 100%)`，整数或小数 tint 都不会落在两档之间；不是渐变：step 600 的亮度刚好在实色填充前景色黑白翻转点之上，渐变会经过翻转点）。 | 浅色 danger 边框透明度 62% → 64%：muted 上 3.02 → 3.11:1，page 上 3.14 → 3.24。 |
| 9 | `--a63-action-disabled-foreground` 在 `--a63-action-disabled-background` 上 | 按 0.3 × tint 混向 brand 800（浅色）或 brand 100（深色），与 muted 底色同步。 | 无。 |
| 11 | page、panel、control、muted 上 secondary 与 tertiary 的级差 | 浅色 secondary 混向 brand 900（原 800）。terminal 深色 secondary 按 0.3 × tint 混向 brand 50（原来不随 tint 变，而 tertiary 会变）。plate 下，plate scope（`scripts/design-system/lib/plate-palette.mjs`）现在除了 secondary 也设置 tertiary，并且对照 plate 页面底色和文字也会坐上的主题底色中最不利的那个来选（panel、输入框、muted 仍是主题的；`THEME_SURFACES` 存最深的浅色底和最亮的深色底，主题底色超出它们时测试会失败）：tertiary 在那里 4.6:1，secondary 目标是它的 1.35 倍（下限 1.3），两者都像主题灰阶一样随 tint 变化（secondary 混向 brand 900 或 50，tertiary 混向 brand 800 或 100）。选色在这个混合之后校验：tint 从 0 到 100 每 5% 一次（文字和底色同时移动，对比度不随 tint 单调变化），对照页面底色和朝 brand 200（浅色）或 800（深色）混合后最不利的主题底色；混 0.3 的 tint 会不达标时，文字少跟一些（0.2、0.1 或不跟）。没有 accent 时 ramp 用 blue，即 `--a63-brand-*` 的回落值（`FALLBACK_RAMP`，同样由测试守住）。以前 scope 只设 secondary，而且只对照页面底色，主题的 tertiary 可能和它一样深。主题的 tertiary 没动。 | 主题里无。测试用的 plate：浅色 tertiary（原为主题值）→ #64696f，深色 tertiary（原为主题值）→ #878c92；secondary 不变（#4f555c、#adb1b6）。 |

## 不在 hover 底板上的配对

YZ（2026-12-07）："c3 选 B2，那 14 组不测，outline 按钮 hover 底色一起修"。评审又找到一处扫描漏掉的：CopyButton 把
`--a63-status-success`（`copy-button.css`）画在 ghost Button 上，而它的 hover 就是底板。所以 `--a63-status-success` 恢复测量（并且达标），
剩下 12 对：`--a63-text-info`、`--a63-text-success`、`--a63-text-warning`、`--a63-status-info`、`--a63-status-warning` 和
`--a63-border-input` 放在 `--a63-surface-control-hover` 上，各自叠在 page 和 panel 上（测试里的 `NOT_ON_HOVER_PLATE`；
`--a63-surface-sidebar-selected` 上也跳过这六个）。扫描了 ui-react、inform、widgets、
mdx 的 recipe、contracts、themes、Tailwind 角色、shadcn 兼容层和 `.tsx` 里的 className，底板和 outline hover 填充上都没有它们；
文件拖放区的 hover 边框是 `--a63-border-input` 混 18% text-primary（`file-dropzone.css`），不是这个 token。默认设置下的 4 个失败
（modern、aqua、retro 深色的 `border-input`，约 2.6:1；aqua 浅色的 `status-warning`，2.95:1）全在这 14 对里，只有暗到看不出
hover 的底板才能让它们达标。底板上真正画的、并且守住的：text-primary、text-secondary、text-accent、text-danger、
`--a63-border-danger`、`--a63-status-danger`、`--a63-status-success` 和 focus ring；outline hover 填充上是 text-primary。

plate 的 tertiary 也顺带修好了成因 10 在 page 上的部分：它的 30 个上下文全在 plate 下，所以这一对和成因 11 一起离开了测试的 todo。
成因 10 现在只剩 muted：1 对、9 个上下文、最差 4.49（modern/light brand=violet surface=mauve tint=2%），没变。

测试还会走整数之间的 tint（0.5、12.34、33.33、59.98、60.02、66.67、87.65、99.5%，覆盖所有主题、模式、品牌和 surface 调色板），
那里出现未钉住的配对，或比钉住的最差值低 0.05 以上，测试就失败。
