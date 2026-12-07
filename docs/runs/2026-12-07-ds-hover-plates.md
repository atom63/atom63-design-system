# Run 2026-12-07 ds-hover-plates

Third lead-harness run in atom63-design-system: contrast cause 1, text and borders on the hover and selection
plates (worst 1.48:1). One pane, two phases: rendered options for YZ to pick, then the fix, with before/after shots
before landing.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `hover-plates` | cause 1, in the look YZ picked (B2) | #632 | every drawn pair on the plates holds; cause 1 out of `CAUSES` |

- The plate keeps its tint toward the brand; its OKLCH lightness is clamped (light ≥ 0.94, dark ≤ 0.32, terminal
  dark 0.04 below the page). Under a wallpaper plate it follows the plate's page (−0.03 light, −0.06 dark).
- New token `--a63-surface-sidebar-selected`; new invariant: a state fill differs from its host by OKLab ΔL ≥ 0.015
  (main sits at 0.017–0.021 at defaults, so 0.03 would fail main).
- Visible at defaults: the light sidebar selection is lighter than the sidebar (was darker); terminal dark menu
  highlights and sidebar selection are near black (were grey); light hover a touch lighter, dark a touch darker;
  outline button hover stronger.
- 12 pairs no component draws on the plates are unpaired; CopyButton's success check is drawn there, so its 2
  pairs stay measured and hold.
- Accepted regressions, pinned: cause 12 (modern dark b6 n6 tint ≥ 57%, menu highlight ~1.00:1 against its popup)
  and cause 13 (light wallpaper-plate danger border 2.95:1, was 3.02).

## Decisions

- "c3 选 B2，那 14 组不测，outline 按钮 hover 底色一起修": B2, unpair the undrawn pairs (12, not 14, see above),
  fix the dark outline hover fill too.
- "c4 合并，12 和 13 接受": land with causes 12 and 13 pinned.

## What review caught

Codex, read-only, one review and one re-review. Review: the clamp made the state cue vanish where the plate meets
a host of the same lightness (light sidebar 1.003:1, terminal dark menu 1.017:1); the scan had missed CopyButton's
success check on the ghost hover plate; the terminal outline rest and hover were 1.039:1 apart. Re-review: the
first three fixed; two new P2 were the pinned trade-offs (causes 12 and 13), which went to YZ; the changeset
overstated coverage (fixed).

## What broke

1. **The pane's paths grew three times.** The sidebar selection needed `sidebar.css`; the new tokens needed the
   nested-scope baseline (same terminal leak class as 26 pinned entries); the eslint plugin's generated token list.
   Each was a `BLOCKED` the lead answered.
2. **The pane was interrupted mid-edit** (a Claude Code update notice at the same moment); the lead sent it on.
3. **A suggested reply sat in the pane's input box** twice ("yes, edit both files, then READY"); it was Claude
   Code's prompt suggestion, never sent. The lead answered with `hc send` instead.
4. **A dark-menu flip leaked into nested themes**, so the pane dropped it and pinned cause 12.
5. **Chrome dropped the hue** of `oklch(from var(…) … c h)` when the source was a single var; the pane switched to
   `oklab(from … a b)`.

## Cost

Codex review tokens: 153,472 + 120,189 (about 274k). Pane work about 2.5 hours over four rounds, plus two waits
for YZ.

## Changes proposed

- Kit: a pane brief for a token change should list the scope baseline and the generated token lists (eslint
  plugin, agent index) as owned paths from the start.
- Kit: say in the lead skill that grey text in a pane's input box can be Claude Code's suggestion, not the user's
  draft.

---

# 运行记录 2026-12-07 ds-hover-plates

lead-harness 在 atom63-design-system 的第三次运行：对比度第 1 类，hover 和选中底板上的文字和边框（最差 1.48:1）。一个 pane 分两段：先渲染方案给 YZ 选，再按选定的做，合并前给 YZ 看前后截图。

## 结果

- `hover-plates`（#632）：按 YZ 选的 B2 修好第 1 类，底板上实际画出的组合全部达标。
- 底板保留品牌色调，明度被卡住（浅色 ≥ 0.94，深色 ≤ 0.32，terminal 深色比页面再暗 0.04）。壁纸 plate 下跟着 plate 的页面色走（浅色 −0.03，深色 −0.06）。
- 新 token `--a63-surface-sidebar-selected`；新不变量：状态底色和宿主的 OKLab 明度差 ≥ 0.015（main 默认就在 0.017–0.021，0.03 会让 main 失败）。
- 默认设置下看得出的变化：浅色侧边栏选中行比侧边栏亮（以前暗）；terminal 深色的菜单高亮和侧边栏选中接近黑色（以前是灰）；浅色 hover 略亮、深色略暗；outline 按钮 hover 更明显。
- 没有组件画在底板上的 12 组配对不再测；CopyButton 的绿色对勾画在底板上，success 那 2 组继续测，达标。
- 接受并钉住的退步：第 12 类（modern 深色 b6 n6 tint ≥ 57% 时菜单高亮对弹层约 1.00:1），第 13 类（浅色壁纸 plate 下危险边框 2.95:1，原来 3.02）。

## 决定

- “c3 选 B2，那 14 组不测，outline 按钮 hover 底色一起修”：B2；不测没人画的组合（最后是 12 组，原因见上）；深色 outline hover 底色一起修。
- “c4 合并，12 和 13 接受”：合并，第 12、13 类钉住。

## review 抓到的问题

Codex 只读 review 一次、复审一次。review：底板卡住明度后，和明度相同的宿主分不开（浅色侧边栏 1.003:1，terminal 深色菜单 1.017:1）；扫描漏了 CopyButton 画在 ghost hover 底板上的绿色对勾；terminal outline 静止和 hover 只差 1.039:1。复审：前三条已修；新的两个 P2 就是钉住的取舍（第 12、13 类），交 YZ 决定；changeset 写过头了，已改。

## 出过的问题

1. pane 的可改路径扩了三次：侧边栏选中要改 `sidebar.css`；新 token 要改嵌套作用域基线（和已钉住的 26 条是同一类泄漏）；eslint 插件的生成 token 列表。每次都是 `BLOCKED`，lead 放行。
2. pane 改到一半被打断（同时出现 Claude Code 更新提示），lead 让它继续。
3. pane 输入框里两次出现一句没发出的回复（“yes, edit both files, then READY”），是 Claude Code 的自动建议，不是用户写的；lead 用 `hc send` 自己回复。
4. 深色菜单“比弹层更暗”的做法会泄漏进嵌套主题，pane 放弃，钉成第 12 类。
5. 来源是单个 var 时，Chrome 会把 `oklch(from var(…) … c h)` 的色相丢掉；pane 改用 `oklab(from … a b)`。

## 花费

Codex review 共约 27.4 万 token。pane 干活约 2.5 小时、四轮，另外等了 YZ 两次。

## 提议的改动

- kit：改 token 的 pane 任务书，一开始就把嵌套作用域基线和生成的 token 列表（eslint 插件、agent 索引）列进可改路径。
- kit：lead skill 写明 pane 输入框里的灰字可能是 Claude Code 的自动建议，不是用户的草稿。
