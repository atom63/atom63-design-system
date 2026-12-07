# Run 2026-12-07 ds-properties

First lead-harness run in atom63-design-system, and the first with `HARNESS_LAND=pr`: two test-only items in
`@atom63/styles`, built in parallel panes, reviewed, landed through pull requests with auto-merge.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `scope-props` | nested scopes resolve tokens like the root; replays #412, #315 | #626 | 13 tests, 383 pinned todos (55 shapes) |
| `contrast-invariants` | every role meets its floor across all colour axes; replays #332, #145, #506 | #627 | 13 tests, 11 counterexample causes |

The lead ran every replay on its fix's parent in a throwaway worktree: #412 6 failed, #315 2, #332 1, #145 1,
#506 2, all on assertions. Nothing a person sees changed; no token value changed.

## Decisions

- "tertiary 收窄规则，其他反例先记卡片": tertiary meets 4.5:1 only on the surfaces its role doc promises; the
  other causes go to YZ (card c1).

## What review caught

Codex, read-only, one review and one re-review per pane. scope-props: pins excused a token everywhere (P1), the
only-shrinks guard didn't compare with a baseline, empty values compared equal, the generator never nested a
theme under a theme, and the replays imported fast-check, which the parents lack. contrast-invariants: a surface
that failed to resolve dropped its pairs silently, #145 could pass without measuring the focus ring, the guard
compared counts, #506 had no light-page assertion, and the disabled floor matched `:not([data-disabled])`. Fixed;
the rest is on each pane's Later line.

## What broke

1. **Project MCP prompt.** Each pane stopped first on "New MCP server found in this project: atom63"; the lead
   pressed Esc (continue without it).
2. **Untracked drafts in main.** `run-land` refused: 31 untracked files in the main checkout counted as changes.
   Fixed in the kit (4.16.1, only tracked changes count), pulled into DS (#625).
3. **A replay crashed instead of failing.** #145's file threw at module level on its parent (a missing token).
   Found by the lead's parent run, not by the pane, which had only simulated the parents.
4. **Stale registry evidence.** #621's CI failed after the beta publish recorded new registry smoke on main;
   fixed by rebasing.
5. **A user draft in a pane.** YZ's answer sat unsent in t1f's input box; the lead cleared it before `hc send`
   once YZ had sent the same words to the lead.

## Cost

Codex review tokens: scope-props 89,299 + 77,044; contrast-invariants 90,866 + 103,529 (about 361k). Wall time
from the first pane to the last merge: about 1.5 hours; CI about 12 minutes per PR. The contrast test adds about
60 seconds to the styles tests.

## Changes proposed

- Kit: say in SETUP what to do about a project MCP server (decide once, or start panes with
  `--strict-mcp-config`).
- Kit: the lead runs replays on parents itself; say so in the lead skill, with the worktree recipe (detached
  worktree, `node_modules` links, copy the test file).

---

# 运行记录 2026-12-07 ds-properties

lead-harness 在 atom63-design-system 的第一次运行，也是第一次用 `HARNESS_LAND=pr`：`@atom63/styles` 里两件只加测试的事，在两个 pane 里并行做，review 后走 PR 自动合并。

## 结果

- `scope-props`（#626）：嵌套作用域解析与根一致的 property test，重放 #412、#315。13 个测试，383 个钉住的 todo（55 种形态）。
- `contrast-invariants`（#627）：所有颜色轴组合下每个角色达到对比度下限，重放 #332、#145、#506。13 个测试，11 类反例。
- lead 在每个修复的父提交上跑了重放：#412 失败 6 个，#315 2 个，#332 1 个，#145 1 个，#506 2 个，全是断言失败。界面和 token 值都没变。

## 决定

- “tertiary 收窄规则，其他反例先记卡片”：tertiary 只在角色文档承诺的底色上要求 4.5:1；其余反例交给 YZ（卡片 c1）。

## review 抓到的问题

Codex 只读 review，每个 pane 一次 review 一次复审。scope-props：豁免按整个 token 生效（P1）、只缩减检查没和基线比、空值算相等、没生成主题套主题、重放在父提交上会先报 fast-check 导入错误。contrast-invariants：底色解析失败时静默跳过、#145 可能没测焦点环就通过、只比数量、#506 没单独断言浅色页面、禁用态下限误匹配 `:not([data-disabled])`。都已修，剩下的写在各 pane 的 Later 里。

## 出过的问题

1. 仓库自带 MCP，两个 pane 启动都弹提示，lead 按 Esc 不启用。
2. 主 checkout 有 31 个未跟踪草稿，`run-land` 拒绝。kit 4.16.1 改成只看已跟踪改动，已拉进 DS（#625）。
3. #145 的重放在父提交上直接崩溃而不是断言失败，是 lead 在父提交上实跑才发现的。
4. beta 发布在 main 上更新了 registry 冒烟记录，#621 的 CI 因此失败，变基后通过。
5. YZ 的回答留在 t1f 输入框里没发出，YZ 把同样的话发给 lead 后，lead 清掉草稿再发消息。

## 花费

Codex review 共约 36.1 万 token。从启动 pane 到最后合并约 1.5 小时；每个 PR 的 CI 约 12 分钟。对比度测试让 styles 测试多约 60 秒。

## 提议的改动

- kit：SETUP 说明仓库自带 MCP 时怎么处理（一次性决定，或 pane 用 `--strict-mcp-config` 启动）。
- kit：lead skill 写明重放由 lead 在父提交上实跑，附 worktree 做法。
