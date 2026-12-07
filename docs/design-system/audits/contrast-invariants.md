# Contrast invariants

Every text and graphic role meets its contrast floor on everything it may sit on, in every
combination of the axes that change colour. Held by
`packages/styles/src/tokens/contrast-invariants.browser.test.ts`; measured on 2026-12-07. This
report lists the domain, the pair rule, the floors and the counterexamples. No token value was
changed: each counterexample is an `it.todo` in the test and a row below, and a colour change is
YZ's call.

## Domain

2000 contexts:

- theme (modern, aqua, retro, terminal) × mode (light, dark) × brand (none, b1–b6) × surface
  palette (none, n1–n6) × `--a63-surface-tint` (0, 25, 50, 75, 100%): 1960.
- A plate scope (`data-a63-plate` with brand `auto`, the plate-scope test's fixture palette) ×
  theme × mode × tint: 40.

The colour axes are the `data-a63-*` attributes in the scopes of the manifest's colour
declarations (theme, mode, brand, surface). The test fails when a new axis or value appears.
Brand `auto` without a plate falls back to b1, so it is walked only inside the plate scope. The
tint is a slider; five stops sample it. The repo has no real plate stylesheet, so the fixture is
the only plate value. Density, radius, type scale, font, OS, input and form factor set no colour
and are not walked.

## Pair rule

The test derives every pair from `generated/atom63.tokens.json` and measures it in every context:

- **Surfaces:** every `--a63-surface-*` colour token that paints an opaque fill in that context:
  page, panel, overlay, muted, control, control-hover, sidebar and recessed. Gloss, highlight and
  the texture tokens are not fills, so they drop out.
- **Text:** every `--a63-text-*` token on every surface.
- **Graphic:** every `--a63-border-*` token, `--a63-focus-ring` and every status accent
  `--a63-status-<name>`, on every surface. Two edges are exempt as decorative, per their docs:
  `--a63-border-subtle` ("hairlines between and around surfaces") and `--a63-border-control`
  ("decorative edges keep `--a63-border-control`").
- **Fill:** every `<x>-foreground` token on its fill, `<x>` or `<x>-background`. A translucent
  fill (a wash or a selection) is composited over the page and over the panel. Foregrounds with no
  fill token are listed in the test with where they sit: the badge foregrounds (aliases of
  -subtle-foregrounds already paired on their washes), the incoming message, on-media, the
  segment hover, and the weather and widget foregrounds (they sit on images). A new unpaired
  foreground fails the test.
- **Step:** `--a63-text-secondary`'s contrast divided by `--a63-text-tertiary`'s, on every
  surface.

A translucent foreground, such as a border mixed toward transparent, is composited over the
surface it is measured on.

## Floors

| Pair | Floor | Source |
| --- | --- | --- |
| Text, and foregrounds on their fills | 4.5:1 | WCAG 1.4.3 AA |
| Graphic roles | 3:1 | WCAG 1.4.11 |
| Disabled label on its fill | 2.5:1 | `contrast.browser.test.ts` |
| Secondary over tertiary | 1.3 | the placeholder step in `contrast.browser.test.ts` |

## Replayed fixes

Each replay is a named `describe` in the test. Each one failed when the fix's parent token
values were set inline on the root: the focus ring at brand 500 at 30%, the text greys without
the tint mix, and light secondary at step 11.

| Test | Fix | Fails on |
| --- | --- | --- |
| `replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces` | #332 | `a5e997ec^` |
| `replays #145 (8087c69b): focus ring against the control and the page` | #145 | `8087c69b^` |
| `replays #506 (75848f50): light text-secondary a clear step above tertiary` | #506 | `75848f50^` |

## Counterexamples

37 pairs break their floor somewhere in the domain. Each theme/mode has 250 contexts (245
without a plate, 5 with the plate). In summary:

- Almost all of them appear only at high tint (75–100%) on brands b2, b3 and b6, or under the
  plate fixture. The existing test samples tint only on the second and third greys.
- Muted, recessed and sidebar resolve to the same colour, so their rows repeat.
- `--a63-border-input` falls to 2.28:1 on the muted fill at full tint. Its source comment says
  step 10 "reaches that on every theme, brand and surface"; that holds only at tint 0.
- `--a63-text-tertiary` on the overlay falls to 4.22:1 in dark mode on surface palettes n5 and n6.
  The role doc already says tertiary "clears 4.5:1 on the default page but not on every surface
  and theme". So the choice is between narrowing the rule for tertiary and changing the colour.
- In terminal dark, secondary sits above tertiary by less than 1.3 in 145 of 250 contexts. Under
  the plate fixture, secondary is lighter than tertiary (0.95).

| Kind | Pair | Floor | Contexts | Worst | Worst context | Contexts by theme/mode |
| --- | --- | --- | --- | --- | --- | --- |
| text | `--a63-text-danger on --a63-surface-muted` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-danger on --a63-surface-recessed` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-danger on --a63-surface-sidebar` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-primary on --a63-surface-muted` | 4.5:1 | 21 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 21 |
| text | `--a63-text-primary on --a63-surface-overlay` | 4.5:1 | 55 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 55 |
| text | `--a63-text-tertiary on --a63-surface-overlay` | 4.5:1 | 164 | 4.22 | modern/dark brand=- surface=n6 tint=0% | aqua/dark 50, modern/dark 50, retro/dark 50, terminal/dark 14 |
| text | `--a63-text-tertiary on --a63-surface-page` | 4.5:1 | 3 | 4.36 | modern/light brand=auto surface=- tint=0% plate | aqua/light 1, modern/light 1, retro/light 1 |
| graphic | `--a63-border-danger on --a63-surface-muted` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-danger on --a63-surface-page` | 3:1 | 104 | 2.90 | modern/light brand=b6 surface=- tint=100% | modern/light 47, retro/light 47, aqua/light 5, terminal/light 5 |
| graphic | `--a63-border-danger on --a63-surface-recessed` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-danger on --a63-surface-sidebar` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-input on --a63-surface-control` | 3:1 | 63 | 2.72 | modern/light brand=b3 surface=- tint=100% | aqua/light 21, modern/light 21, retro/light 21 |
| graphic | `--a63-border-input on --a63-surface-muted` | 3:1 | 343 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91, aqua/dark 21, modern/dark 21, retro/dark 21, terminal/dark 7 |
| graphic | `--a63-border-input on --a63-surface-overlay` | 3:1 | 304 | 2.72 | modern/light brand=b3 surface=- tint=100% | aqua/dark 78, modern/dark 78, retro/dark 78, aqua/light 21, modern/light 21, retro/light 21, terminal/dark 7 |
| graphic | `--a63-border-input on --a63-surface-page` | 3:1 | 105 | 2.51 | aqua/light brand=b3 surface=n4 tint=100% | aqua/light 35, modern/light 35, retro/light 35 |
| graphic | `--a63-border-input on --a63-surface-panel` | 3:1 | 80 | 2.61 | aqua/light brand=b3 surface=- tint=100% | aqua/light 24, modern/light 21, retro/light 21, aqua/dark 14 |
| graphic | `--a63-border-input on --a63-surface-recessed` | 3:1 | 273 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91 |
| graphic | `--a63-border-input on --a63-surface-sidebar` | 3:1 | 273 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91 |
| graphic | `--a63-status-success on --a63-surface-muted` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-success on --a63-surface-recessed` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-success on --a63-surface-sidebar` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-warning on --a63-surface-muted` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| graphic | `--a63-status-warning on --a63-surface-recessed` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| graphic | `--a63-status-warning on --a63-surface-sidebar` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| fill | `--a63-action-disabled-foreground on --a63-action-disabled-background` | 2.5:1 | 156 | 2.32 | modern/light brand=b6 surface=n2 tint=100% | aqua/light 32, modern/light 32, retro/light 32, terminal/light 32, aqua/dark 7, modern/dark 7, retro/dark 7, terminal/dark 7 |
| fill | `--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page` | 4.5:1 | 48 | 4.41 | modern/light brand=auto surface=- tint=0% plate | modern/light 19, retro/light 19, aqua/light 5, terminal/light 5 |
| fill | `--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page` | 4.5:1 | 34 | 4.45 | modern/light brand=auto surface=- tint=0% plate | modern/light 12, retro/light 12, aqua/light 5, terminal/light 5 |
| fill | `--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page` | 4.5:1 | 104 | 4.29 | modern/light brand=b6 surface=- tint=100% | modern/light 47, retro/light 47, aqua/light 5, terminal/light 5 |
| fill | `--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page` | 4.5:1 | 30 | 4.43 | modern/light brand=auto surface=- tint=0% plate | aqua/light 15, modern/light 5, retro/light 5, terminal/light 5 |
| fill | `--a63-selected-foreground on --a63-selected-background` | 4.5:1 | 21 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 21 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-control` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-muted` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-overlay` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-page` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-panel` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-recessed` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-sidebar` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |

---

# 对比度不变量

每个文字和图形角色，在会改变颜色的各个轴的所有组合下，对它可能坐在上面的每个底色都达到对比度下限。由
`packages/styles/src/tokens/contrast-invariants.browser.test.ts` 守住，测量于 2026-12-07。本报告列出
domain、配对规则、下限和反例。没有改任何 token 的值：每个反例在测试里是一条 `it.todo`，在下表里是一行；改不改颜色由
YZ 决定。

## Domain

共 2000 个上下文：

- theme（modern、aqua、retro、terminal）× mode（light、dark）× brand（无、b1–b6）× surface 调色板（无、n1–n6）×
  `--a63-surface-tint`（0、25、50、75、100%）：1960 个。
- 一个 plate scope（`data-a63-plate` 加 brand `auto`，用 plate-scope 测试的 fixture 调色板）× theme × mode × tint：40 个。

颜色轴取自 manifest 里颜色声明的 scope 中出现的 `data-a63-*` 属性（theme、mode、brand、surface）。出现新的轴或取值时测试会失败。
brand `auto` 在没有 plate 时回落到 b1，所以只在 plate scope 里遍历。tint 是滑杆，用五个点采样。仓库里没有真实的 plate
样式表，所以 fixture 是唯一的 plate 取值。density、radius、type scale、font、OS、input、form factor 不改颜色，不遍历。

## 配对规则

测试从 `generated/atom63.tokens.json` 推导出所有配对，并在每个上下文里测量：

- **底色**：在该上下文中画出不透明底色的每个 `--a63-surface-*` 颜色 token，即 page、panel、overlay、muted、control、
  control-hover、sidebar、recessed。gloss、highlight 和 texture 类 token 不是底色，被排除。
- **文字**：每个 `--a63-text-*` token 对每个底色。
- **图形**：每个 `--a63-border-*` token、`--a63-focus-ring` 和每个状态强调色 `--a63-status-<name>`，对每个底色。
  有两条边按其文档属于装饰，豁免：`--a63-border-subtle`（"hairlines between and around surfaces"）和
  `--a63-border-control`（"decorative edges keep `--a63-border-control`"）。
- **填充**：每个 `<x>-foreground` token 对它的填充色 `<x>` 或 `<x>-background`。半透明填充（wash、选中态）分别叠在 page 和
  panel 上计算。没有填充 token 的 foreground 在测试里逐个注明坐在哪里：badge 的 foreground（是 -subtle-foreground
  的别名，已在各自的 wash 上配对）、incoming message、on-media、segment hover，以及 weather 和 widget 的
  foreground（它们坐在图片上）。出现新的未配对 foreground 时测试会失败。
- **级差**：在每个底色上，`--a63-text-secondary` 的对比度除以 `--a63-text-tertiary` 的对比度。

半透明的前景色（比如混向 transparent 的边框）叠在被测底色上计算。

## 下限

| 配对 | 下限 | 来源 |
| --- | --- | --- |
| 文字，以及 foreground 对其填充色 | 4.5:1 | WCAG 1.4.3 AA |
| 图形角色 | 3:1 | WCAG 1.4.11 |
| 禁用态文字对其填充色 | 2.5:1 | `contrast.browser.test.ts` |
| secondary 相对 tertiary | 1.3 | `contrast.browser.test.ts` 里的 placeholder 级差 |

## 重放的修复

每个重放是测试里一个具名的 `describe`。把修复前的 token 值以内联方式设到 root 上时（focus ring 用 brand 500 的
30%、文字灰阶不随 tint 混色、浅色 secondary 用 step 11），三个重放都会失败。

| 测试 | 修复 | 应在其上失败 |
| --- | --- | --- |
| `replays #332 (a5e997ec): secondary and tertiary text on tinted surfaces` | #332 | `a5e997ec^` |
| `replays #145 (8087c69b): focus ring against the control and the page` | #145 | `8087c69b^` |
| `replays #506 (75848f50): light text-secondary a clear step above tertiary` | #506 | `75848f50^` |

## 反例

共 37 个配对在 domain 的某处低于下限。每个 theme/mode 有 250 个上下文（无 plate 245 个，有 plate 5 个）。概要：

- 几乎全部只在高 tint（75–100%）且 brand 为 b2、b3、b6 时出现，或出现在 plate fixture 下。现有测试只对第二、三级灰阶采样了 tint。
- muted、recessed、sidebar 解析出同一个颜色，所以它们的行是重复的。
- `--a63-border-input` 在满 tint 时，对 muted 底色降到 2.28:1。它的源码注释说 step 10「在每个 theme、brand 和 surface
  上都达标」，但这只在 tint 为 0 时成立。
- `--a63-text-tertiary` 在 overlay 上、深色模式、surface 调色板 n5 和 n6 时降到 4.22:1。角色文档已经写明 tertiary
  「在默认 page 上达到 4.5:1，但并非在每个底色和主题上都达标」。所以要选的是：给 tertiary 收窄规则，还是改颜色。
- terminal 深色模式下，250 个上下文里有 145 个 secondary 比 tertiary 高出不到 1.3 的级差。在 plate fixture 下，secondary
  甚至比 tertiary 还浅（0.95）。

| 类别 | 配对 | 下限 | 失败上下文数 | 最差值 | 最差的上下文 | 按 theme/mode 分 |
| --- | --- | --- | --- | --- | --- | --- |
| text | `--a63-text-danger on --a63-surface-muted` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-danger on --a63-surface-recessed` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-danger on --a63-surface-sidebar` | 4.5:1 | 28 | 4.47 | modern/light brand=b6 surface=- tint=100% | aqua/light 7, modern/light 7, retro/light 7, terminal/light 7 |
| text | `--a63-text-primary on --a63-surface-muted` | 4.5:1 | 21 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 21 |
| text | `--a63-text-primary on --a63-surface-overlay` | 4.5:1 | 55 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 55 |
| text | `--a63-text-tertiary on --a63-surface-overlay` | 4.5:1 | 164 | 4.22 | modern/dark brand=- surface=n6 tint=0% | aqua/dark 50, modern/dark 50, retro/dark 50, terminal/dark 14 |
| text | `--a63-text-tertiary on --a63-surface-page` | 4.5:1 | 3 | 4.36 | modern/light brand=auto surface=- tint=0% plate | aqua/light 1, modern/light 1, retro/light 1 |
| graphic | `--a63-border-danger on --a63-surface-muted` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-danger on --a63-surface-page` | 3:1 | 104 | 2.90 | modern/light brand=b6 surface=- tint=100% | modern/light 47, retro/light 47, aqua/light 5, terminal/light 5 |
| graphic | `--a63-border-danger on --a63-surface-recessed` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-danger on --a63-surface-sidebar` | 3:1 | 616 | 2.61 | modern/light brand=b6 surface=- tint=100% | aqua/light 154, modern/light 154, retro/light 154, terminal/light 154 |
| graphic | `--a63-border-input on --a63-surface-control` | 3:1 | 63 | 2.72 | modern/light brand=b3 surface=- tint=100% | aqua/light 21, modern/light 21, retro/light 21 |
| graphic | `--a63-border-input on --a63-surface-muted` | 3:1 | 343 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91, aqua/dark 21, modern/dark 21, retro/dark 21, terminal/dark 7 |
| graphic | `--a63-border-input on --a63-surface-overlay` | 3:1 | 304 | 2.72 | modern/light brand=b3 surface=- tint=100% | aqua/dark 78, modern/dark 78, retro/dark 78, aqua/light 21, modern/light 21, retro/light 21, terminal/dark 7 |
| graphic | `--a63-border-input on --a63-surface-page` | 3:1 | 105 | 2.51 | aqua/light brand=b3 surface=n4 tint=100% | aqua/light 35, modern/light 35, retro/light 35 |
| graphic | `--a63-border-input on --a63-surface-panel` | 3:1 | 80 | 2.61 | aqua/light brand=b3 surface=- tint=100% | aqua/light 24, modern/light 21, retro/light 21, aqua/dark 14 |
| graphic | `--a63-border-input on --a63-surface-recessed` | 3:1 | 273 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91 |
| graphic | `--a63-border-input on --a63-surface-sidebar` | 3:1 | 273 | 2.28 | modern/light brand=b2 surface=- tint=100% | aqua/light 91, modern/light 91, retro/light 91 |
| graphic | `--a63-status-success on --a63-surface-muted` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-success on --a63-surface-recessed` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-success on --a63-surface-sidebar` | 3:1 | 172 | 2.78 | modern/light brand=b6 surface=- tint=100% | aqua/light 43, modern/light 43, retro/light 43, terminal/light 43 |
| graphic | `--a63-status-warning on --a63-surface-muted` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| graphic | `--a63-status-warning on --a63-surface-recessed` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| graphic | `--a63-status-warning on --a63-surface-sidebar` | 3:1 | 540 | 2.53 | modern/light brand=b6 surface=- tint=100% | aqua/light 135, modern/light 135, retro/light 135, terminal/light 135 |
| fill | `--a63-action-disabled-foreground on --a63-action-disabled-background` | 2.5:1 | 156 | 2.32 | modern/light brand=b6 surface=n2 tint=100% | aqua/light 32, modern/light 32, retro/light 32, terminal/light 32, aqua/dark 7, modern/dark 7, retro/dark 7, terminal/dark 7 |
| fill | `--a63-category-fuchsia-subtle-foreground on --a63-category-fuchsia-subtle over --a63-surface-page` | 4.5:1 | 48 | 4.41 | modern/light brand=auto surface=- tint=0% plate | modern/light 19, retro/light 19, aqua/light 5, terminal/light 5 |
| fill | `--a63-category-red-subtle-foreground on --a63-category-red-subtle over --a63-surface-page` | 4.5:1 | 34 | 4.45 | modern/light brand=auto surface=- tint=0% plate | modern/light 12, retro/light 12, aqua/light 5, terminal/light 5 |
| fill | `--a63-category-sky-subtle-foreground on --a63-category-sky-subtle over --a63-surface-page` | 4.5:1 | 104 | 4.29 | modern/light brand=b6 surface=- tint=100% | modern/light 47, retro/light 47, aqua/light 5, terminal/light 5 |
| fill | `--a63-selected-accent-foreground on --a63-selected-accent-background over --a63-surface-page` | 4.5:1 | 30 | 4.43 | modern/light brand=auto surface=- tint=0% plate | aqua/light 15, modern/light 5, retro/light 5, terminal/light 5 |
| fill | `--a63-selected-foreground on --a63-selected-background` | 4.5:1 | 21 | 3.91 | terminal/dark brand=b3 surface=- tint=100% | terminal/dark 21 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-control` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-muted` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-overlay` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-page` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-panel` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=0% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-recessed` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
| step | `--a63-text-secondary / --a63-text-tertiary on --a63-surface-sidebar` | 1.3 | 312 | 0.95 | terminal/light brand=auto surface=- tint=75% plate | terminal/dark 145, aqua/light 51, modern/light 51, retro/light 51, terminal/light 5, aqua/dark 3, modern/dark 3, retro/dark 3 |
