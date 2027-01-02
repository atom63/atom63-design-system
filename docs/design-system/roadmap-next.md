# Atom63 下一阶段路线图（草案）

> 2026-10-09 草案；2026-10-10 起逐条拍板，结论见文末决定记录。上一份路线图 `roadmap.md` 的阶段 A–E 和模板库已于 2026-09-28 完成。
> 依据：本次全面审查（tokens、React、iOS + Figma、pattern 包、工具链与 CI 五个方向），以及调研报告
> [`research/agent-design-system-harness.md`](research/agent-design-system-harness.md)（2026 年 agent 用设计系统格局、AI 视觉漂移度量、设计师认可的 token 架构），
> 以及使用方漂移基线 [`audits/consumer-drift-2026-10-09.md`](audits/consumer-drift-2026-10-09.md)。
>
> **2026-11-24 更新（[ADR 0009](adr/0009-opinionated-open-source-for-ai-products.md)，2026-11-25 YZ 确认）：** 定位改为“为做 AI 产品而生、opinionated、开源的设计系统”。开源采用从“有更好”升为目标之一，和自有产品 dogfood 并行；F5 开源分发提前到和 F1 并行。改动处都标了“2026-11-24”。

## Current state (2026-12-07)

Read this section first; the Chinese sections below are the 2026-10 plan and its history. Where they mention
Figma or iOS, the bullets here win.

- **Goal (YZ, 2026-12-09, replacing "React-first" from 2026-12-07):** an opinionated, open-source design system
  (positioned by ADR 0012 since 2027-01-02, by ADR 0009 before), **platform-agnostic**: one code source of truth holds the design point of
  view (strategy, UX, visuals, motion), and every renderer is a projection of it (ADR 0010). The work is to
  enforce that point of view and to allow no slop. React (`ui-react`) is today's product renderer and Rune a
  conformance renderer, neither of them a source. The AI product patterns (agent, inform, widgets, mdx), the
  `atom63` CLI and MCP server, and the checks that stop an agent from drifting stay in scope. Quality first;
  dogfooded by YZ's own products and adopted as open source.
