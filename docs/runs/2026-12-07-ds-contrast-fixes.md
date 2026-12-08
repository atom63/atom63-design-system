# Run 2026-12-07 ds-contrast-fixes

Second lead-harness run in atom63-design-system, and the first that changed token values: one pane fixed contrast
causes 2, 3, 9 and 11 from `docs/design-system/audits/contrast-invariants.md`, and YZ saw before/after shots before
it landed.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `contrast-fixes` | causes 2, 3, 9, 11 in one PR, shots for YZ | #629 | 41 tests pass, 390 todos; 4 causes removed |

- At default settings two values changed: dark `--a63-border-input` #6e6e6e→#737373 (2.81→3.03:1), light
  `--a63-border-danger` 62%→64% (3.02→3.11:1).
- At high tint, brands b2/b6 and under the plate: the input border, danger border, success and warning accents
  and disabled text darken; terminal dark `secondary` lightens; plate `tertiary` is now a grey one step lighter
  than `secondary` (it was a red darker than `secondary` in terminal).
- The plate generator checks text contrast after the tint mix, so new plates hold the floor too.
- Cause 10 lost its page pair under the plate (fixed by the plate tertiary); its muted pair stays a todo.

## Decisions

- "c1 按建议做, #628 合并": fix 2, 3, 9, 11 in one PR with shots; cause 1 a separate item; the rest stay todo.
- "c2 合并": land after the shots.

## What review caught

Codex, read-only, three rounds. The plate picked text on the page only and fell to 4.03:1 on muted; success
flipped its foreground for tints between 60% and 60.1%; the changeset called 1.35:1 a guarantee; the plate
generator checked text before the tint mix. All fixed.

## What broke

1. **The pane's paths were too narrow.** Cause 11 under the plate needed `plate-palette.mjs`, outside the
   pane's files; the pane stopped (BLOCKED), and the lead allowed it because YZ asked for cause 11 fixed.
2. **No image tool for side-by-side shots.** ImageMagick is not installed; the shots went to YZ as pairs on the
   inbox page.

## Cost

Codex review tokens: 94,539 + 94,539 + 79,055 (about 268k). Pane work about 1 hour; then the wait for YZ; CI
about 12 minutes.

## Changes proposed

- Kit: a pane brief that changes visible values should list the generator scripts that feed them, not only the
  token sources.

---

# 运行记录 2026-12-07 ds-contrast-fixes

lead-harness 在 atom63-design-system 的第二次运行，也是第一次改 token 取值：一个 pane 修 `docs/design-system/audits/contrast-invariants.md` 里第 2、3、9、11 类对比度反例，YZ 看过前后截图后才合并。

## 结果

- `contrast-fixes`（#629）：一个 PR 修了 4 类，测试 41 个通过、390 个 todo。
- 默认设置下只改了两个值：深色输入框边框 #6e6e6e→#737373（2.81→3.03:1），浅色 danger 边框 62%→64%（3.02→3.11:1）。
- tint 很高、brand b2/b6 和 plate 下：输入框边框、danger 边框、success 和 warning 强调色、禁用文字变深；terminal 深色的 secondary 变浅；plate 下 tertiary 改成比 secondary 浅一级的灰（以前在 terminal 里是比 secondary 还深的红）。
- plate 生成器改成混色之后再检查文字对比度，新做的 plate 也不会低于下限。
- 第 10 类在 plate 下 page 那组配对跟着修好了；muted 那组仍是 todo。

## 决定

- “c1 按建议做，#628 合并”：2、3、9、11 做成一个 PR 并给截图；第 1 类单独做；其余留 todo。
- “c2 合并”：看过截图后合并。

## review 抓到的问题

Codex 只读 review 三轮：plate 只按页面底色挑文字色，在 muted 上掉到 4.03:1；tint 在 60% 到 60.1% 之间 success 前景色会翻转；changeset 把 1.35:1 写成保证值；plate 生成器在混色前检查文字。都已修。

## 出过的问题

1. pane 的可改路径太窄：第 11 类在 plate 下要改 `plate-palette.mjs`，pane 停下请示，lead 按 YZ 要修好第 11 类的意思放行。
2. 本机没有 ImageMagick，拼不了左右对比图，截图在 inbox 网页上成对给 YZ 看。

## 花费

Codex review 共约 26.8 万 token。pane 干活约 1 小时，之后等 YZ 看图；CI 约 12 分钟。

## 提议的改动

- kit：会改可见取值的 pane 任务书，要把生成这些值的脚本也列进可改路径，不只列 token 源文件。