- **Out of the repo:** Figma (removed 2026-12-05) and `ui-ios` (removed 2026-12-06, #614). iOS stays a later
  roadmap item (DECISIONS.md, 2026-12-07); the iOS CI path filter and nightly run went with it.
- **Done:** the 26-item plan (2026-12-05); the round-2 consumer-gap plan, #607–#611 (2026-12-06): A lint
  (`nearestPublic` fix, raw z/motion/shadow/radius rules, the `atom63-craft-css` bin, autofix), B public layers
  and utilities (`z-*`, `shadow-elevation-*`, `surface-overlay`, `layer-chrome`, `MOTION_SPRING` /
  `MOTION_TRANSITION`, public `control-min-target`, `viewport-height`, `text-tertiary`), C components
  (ContextMenu `anchor="trigger"`, MediaTile action mode, `useActiveHeading`, `useScrollProgress`).
- **Released:** Version Packages #622 merged 2026-12-07.
- **ADR 0010 Phases 4–5 (2026-12-13):** every cross-renderer component has a recipe with golden cells, and
  every spec with behaviour writes it as transitions (19 components, 112 cases in
  `packages/design/generated/transitions.json`). The web runs them in jsdom and Chromium; Rune runs them in
  atom63-rust (`crates/atom63-behavior`) and passes the golden cells of all 47 recipes. `renderers.json` records
  both, and `generated/conformance.json` marks a record stale once the cells or the cases change.
- **Consumer recreation (2026-12-13):** atom63-rust draws the tools.atom63.io editor from the design source, live,
  at rest and in three states (presets closed, a Select popup open, a toast); each sheet differs from the web page
  by 0.16–0.20% of its chrome pixels (atom63-rust `docs/consumer-page.md`). Gaps it still names: Select's option
  geometry and the toast box are native CSS or Sonner's, with no golden values.
- **ADR 0010 Phase 6 (2026-12-14, slices done):** composition policies are data in
  `packages/design/policies/composition.json`, each held by the strongest check it allows
  (`phase-6-composition-policies.md`). 6a policies as data and the `single-primary` lint budget; 6b runtime
  `one-boundary` and `nested-outline` over surfaces (#786 Frame as a well, #789 floating surfaces, #792 one
  signature edge per theme); 6c runtime `accent-cues`, two per template view, all 26 templates within budget
  (#797); 6d `atom63 check` reports every policy and says which ones only a render can hold (#798). The Figma half
  landed as #742. The runtime baseline (`audits/runtime-craft-baseline.json`)
  reached zero on 2026-12-25 (`docs/runs/2026-12-25-runtime-craft-zero.md`), from 151 `one-boundary` and 19
  `nested-outline` findings. Open: atom63-rust re-syncs the cells that change made stale.
- **Holistic review (2026-12-14):** findings and the order of the next work are in [`plan-2026-12-review.md`](./plan-2026-12-review.md); YZ's answers are in `DECISIONS.md`.
- **macOS and Windows habits (2026-12-27):** steps 1 to 3 of the first tier are merged (#1047, #1050, #1054): dialog
  action order, shortcuts, the window frame and an app's menus (`@atom63/ui-react/desktop`) follow the `os` axis. Record and what is next:
  [`docs/runs/2026-12-27-macos-windows-habits.md`](../runs/2026-12-27-macos-windows-habits.md).
- **Today's macOS as a theme (2026-12-28):** `macos`, beside Aqua, with the tools in the window's title bar and a
  full-height sidebar (#1075 and the pull request after it). Record: [`docs/runs/2026-12-28-macos-theme.md`](../runs/2026-12-28-macos-theme.md).
- **Windows 11 as a theme (2026-12-29):** `windows`, beside Retro, which stays Windows 95 and 98. Record:
  [`docs/runs/2026-12-29-windows-theme.md`](../runs/2026-12-29-windows-theme.md).
- **Open:** lead-harness run outcomes and open questions are in "Outcomes and open questions" at the end.

## 已确认的前提

1. **目标排序（2026-11-24 按 ADR 0009 修改）：**
   - 商用级质量：架构、评测和门禁经得起外部审视，开箱即用；
   - 两件事并行：
     - 维护者自己的产品走这套 harness（dogfood）：OS63、website、learn、文档站，四种不同形态的使用方；
     - 开源让社区采用：这个项目也用来向开源社区证明维护者的设计系统能力，所以采用是目标，不再是“有更好”。
   - 原排序是“质量 > 自有产品 > 开源（有更好，不是必须）”。
2. **主要使用方是 agent。** 人在环时（比如快速做原型），会直接用 Tailwind / shadcn 的习惯改样式。
3. **维护者的产品以 React + Vite + Tailwind 为主。** iOS 端倾向 SwiftUI。
4. **平台无关：** 设计意图是唯一源头，各平台按适合自己的方式采用。
5. **Figma 是草稿本。** 代码是唯一源头，Figma 用 system token 快速探索想法。Figma 结构不依赖 Organization 或 Enterprise 才有的功能（Code Connect、extended collections、变量 REST API），每个集合不超过 10 个 mode。
6. **守卫规则：** 凡是会阻塞 CI，或者要发给使用方的检查，都必须带至少一个已知是坏的反例 fixture。这一条已定，见 N7。
7. **定位（2026-11-24，ADR 0009）：** opinionated 的开源设计系统，为做 AI 产品而生，维护者从 token 到组件、AI 产品 pattern（chat、agent runtime、widgets、inform）整条链自己掌控。
   - 差异点是 ownership，不是品牌辨识度，也不是技术栈：Atom63 本身就基于 Tailwind 和 Base UI。
   - opinion 落在 API 和默认值上：每个组件只有一种正确用法，间距、状态、a11y 默认就对，agent 很难用错。
   - 扩展只走 token 层：公开 token 和主题轴（品牌色、radius、density、font、主题 preset），消费方不加组件 variant。2026-11-25 定下，前提是补上公开 token 层、种子色品牌和组件 token 槽，见 [`token-optimization-plan.md`](./token-optimization-plan.md)（T1–T6）。

## 结论先行

1. **架构定位升级：** 从“一套 token、三个渲染端”升级为“一份设计意图、多个适配端”。
   - token 层已经做到；
   - 组件层的意图现在写在 TypeScript 里，而且轴带着很重的 Web 味道（见第一节）。这是下一步的结构性工作。
2. **重心转移：** 从“给 agent 提供上下文”转为“agent 写错时被确定性检查拦住”，并且先在维护者自己的 React + Vite + Tailwind 项目里做到。调研里唯一被实测证明有效的手段就是这个：
   - `@shadcn/lint` 自报的评测：给了 lint 反馈后，五个模型的违规都降到 0；
   - 同期，21 个主流设计系统里有 20 个提供 MCP。检索层已经是标配，算不上差异点。
3. **顺序约束：** 先冻结词汇（语义角色名、组件意图轴），再上门禁。lint 会把现有名字固化下来；Figma 里改名或移集合会断引用。
4. **三处收缩：**
   - Figma 收成草稿本：回到 Primitive → Alias → Semantic 三层，单向同步；
   - iOS 按自己 app 的实际需要拉动，不去追 React 的 70 个组件；
   - ~~shadcn 分发放到最后。~~ 2026-11-24 改为：开源分发提前，和 F1 并行；会锁定名字的部分（`registry:base`、preset 生成器）仍等 F1（ADR 0009）。
5. **质量证明靠什么：** 可复现的评测、能带进别的项目的门禁、真实产品在用。不靠组件数量，也不靠单次 79 比 68 的 vibe 结果。

---

## 一、架构：意图层与适配层

| 层 | 意图（唯一源头） | 现状 | Web 适配 | iOS 适配 | Figma 适配 |
|---|---|---|---|---|---|
| Foundation | DTCG token：值和语义角色 | 已是中立数据，1,603 / 1,669 条由 DTCG 生成 | CSS 变量 + Tailwind theme | 生成 Swift | 变量（草稿本） |
| Component | 组件意图：用途、轴、状态、slot、a11y pattern、共同结果、token slot | 分散在两处：TS contract（69 个，轴带 Web 味）、`cross-renderer-contracts.json`（27 个，已经有 `intent` 字段） | `ui-react`（Base UI + recipe） | 公开的 SwiftUI style 套在原生控件上，外加少量组合视图 | 少量生成组件（可选） |
| Composition | 版式和品味：craft rubric、规则、模板 | rubric 是中立的；模板只有 React 版 | 模板 + registry | 按需写参照实现 | 不做 |
| Harness | 规则表（AGENTS 规则） | 规则本身是中立的，但只在 DS 仓库里执行，而且只管 Web | lint + Tailwind 锁定 + `atom63 check` | Swift 字面值检查 + iOS 版 AGENTS | 可选的 Figma 侧 lint |

**组件层的问题，拿 Button 当例子：**

- React contract（`packages/ui-foundation/src/components/button/button-contract.ts`）有 10 个 variant，混了三类东西：
  - 层级 / 语气：`default`、`primary`、`secondary`、`destructive`；
  - 处理方式：`outline`、`ghost`、`link`、`destructive-outline`；
  - Web 特有的表现：`overlay`、`glass`。
- 尺寸有 11 个，也混进了 Web 特有的 `tile` 和 `icon-*`。
- iOS 映射不了这套轴，于是在 `AtomButton.swift:3-16` 手写了 6 个 variant 和 `compact/regular/large/icon` 四个尺寸，而且没有任何检查。
- `AtomButtonStyle` 是 `private` 的（`AtomButton.swift:170`），原生 `Button` 用不上 Atom 的样式，只能改用 `AtomButton`。

**React 的定位：** React 仍然是参照渲染端，意图先在这里被看见、被验证。这和 `react-first-executable-design-system.md` 的思路一致：Design once, express consistently, implement appropriately。但唯一源头是意图数据，不是 React 代码。

---

## 二、决策点

### N1. 组件意图用什么格式做源头

- **背景：**
  - contract 现在是 `ui-foundation` 里的 TS 文件（`as const` 元组加 `satisfies`）。
  - 跨端生成器用正则读 TS（`generate-cross-renderer-contracts.mjs:84-86`），Badge 已经要靠特例表才能读。
  - iOS 的轴靠手写；`cross-renderer-contracts.json` 是另一份数据，和 TS 是并行的两份。
- **选项：**
  - **A. TS 继续做源头：** 生成器改用 TypeScript 编译器 API 读取，再生成 Swift 枚举。
  - **B. 中立数据做源头：** 用 JSON（或 YAML）加 JSON Schema，从它生成 TS 类型、Swift 枚举、文档页和 agent index；`cross-renderer-contracts.json` 并进同一份数据。
  - **C. 放进 DTCG 的 `$extensions`。**
- **权衡：**
  - A 改动最小，但源头还在一种平台语言里，“平台无关”名不副实。
  - B 的生成链最干净，一份数据管所有端；代价是迁移 69 个 contract。`ui-react` 改为从生成物取类型，调用方不受影响。
  - C 把组件意图塞进 token 文件，DTCG 不是为这个设计的，工具也不认。
- **推荐：B。**
- **意图数据里除了轴、状态和 slot，还要有：**
  - `maturity`：experimental / candidate / stable / deprecated。同一个字段驱动文档徽章、Storybook 标签和 `atom63 check`（使用方不能用 experimental 组件）；
  - 平台 profile 显式继承：比如移动 Web 继承 iOS，差异必须写明。iOS 的取值从数据生成，不再手写；
  - 一组审阅用的 story：把每个角色在各平台的取值并排展示，并能从组件一路追到 token。生成出来的跨平台数据要有人看得见，才审得了。

### N2. 组件的轴怎么定义

- **背景：** 见第一节的 Button。SwiftUI 原生用 role（`.destructive`、`.cancel`）加 button style（prominent、bordered、borderless）来表达按钮。shadcn 的 Button 用 `variant` 值：`default`、`secondary`、`destructive`、`outline`、`ghost`、`link`。agent 对这套写法有很强的先验。
- **选项：**
  - **A. 保留现有 Web 轴：** 在数据里声明每个平台支持哪些值，iOS 只取一个子集。
  - **B. 意图层按语义拆轴，各适配层自己映射：**
    - 意图层拆成 `tone`（neutral / primary / destructive）× `emphasis`（solid / soft / outline / ghost / link）× `size`（sm / md / lg）；
    - React 适配层继续暴露 shadcn 写法的 `variant`，由它映射到意图轴；`glass`、`overlay`、`tile` 这类 Web 特有值，标成平台扩展；
    - Swift 适配层映射到 role 加原生 style。
  - **C. iOS 另起一套轴。**
- **权衡：**
  - A 成本最低，但意图仍然以 Web 为中心。
  - B 同时满足三件事：平台无关、贴近 SwiftUI 的模型、保留 agent 熟悉的 shadcn API。代价是 contract 要重新整理一遍，而且必须在 1.0 之前做完。
  - C 等于放弃单一源头。
- **推荐：B。** 先拿 Button、Badge、Input 这三个轴最复杂的组件试做，验证可行后再推广。
- 尺寸轴把视觉高度和最小点击区域分成两个字段（`visualHeight`、`minHitTarget`），控件标签的字号指向 N13 的字体角色。再配一个不变量测试：每个平台上，点击区域都不小于视觉高度。

### N3. 语义角色怎么命名

- **背景：**
  - 现在用的是 `--a63-action-primary`、`--a63-surface-page`、`--a63-text-secondary` 这类名字，`packages/styles/src/tailwind/theme.css` 再把它们桥接成 `--color-primary` 等。
  - Figma 里没有任何 shadcn 角色名，变量的 codeSyntax 写的是 `var(--a63-…)`。
  - 调研结果：
    - 没有对照研究证明某种命名能提高 agent 的准确率；
    - lint 反馈可以把命名的差别抹平；
    - 生态兼容是实打实的，v0 明确假设项目遵循 shadcn 的 CSS 变量标准。
  - shadcn 的官方集合缺几类东西：状态色（success / warning / info）、表面层级、`destructive-foreground`、选中态。
- **选项：**
  - **A. shadcn 原名，按同样的语法补齐：**
    - 原名有 `background/foreground`、`card`、`popover`、`primary`、`secondary`、`muted`、`accent`、`destructive`、`border`、`input`、`ring`、`chart-1..5`、`sidebar-*`；
    - 补上 `destructive-foreground`、`success`、`warning`、`info`（各带 `-foreground`）、表面层级、`selected`。
  - **B. 保留 a63 命名，只做桥接。**
  - **C. 改用 Material 3 风格。**
- **权衡：**
  - A 让四处用同一套词：人写 Tailwind、设计师在 Figma 里探索、agent 写代码、Swift 的 `Color.atom.primary`。
  - B 不用改，但每个使用方都要面对两套词汇。
  - C 角色最完整，但和 Tailwind / shadcn 生态不通。
- **推荐：A。**
  - 角色名就是意图层的名字；
  - CSS 内部保留 `--a63-` 前缀，避免和使用方自己的变量冲突，同时输出 shadcn 兼容的别名；
  - `accent` 的含义要写清楚，各家对它的理解都不一样；
  - hover、pressed 这些状态留给组件 recipe 处理，不进语义层。

### N4. 1.0 公开哪些个性化轴

- **背景：**
  - 现在有 13 个轴，每多一个轴，视觉基线、iOS 组合和 Figma mode 的成本都会成倍增加。
  - 有 57 个 token 同时随多个轴变化（Figma 同步模型里的 `computed` 项），只能把所有组合预先算出来。另有 183 条跳过记录（99 个 token），原因是字符串类型、媒体查询条件、上下文作用域等，不是多轴依赖。
  - 目标 2 只需要自己产品用得上的轴。
- **选项：**
  - **A. 全部公开。**
  - **B. 公开 mode、brand、radius、density 四个：**
    - brand 支持“输入一个品牌色，自动生成色阶”；
    - aqua、retro、terminal 降级为 preset；
    - 其余轴标 experimental。
  - **C. 只公开 mode 和 brand。**
- **权衡：**
  - A 对 agent 来说自由度最大，漂移机会也最多。
  - B 覆盖了品牌化的核心需求，表面积可控。
  - C 最省事，但 radius 和 density 是常见的品牌化手段。
- **推荐：B。** 同时把 token 轴正交化：每个公开的轴只管它自己那批 token，跨轴的部分用别名串起来，把那 57 个多轴依赖的 token 拆成每个只随一个轴变化。
- **个性化分两类，归属不同：**
  - **独立旋钮**（radius、density、font、type-scale）：属于尺寸这条链，位置在刻度层，作用是给整条刻度做参数化，和颜色链上品牌所在的 Alias 层是同一个位置。现在的代码就是这么实现的：
    - `[data-a63-radius]` 只改 `--radius-multiplier`（0 / 0.5 / 1 / 1.5），整条 `--radius-*` 刻度一起缩放（`tokens/radius.css`）；
    - density 只改 `--a63-space-unit`，控件高度等都从它推导（`contracts/environment.css`、`contracts/control.css`）。
    - type-scale 只改 `--typography-scale`（0.9 / 1 / 1.1 / 1.2），整条字号和行高刻度一起缩放（`tokens/type-scale.css`、`tokens/foundation/typography.css`）。
    - font 的机制不一样，它不是乘数，而是选择：`[data-a63-font]` 把 `--a63-font-app` 指向四个字体族之一（`tokens/font.css`）。这和品牌在 Alias 层“选色相”是同一种动作。
    - window size 不是用户旋钮，而是环境：媒体查询改的是 `2xl`–`5xl` 的展示字号。这些字号同时还乘了 type-scale，所以是同一批 token 上叠了两个轴。CSS 做乘法没有问题，但 Figma 只能预先算好所有组合（4 × 3 = 12 个 mode，超过 Pro 上限）。
  - **尺寸链和颜色链的对应关系：**
    - 颜色：Primitive 色板 → Alias（品牌选色相）→ Semantic（明暗）→ Theme（处理规则）；
    - 尺寸：Scale（旋钮缩放整条刻度）→ Semantic（`radius/control` 取刻度上的哪一档）→ Theme（换一档）。
  - **主题和旋钮不会冲突：** 主题决定“取哪一档”，比如 retro 的 `control-radius` 取 `radius-sm`；旋钮决定“整条刻度多大”。两者相乘：retro 加 round 就是 `radius-sm × 1.5`。`retro.css` 的注释也明确写了：radius 是个性化轴，不是主题常量。
  - **主题**（modern、aqua、retro、terminal）：是一组风格处理的打包。实测四个主题覆盖的大多是组件层 token：
    - aqua 60 条，其中 segment 17、weather 9、surface 8、control 6；
    - retro 44 条，大部分是 segment、weather、control。
    - 只有 terminal 动了 14 个语义色（`text-*`、`border-*`、`action-*`、`surface-*`）。
    - 渐变、光泽、辉光写在 `*.native.css` 里，DTCG 和 Figma 变量都表达不了。
  - **所以主题是第四层，位置在 Semantic 之上：** Primitive → Alias（品牌）→ Semantic（明暗）→ Theme/Component（主题）。
    - 主题默认只覆盖组件层；需要改语义色的主题（如 terminal）放进一张白名单，覆盖的语义 token 按明暗拆开命名，保持“一层只管一个轴”。
    - **判断一个东西归品牌还是归主题：** 品牌决定“用哪些颜色”（身份），主题决定“颜色怎么用”（处理规则）。检验办法是看它和品牌是否正交，也就是能不能套在任意品牌上。
      - terminal 符合这一条：它的语义色不是写死的绿色，而是从品牌色派生出来的，比如 `text-primary: color-mix(in oklch, var(--a63-action-primary) 62%, white)`，表面也混入品牌色。换一个品牌，就得到另一种颜色的磷光屏。
      - 所以 terminal 属于主题层，不该拆成品牌。
    - preset 是“旋钮取值加一个主题”的组合，不新增 token。

### N5. 使用方项目里的门禁做成什么形态

- **背景：**
  - `check:craft` 只在 DS 仓库里跑；
  - `pnpm create:app` 生成的项目只要求 `typecheck` 和 `build` 通过。
  - `@shadcn/lint`（2026-09）的情况：
    - 自称 “agent-first linter for Tailwind design systems”，不要求项目用 shadcn/ui，支持 ESLint 和 Oxlint；
    - 规则有 `no-raw-colors`、`no-arbitrary-values`、`no-unknown-classes`、`no-inline-styles`、`no-restyle`、`require-static-classes`；
    - 厂商自报的评测：150 多次任务，各模型在 lint 反馈下违规都降到 0。
- **选项：**
  - **A. 采用 `@shadcn/lint` 配 Atom63 主题：** Atom63 独有的规则（物理方向、`:focus-visible`、焦点环用 outline）做成一个小的 ESLint 插件；`atom63 check` 只是一层薄壳，统一调用这两样，再加 token 检查。
  - **B. 把 `check:craft` 整套产品化成 `atom63 check`，全部自研。**
  - **C. 只靠 AGENTS 里的规则。**
- **权衡：**
  - A 不重复造轮子，而且有评测数据。风险是它是 0.x 的新项目，能不能加自定义规则还没确认。
  - B 完全可控，但等于重写一个已经存在的工具。
  - C 就是现状，调研表明不够。
- **推荐：A。** 先用第五节的实验验证它和 Atom63 主题配不配得上（已做过一轮试点，结果见第五节：有效，但有四个盲区要补）。验证通过后，把 `atom63 check` 写进 starter 和 AGENTS 的“完成定义”：agent 必须先跑通 check 才算交付。
- **把检查送到 agent 手边：**
  - starter 自带三份 agent hook（Claude、Codex、Cursor），每次 Write/Edit 后对改动的文件跑 `atom63 check`，把结果反馈给 agent，而不是静默自动修复；
  - `postinstall` 时装好 pre-commit：对暂存文件跑 `atom63 check`，再跑 typecheck。
- **`atom63 check` 在 lint 之外再加两条规则：**
  - 未定义的变量：每个 `var(--a63-*)` 都必须能解析到已定义的 token；
  - 命令示例回放：文档和 AGENTS.md 里出现的 `atom63 …` 命令，必须能在 `atom63 manifest` 里找到。

### N6. Tailwind 锁到什么程度

- **背景：** starter 是 `@import 'tailwindcss'` 全量引入，默认调色板、`p-[13px]` 这类任意值都能用。`theme.css` 还把 `b1-50…b6-950` 这些品牌色阶暴露成了 utility。
- **选项：**
  - **A. 完全锁定：** 重置默认调色板，只暴露语义角色，primitive 不进 utility；另外提供一个显式的 open 变体，作为逃生口。
  - **B. 只锁颜色，不锁尺寸。**
  - **C. 不锁，全靠 lint。**
- **权衡：**
  - A 从源头上拿掉体系外的选项。人做原型时还是用 Tailwind 的习惯写，只是选不到体系外的值。
  - B 和 C 依赖 lint 一直开着。
- **推荐：A。** lint 的 `no-raw-colors` 和 `no-unknown-classes` 再兜一层底。试点表明锁定要从 DS 这一侧开始：先把默认加载的 Tailwind 色板改为按需引入，主题只暴露语义角色（见第五节结论四）。

### N7. 守卫与评测

- **已定（守卫）：**
  - 每个门禁都带反例 fixture，再加一个元检查，确认每个 `check:*` 都有反例。反例分两层：先断言每条规则在反例目录里至少报一次；再固定几个具体的坏例子，防止一条规则坏了一半时靠别的反例蒙混过关。反例目录沿用真实的目录结构；
  - 每个检查都报告扫描了多少项，低于下限就失败，防止“什么都没扫到所以通过”；
  - 先修已知会空过的检查：
    - iOS 路径过滤漏掉了 ui-react；
    - 动效检查用的是字符串匹配；
    - iOS conformance 比对的是手抄副本；
    - manifest 的类型和 Figma 集合是推断出来的；
    - `tokenSlots` 没人校验；
    - 逐字节比对在 CRLF 下失效。
- **评测的背景：**
  - vibe 只有 4 个 brief、每个只跑一次。就算四局全胜，单侧 p 也只有 0.0625。
  - 用视觉模型判断两张 UI 哪张更好，准确率约 60%；“易用性”一项接近随机。
  - 同家族的评审模型可能偏向自己生成的结果。
  - Astryx 自己的夜间记录是基线赢 50 次、Astryx 赢 19 次。
- **评测选项：**
  - **A. 保持现有的 vibe。**
  - **B. 拆成两层：**
    - 门禁层：从渲染后的计算样式算确定性的一致性指标，包括 token 遵守率、刻度外的数值、圆角和阴影的种类数、差一点就对齐的元素；
    - 参考层：VLM 评分只作参考。vibe 扩到 15–30 个 brief，每个跑 3–5 次，换用其他模型家族来评审，成对比较时两种顺序都评，报告置信区间。
  - **C. 只用确定性指标。**
- **权衡：**
  - A 的结论在统计上站不住，也撑不起质量证明。
  - B 的成本约为每轮 90–300 次构建，所以要手动或每周跑，不能每晚跑。
  - C 测不到品味。
- **推荐：B。** 评测结果公开，包括 Atom63 输掉的场景。诚实的评测本身就是质量证明。

### N8. iOS 的范围和采用方式

- **背景：** Atom63UI 现在大约有 22 个视图；`AtomButtonStyle` 是私有的；维护者的 iOS 产品倾向 SwiftUI。
- **选项：**
  - **A. 追平 React 的组件数量。**
  - **B. 按自己 app 的需要拉动：**
    - token 走生成；
    - 主要提供公开的 SwiftUI style（ButtonStyle、ToggleStyle、TextFieldStyle 等），套在原生控件上；
    - 外加少量组合视图；
    - 轴由 N1 生成。
  - **C. 冻结 iOS。**
- **权衡：**
  - A 和目标 2 无关，维护成本巨大。
  - B 最符合“按平台合适的方式采用”：原生控件的行为和无障碍能力都白拿。
  - C 浪费了已有的 token 生成和快照基线。
- **推荐：B。** 同时把 harness 带到 Swift：
  - Swift 的字面值检查（现在 craft 规则不扫 Swift）；
  - iOS 版的 AGENTS 规则。

### N9. Figma 草稿本的结构（不依赖高阶套餐）

- **背景：**
  - 现在有 14 个集合，按个性化轴拆分。结果是语义色散落各处：`action/primary` 在 Brand，`action/danger` 在 Mode，`border/control` 在 Theme。
  - Pro 每个集合最多 10 个 mode；Code Connect 要 Organization 及以上；extended collections 只有 Enterprise 能用。
  - Figma 官方 skill 里写的仍是过时的上限（Pro 4、Organization / Enterprise 40）。
  - 改名或跨集合移动变量会断引用。
- **选项：**
  - **A. 保持现状。**
  - **B. 回到 Primitive → Alias → Semantic 三层，每层只承担一个轴：**
    - `Primitive`：调色板和数值刻度（颜色色阶、spacing、radius、字号）。单 mode，不发布，scope 为空。
    - `Alias`：品牌映射，比如 `brand/500` → `blue/500`。mode 为 b1–b6 加自定义品牌，对应 DTCG 里的 `brand-ramp`、`brand-action`。
    - `Semantic`：N3 的角色名（`primary`、`muted-foreground`……）。mode 为 Light / Dark，别名指向 Alias 或 Primitive。
    - 尺寸链和颜色链并列：
      - 刻度集合每个旋钮一个：`Radius`（none / subtle / default / round）、`Spacing`（comfortable / compact）。Figma 变量不能做乘法，所以每个 mode 都存预先算好的整条刻度。
      - `Type` 的 mode 用 window size（md / sm / xs），type-scale 固定为 normal。草稿本里按桌面或手机做设计，比调无障碍字号更常用；type-scale 留在代码里切换。
      - `Font` 单独一个集合，4 个 mode（sans / serif / mono / pixel），值是 STRING 类型的字体族名。只能写单个字体族，取 CSS 字体栈的第一个；这个字体族要在 Figma 里能用。
      - `Semantic Dimension`（`radius/control`、`space/inset`、`control/height`……）单 mode，别名指向刻度集合。
      - 这样在 Figma 里切旋钮，和代码里一样是整条刻度一起变。
    - 品牌 × 模式靠别名链来表达：`Semantic`（按 Light/Dark 解析）→ `Alias`（按品牌解析）→ `Primitive`。Figma 沿链的每一跳都按“使用节点在那个集合选中的 mode”来解析，所以不需要 extended collections。
    - 主题层（见 N4）默认不进草稿本，contract 层（组件原型 token）也不进。理由：
      - 主题覆盖的主要是组件层；
      - 主题 × 明暗放进一个集合，现在就是 8 个 mode，加第五个主题就到了每个集合 10 个 mode 的上限；
      - 渐变、光泽这类处理，Figma 变量本来就表达不了。
    - 要在 Figma 里探索某个主题，就按主题单独生成一份草稿本文件，把主题的语义覆盖直接写进 Semantic 的值里。
    - 像 terminal 这种“从品牌色派生”的主题，Figma 变量表达不了这种混色（composed color 只支持“别名 + 不透明度”），只能预先算好值，每份文件固定一个品牌；如果要同时切换品牌和明暗，mode 会是 7 × 2 = 14 个，超过 Pro 的 10 个上限。
    - 组件只生成少量核心组件，或者干脆不生成。
    - 这也是维护者早期 Figma 文件采用的三层结构（见第三节）。插件的 Import 模式已经在为项目生成类似形状（Palette、Semantic Light/Dark、Brand，变量用 `primary` 这类角色名）；Atom63 自己的模型反而按轴拆成了 14 个集合，这一项是把它收回来。
  - **C. 两层：只要 `Primitive` 和 `Semantic`，品牌不做成 mode。**
- **权衡：**
  - A 对“草稿本”来说太重，设计师也找不到要用的 token。
  - B 是设计师最熟悉的分层，和 Figma 官方参考库 Simple Design System、官方 skill 的推荐一致。一共约 7 个集合，mode 最多的是 Alias（7 个：b1–b6 加自定义），Pro 装得下。
  - C 最轻，但探索品牌时得切换文件。
- **推荐：B。** 既然 Figma 只是草稿本，旧文件不迁移，直接重新生成一个新文件，避开断引用的问题。

### N10. Figma 的同步方向和工具

- **背景：**
  - 现在支持 token-patch 回写，也就是从 Figma 改回代码。
  - Cipher 插件有 Create、Import、构建设计系统三种模式；`@atom63/figma` 另有一条 MCP 同步路径。
  - 插件的主线程、视图和 Figma 适配层都没有测试，lint 允许 36 个警告。
- **选项：**
  - **A. 保持双向同步，插件和 MCP 两条路都留。**
  - **B. 只做单向（代码 → Figma）：**
    - 冻结 token-patch 回写；
    - 引擎只保留一份；对人的入口留插件（不需要高阶套餐，也不依赖 MCP 写入的 beta）；MCP 同步停在现状；
    - 把 Create 的品牌色阶生成器搬到 CLI 或 Web，作为 preset 生成器。
  - **C. 放弃 Figma。**
- **权衡：**
  - A 和“代码是唯一源头”冲突，维护面也最大。
  - B 符合草稿本的定位。在 Figma 里探索出来的东西，这样回到代码：agent 通过 MCP 读设计（只读就够），在代码里实现，再重新同步。
  - C 丢掉了快速探索的能力。
- **推荐：B。**
- **补充（2026-10-20）：** B 和已合并的 [Figma token 同步规范](https://github.com/atom63/atom63-design-system/blob/29a91739/docs/design-system/figma-token-sync-spec.md)（D3：agent 经 MCP 同步，插件是后备）不冲突，两者共用一份引擎 `@atom63/figma`，只是入口按使用者分工：
  - 仓库和 agent 走 CLI 加 MCP（站点模板、本仓库的同步）；没有 agent 的人用插件（Create、Import）。
  - “MCP 同步停在现状”指不做只有 MCP 那边才有的功能：新能力一律先进引擎，两个入口一起得到。
  - F1c 开工前，同步规范照旧有效；F1c 要改集合名、文字样式或组件，就在它的计划里一并更新规范。

### N11. 什么时候做开源分发

- **背景：**
  - shadcn 的 CLI v4 提供 `registry:base`、preset 和 skills。
  - v0 Design Systems 2.0（2026-06）把 shadcn registry 这条路标成了 legacy，改为直接从 GitHub 或 npm 导入。
  - Figma Make 的 kit 走的是 npm 包。
- **选项：**
  - **A. 现在就做。**
  - **B. 等 N1–N6 完成后再做：** 词汇冻结，并且 harness 已经在自有项目里证明过有效。届时提供 `registry:base`、preset 生成器和 Atom63 skill。
  - **C. 不做。**
- **推荐：B。** 这一项主要服务目标 3。（2026-11-24 起“目标 3”即前提 1 里的开源采用，已和 dogfood 并列。）
- **2026-11-24 改为分两步（ADR 0009）：**
  - **F5a，现在开始，和 F1 并行：** 不锁名字的部分。
    - registry 除了模板和 block，也提供组件源码，先放 `stable`、`candidate` 的组件；拷贝出去的源码标明来自哪个 Atom63 版本；
    - 文档站发布 `llms.txt`，和 `atom63` CLI 用同一份生成的索引；
    - 发布一份给使用方的 `AGENTS.md`，和 starter 里的保持同步；
    - 文档首页用几行话写清定位，不另做面向大众的宣传站。
  - **F5b，F1 冻结词汇之后：** `registry:base`、preset 生成器、Atom63 skill。

### N12. pattern 包怎么定位（inform、agent、widgets、mdx）

- **背景：** 这四个包已经以 beta 发布，唯一的使用方是 atom63-vite。widgets 里有大约 14 处写死的 atom63.io / portfolio 引用。
- **选项：**
  - **A. 全部进 1.0。**
  - **B. 继续保持 beta，作为 patterns，不进稳定承诺。** widgets 在去掉作品集耦合之前不再扩展。
  - **C. 移回 atom63-vite。**
- **推荐：B。** pattern 包的组件在意图数据里标 `maturity`（见 N1），beta 状态由数据表达，而不只靠包的版本号。

### N13. 字体用什么角色命名

- **背景：**
  - 现在 Web 用的是尺寸档位名 `typography-xs` 到 `5xl`。iOS 没有从 token 取字体，而是在各个视图里直接挑系统字体样式：`.footnote` 14 处、`.subheadline` 12 处、`.headline` 3 处，等等。两端之间没有共同的字体意图。
  - 早期的 Figma 文件（见第三节）用的是 Apple HIG 的字体角色：large-title、title-1/2/3、headline、body、callout、subhead、footnote、caption-1/2，每个角色还有 `-strong` 变体。这些角色由 `responsive` 集合按 desktop / tablet / mobile 切换字号。
- **选项：**
  - **A. 保持尺寸档位名。**
  - **B. 角色名做语义层，尺寸档位退到 primitive 层：**
    - Web：角色映射到响应式字号，提供 `text-body`、`text-title-1` 这类 utility；
    - iOS：角色直接映射到 `Font.TextStyle`（`.largeTitle`、`.title`、`.title2`、`.body`……）；
    - Figma：角色就是 text style。
  - **C. 两套都公开，不分层。**
- **权衡：**
  - A 改动最小，但 iOS 永远对不上。
  - B 是“设计意图是唯一源头”在字体上最直接的体现：
    - iOS 白拿 Dynamic Type，在 iOS 上 type-scale 旋钮由系统设置代替；
    - Figma 的 text style 名和代码里的名字一致；
    - 代价是 agent 习惯写 `text-sm`、`text-lg`。这一点用 lint 引导：尺寸档位在 utility 里保留，但语义层优先。
  - C 等于给 agent 两条路，本身就是漂移来源。
- **推荐：B。** 和 N3 一起做，这样词汇只需要冻结一次。
- 每个字体角色记录对应的 iOS 原生 text style 和 Dynamic Type 策略：`system`（跟随系统）、`bounded`（限制放大幅度，适合 widget 这类固定尺寸的容器）或 `fixed`。
- 晋升规则：探索阶段允许用 `text-sm` 这类档位，定稿的代码必须用角色名，以后由 lint 检查。

### N14. 图标怎么命名

- **背景：** ui-react 直接依赖 `lucide-react`，组件和使用方都直接 import lucide 的图标；iOS 端用的是 SF Symbols。两端没有共同的图标意图。
- **选项：**
  - **A. 保持直接用 lucide。**
  - **B. 语义图标注册表：** 图标按概念命名（`close`、`search`、`settings`……），名字放进意图数据；Web 映射到 lucide，iOS 映射到 SF Symbols；使用方不能直接 import 图标库，由 `atom63 check` 检查。
  - **C. 自绘一套图标。**
- **权衡：**
  - A 最省事，但图标会在两端各自漂移，换图标库时要改所有调用点。
  - B 和字体角色（N13）是同一个思路，代价是维护一张映射表。
  - C 成本最高，和目标不符。
- **推荐：B。** 先覆盖组件内部用到的图标，再扩展到常用的产品图标。

### N15. 拆分遗留中需要拍板的事项

DS 从 atom63-vite 拆出来之后，机械性的残留已经由两个清理 PR 处理掉（本仓库一个，私有的 atom63-vite 一个）。下面四项需要先做决定；涉及私有仓库的部分只写概括。

**N15a. “使用方证据”现在指什么**
- **背景：** `beta-release-notes.md`、`benchmark-parity-source.json`（以及生成的 `benchmark-parity.md`）、`visual-qa-matrix.json` 引用的 4 个 atom63-vite 检查（`check:fixture-published-ds`、`check:website-ds-resolution`、`check:website-published-ds`、`A63_USE_PUBLISHED_DS`）已经不存在。发布说明里还写着“mdx、agent、widgets 不在首批发布”“atom63-vite 默认仍用工作区包”。
- **选项：** A. 改为引用本仓库的 `check:ds-pack-smoke`、`check:ds-registry-smoke`、`check:starter`；B. 以 F2 之后使用方项目里的 `atom63 check` 结果作为证据；C. 删掉这类证据。
- **推荐：A，F2 完成后补上 B。** 先让文档不再引用不存在的东西，再用真实使用方的门禁结果补强。

**N15b. 两个脚手架**
- **背景：** atom63-vite 里还有一个更早的私有脚手架。它生成的项目把 `@atom63` 作用域指向 GitHub Packages，于是装不上发布在 npmjs 的 DS 包；改回 npmjs，又会装不上它依赖的几个从未发布到 npmjs 的内部包。本仓库的 `@atom63/create` 做的是同一件事。
- **选项：** A. 退役旧脚手架，统一用 `@atom63/create`；B. 两个都留，修旧脚手架的依赖；C. 反过来退役 `@atom63/create`。
- **推荐：A。** `@atom63/create` 已经有 CI 里的 `check:starter`，而且是 F2 里 harness 的落点。

**N15c. 只在 GitHub Packages 的包**
- **背景：** atom63-vite 里有几个内部包既没有标 `private`，也不在 npmjs 上（发布目标是 GitHub Packages）。其中一个和本仓库的 private 包 `@atom63/brand` 同名，代码已经分叉。
- **选项：** A. 全部标 `private`，只在工作区内使用；B. 保留 GitHub Packages 发布；C. 发布到 npmjs。
- **推荐：A。** 目前没有外部使用方；同名的 `@atom63/brand` 两边都只在内部用。

**N15d. OS63 兼容别名和 atom63-vite 里与 DS 重复的工具**
- **背景：** `@atom63/styles` 的 `src/os/macos.css`、`windows.css` 带着 OS63 专用的旧变量名（`--os-window-*`、`--os-launcher-*`）。atom63-vite 仍在用这些旧名字，`--a63-os-*` 一处也没用。私有仓库里还有几套和本仓库重复的工具（harness 注册表、vibe test、fixture 应用、inform 的 stories），以及两个实际没扫到任何内容的设计系统检查。
- **选项：** A. 先让 atom63-vite 迁移到新名字，再在一个 breaking beta 里删别名；同时删掉重复的工具，那两个检查由 F2 的使用方检查取代；B. 保持现状。
- **推荐：A。** 别名删除排在 F1 冻结词汇之后，和其他破坏性改动一起发布。

---

## 三、早期 Figma 文件的取舍（Design System - A63）

来源：维护者早期的一个私有 Figma 文件。2026-10-09 只读检查过它的变量和样式。

**它的结构：** 4 个集合，就是 Primitive → Alias → Semantic 三层，再加一个响应式集合。

| 集合 | mode | 内容 |
|---|---|---|
| `primitives`（172 个） | 1 | 黑白透明度阶、Radix 风格的 12 档灰（light 和 dark 各一套）、spacing / sizes / container、动效时长和缓动、断点、设备宽度、字体族 |
| `abstractions`（134 个） | 1 | 共 134 个，主要有：`surface/light|dark/1–12` 别名到灰阶；`accent/primary` 和状态色；`rounded/*`；`duration/*`；`zLayer/*`；按断点拆开的字号 |
| `semantics`（45 个） | Light / Dark | `shadcn/*` 36 个角色（含 success / warning / info，sidebar 角色别名到其他语义角色）、`backplate/1–4`、`theme/isDark` |
| `responsive`（23 个） | desktop / tablet / mobile | 11 个字体角色的字号和行高，外加 `viewport/screen` |

另外还有 22 个 text style（HIG 字体角色）、12 个 effect style（`shadow/0–6`、`blur/1–4`、`backdrop-blur/1`），以及 43 个 paint style。

**拿过来的（只取符合现在方向的）：**

1. **HIG 字体角色加响应式集合：** 见 N13，这一项对平台无关最有价值。草稿本的 `Type` 集合（N9）照这个形状生成：角色是 text style，按 window size 切换字号。
2. **shadcn 角色加同语法的状态色（`success`、`warning`、`info`）：** 见 N3，和调研建议补的那几项一致。
3. **分层本身：** 它已经是 Primitive → Alias → Semantic 三层，N9 就是在这个基础上，给 Alias 层加上品牌 mode。

其余内容（具体取值、paint style、`backplate`、动效刻度、z-layer 等）不跟进。现在的 DTCG 源头里已经有各自的版本，需要时以代码为准。

---

## 四、阶段安排

| 阶段 | 内容 | 主要服务的目标 | 依赖 |
|---|---|---|---|
| **F0 前置清理** | Windows 兼容（`.gitattributes`、pnpm 子进程）、发布积压（Version PR #89、`latest` 标签、`@atom63/figma` 的发布状态）、CI 漏洞、拆分遗留（机械部分已有两个清理 PR，其余见 N15） | 2 | 无 |
| **F1 冻结意图** | N1–N4、N13、N14：组件意图迁到中立数据、轴按语义重整、角色名、轴收窄和正交化；一套主题 API | 1、2 | F0 |
| **F5 开源分发**（2026-11-24 提前） | N11、N12：F5a 现在开始（registry 提供组件源码、`llms.txt`、使用方 `AGENTS.md`、文档首页写定位）；F5b 在 F1 之后（`registry:base`、preset 生成器、skill） | 3 | F5a：F0；F5b：F1 |
| **F2 harness 进自有项目** | N5–N7：lint 加 Tailwind 锁定，`atom63 check` 写进 starter 和完成定义；反例 fixture 规则；评测拆成两层 | 2、1 | F1（第五节的实验已做过一轮试点） |
| **F3 iOS 按需** | N8 | 2 | F1 |
| **F4 Figma 草稿本** | N9、N10 | 1 | F1 |

F1 和 F5a 并行（2026-11-24 起，ADR 0009）；F3 和 F4 互相独立，也可以并行。原顺序是 F5 排在 F1、F2 之后。

F1 的实施方案（拆成哪些 PR、怎么验证、按什么顺序）见 [`f1-plan.md`](./f1-plan.md)。

## 五、最便宜的第一步：验证实验

在一个自有的 React + Vite + Tailwind 产品仓库里做（没有合适的，就用 `pnpm create:app` 生成一个）：

1. 接入 `@shadcn/lint`，配上 Atom63 主题；Tailwind 换成锁定版主题。
2. 准备一组固定任务（8–10 个真实需求），让 agent 分别在开 lint 和关 lint 两种条件下完成。
3. 记录：违规数、修正轮数、token 消耗；再把截图按 craft rubric 评一下，只作参考。

这一个实验同时回答四个问题：
- `@shadcn/lint` 能不能识别 Atom63 的主题，能不能加自定义规则（N5）？
- 锁定 Tailwind 会不会妨碍人做原型（N6）？
- harness 对目标 2 实际有多大用？
- 目标 1 的第一份可复现证据。

这是一次性的实验，跑在词汇冻结之前也没关系，不会把名字固化下来。

### 试点结果（2026-10-10）

在维护者私有仓库的作品集网站上做了一轮。和上面的设计相比做了调整：没有让 agent 从零做新需求，而是修存量代码，因为漂移基线已经说明存量才是问题所在。私有仓库的文件名不在这里展开。

- **工具：** `@shadcn/lint` 0.2.0（读的是站点自己的 Tailwind 主题），加上本仓库的 craft 规则和 `dark:` 检查，组合成一个 `atom63 check` 原型。全站 409 个文件跑一遍约 11 秒。
- **范围：** 8 个问题最多、覆盖各类规则的文件，共 313 个问题。一个 coding agent 按“改一轮、跑一次检查”的循环修复，不允许关掉规则。
- **结果：**
  - 313 → 228（−27%）；扣除两个只能靠改 DS 解决的文件，是 174 → 89（−49%）；
  - 阴影焦点环 12 → 0，行内样式 11 → 1，任意值 30 → 8；字面颜色和 `dark:` 基本没动，几乎全部卡在 DS 缺 token；
  - 检查跑了 5 次（2 轮修改），约 30 万 token、111 次工具调用、16.5 分钟；
  - 前后 18 屏截图零差异（唯一的差异是时钟表针），类型检查通过，修复已经单独提了 PR。
- **结论一：lint 反馈对机械性的漂移有效，两轮就能清掉，** 和 `@shadcn/lint` 的评测一致。
- **结论二：清不掉的部分是一份来自真实使用的 DS 缺口清单，作为 N2、N3、N13 的输入：**
  - 状态色、分类色缺“浅色 tint 底 + 前景色”这一组 token；slate、gray、zinc、stone 这类中性色调没有 token；amber 前景色和 warning 角色不是同一个色相；
  - 缺一个固定深色的中性表面 token（媒体区域用）；
  - 字号刻度缺 11px，HIG 角色里的 `caption-2` 正好是 11px（N13）；
  - 组件缺 variant：Skeleton 和 Badge 的 on-media 版和胶囊形、贴边的 Sheet、无内边距的 Dialog、“胶囊形、文字用主色”的次要 Button、Frame 的紧凑间距和标题/描述尺寸。
- **结论三：`@shadcn/lint` 有四个盲区，`atom63 check` 要补（N5）：**
  - 普通对象里的类名字符串看不见，要靠 craft 的正则扫描补；
  - `bg-(--var)` 写法绕过颜色检查，连 `bg-(--color-red-500)` 都能通过，需要一条“只允许引用语义 token”的规则；
  - 组件自带 CSS 里定义的类名会被误报成未知类名；
  - 在应用的 CSS 里另外声明 `@theme` 颜色，会让大量合法的语义类被误报，机制很脆弱。
- **结论四：锁定 Tailwind 主题要从 DS 这一侧做起（N6）。** `@atom63/styles` 默认就加载完整的 Tailwind 色板（`tokens/foundation/palette.css`），公开的 Tailwind 主题里还声明了 300 多个 primitive 颜色，所以 `bg-b1-500` 这类写法在 lint 看来是合法 token。要先把色板改为按需引入，再让主题只暴露语义角色。只在使用方这一侧锁，不会带来新的 lint 信号，只会让页面在代码修好之前先坏掉。
- **结论五：相当一部分漂移出现在死代码里**（字面颜色最多的那个函数没有任何地方调用），漂移数字有虚高；harness 可以顺带标出没被引用的导出。

## 六、证据质量与缺口

- 领域的横向数据大多来自同一位审计者的 2026-07 快照：Kaelig Deloumeau-Prigent 的 State of AI in Design Systems。
- `@shadcn/lint` 的效果是厂商自报的，每个模型只跑了一次，而且只在 shadcn 词汇内部测过。
- VLM 评审可靠性的研究，用的是上一代模型。
- 没有任何研究直接比较过不同 token 命名对 agent 准确率的影响。
- DTCG resolver 的工具支持很薄：Style Dictionary 不支持，Terrazzo 的文档前后说法不一，Figma 原生导入只能按 mode 逐个处理。所以自研的生成器要保留，但不再扩张。

## 决定记录

| 决定 | 推荐 | 结论 |
|---|---|---|
| N1 组件意图格式 | B：中立数据加 Schema | B（2026-10-10 确认） |
| N2 组件轴 | B：语义轴，各适配层映射 | B（2026-10-10 确认） |
| N3 语义角色命名 | A：shadcn 原名加同语法扩展 | A（2026-10-10 确认） |
| N4 公开的轴 | B：mode、brand、radius、density | B（2026-10-10 确认） |
| N5 使用方门禁 | A：`@shadcn/lint` 加 Atom63 规则，先做实验 | 改为自研：`@atom63/eslint-plugin` 加 `atom63 check` 命令，starter 带 agent hook 和 pre-commit（2026-12-08，见 DECISIONS.md） |
| N6 Tailwind 锁定 | A：完全锁定，留显式逃生口 | A（2026-12-08）；颜色以外的命名空间暂不锁（2026-12-09） |
| N7 评测 | B：两层评测，结果公开 | B，先做门禁层（2026-12-08） |
| N8 iOS | B：按需拉动，公开 style | B（2026-10-20 确认） |
| N9 Figma 结构 | B：Primitive → Alias → Semantic 三层，重新生成 | B（2026-10-10 确认） |
| N10 Figma 同步 | B：单向，引擎只留一份 | B（2026-10-10 确认；2026-10-20 补充入口分工） |
| N11 开源分发 | B：F1 和 F2 之后 | B（2026-10-10 确认）；2026-11-24 由 ADR 0009 取代：F5a 和 F1 并行，F5b 在 F1 之后（2026-11-25 YZ 确认） |
| N12 pattern 包 | B：保持 beta | B（2026-12-08） |
| N13 字体角色 | B：HIG 字体角色做语义层 | B（2026-10-10 确认） |
| N14 图标命名 | B：语义图标注册表 | B（2026-12-08） |
| N15a 使用方证据 | A，F2 后补 B | A，F2 后补 B（2026-12-08） |
| N15b 两个脚手架 | A：统一用 `@atom63/create` | A（2026-12-08） |
| N15c GitHub Packages 包 | A：标 private | A（2026-12-08） |
| N15d OS63 别名与重复工具 | A：迁移后删除 | A（2026-12-08） |

## Outcomes and open questions (lead-harness runs)

- 2026-12-07, run `ds-properties`: nested-scope property tests and replays of #412 and #315 (#626); exhaustive
  contrast invariants and replays of #332, #145 and #506 (#627). Each replay fails on its fix's parent.
- 2026-12-07, run `ds-contrast-fixes` (#629): contrast causes 2 (input border), 3 (danger border, success and
  warning accents on muted), 9 (disabled text) and 11 (secondary/tertiary step) fixed across every tint, brand and
  plate; cause 10 lost its page pair under the plate. At default settings only the dark input border
  (#6e6e6e→#737373) and the light danger border (62%→64%) changed.
- 2026-12-07, run `ds-hover-plates` (#632): cause 1 fixed. The hover/selection plate keeps its brand tint with a
  clamped lightness; a new `--a63-surface-sidebar-selected`; a state-separation invariant (OKLab ΔL ≥ 0.015
  between a state fill and its host). Visible at defaults: the light sidebar selection is now lighter than the
  sidebar, terminal dark highlights sit below the page. 12 pairs no component draws on the plates are unpaired.
- Open: causes 12 (modern dark b6 n6 tint ≥ 57%: menu highlight ~1.00:1 against its popup; a dark-menu flip leaked
  into nested themes) and 13 (light wallpaper-plate danger border 2.95:1), accepted by YZ and pinned.
- 2026-12-08, run `ds-figma-tokens` (#645): `apps/figma-plugin`, a one-way sync of the tokens to Figma local
  variables and styles through `use_figma`, in seven scripts under the 50000-character limit. Seven collections
  (primitives 625, brand 15 × 6 modes, semantics 140 × Light/Dark, density 16, radius 15 × 4, typography 95 × 3,
  motion 23), 7 effect styles, 14 text styles. Run in a Professional scratch file: sync, then compare all same; one
  changed primitive shows as exactly one update.
- Open (Figma): 9 brand-dependent semantics (`a63-choice-card-checked-*`, `a63-selected-accent-background`,
  `a63-chart-2`…`5`) hold the b1 value; typography's default mode is xs (the CSS default), not desktop; theme and
  reduced motion have no modes; extending an existing collection doesn't move its default mode; effect shadows and
  text-style letter spacing aren't compared with CSS; no plugin window yet.
- 2026-12-08, run `ds-color-names` (#649): brand ramps b1–b6 → blue, orange, green, pink, violet, rose; neutral
  ramps n1–n6 → gray, mauve, slate, sage, olive, sand; primitives `--color-brand-<name>-*` and
  `--color-surface-<name>-*`. Values unchanged. Stored settings map old ids through `withColorNames`. vite (#574),
  learn (#40), tools and creative moved; the Figma file renamed its variables in place (ids kept).
- 2026-12-08, run `ds-color-aliases`: the one-release aliases (old attribute values, primitives and utilities)
  removed; `withColorNames` stays for stored settings.
- 2026-12-08, run `ds-atom63-check` (#655): N5. `atom63 check` (lint, stylesheet craft rules, undefined tokens,
  `atom63` commands in Markdown) and `atom63 hook`; starters run it from Claude Code, Codex and Cursor hooks and a
  pre-commit hook. Open: Codex and Cursor hooks unproven in the real tools; N6 waits for nested-scopes.
- 2026-12-09, run `ds-tailwind-lock` (#659): N6. The Tailwind theme exposes semantic colour roles only; the palette
  is no longer loaded by default; `@atom63/styles/tailwind/open` is the opt-in escape hatch. Root rendering
  unchanged. Breaking for consumers using primitive colour classes; atom63-vite migrates before the next beta.
- Open: causes 4–8 and 10 (3.9–4.47:1) stay `it.todo` in the contrast invariant test.
- 2026-12-08, run `ds-nested-scopes`: nested scopes resolve like the root. Baseline 382 → 6 entries (C6, a theme
  re-entered through another, waits for `@scope`). Root output unchanged except the iOS / phone switch thumb (C1)
  and aqua's light menu highlight token (C5, same rendered value). A `:root` override no longer reaches into a
  nested theme or colour scope (ADR 0009 amended). Audit: `audits/scope-invariants.md`.
