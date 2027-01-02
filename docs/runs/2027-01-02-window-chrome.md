# One rule for the grounds and lines of a window (2027-01-02)

YZ on the OS63 windows: 「比如finder setting这些窗口的chrome，分为title bar，topbar，sidebar，main等等，这些chrome之间的颜色关系和border的关系要细致优化一些，目前出现chorme之间既有border也有没有border的情况」.

## Outcome

A `Window` has two grounds and one line, in every theme, mode and system:

- **Two grounds.** What the window shows lies on `--a63-surface-document`, the way around it on `--a63-surface-sidebar`. On
  Windows the title bar, menus and tool rows lie on the sidebar's ground too, which is Microsoft's base and content layers
  ([layering](https://learn.microsoft.com/en-au/windows/apps/design/signature-experiences/layering)). On macOS the sidebar runs
  the height of the window and the bar stands over the content, so the bar takes the content's ground.
- **One line.** Every seam is a hairline in `--a63-border-subtle`, also under a plain title bar and over the sidebar on Windows.
- **One exception.** Retro and Terminal fill the title bar with a strong colour. The fill is the edge, so no line sits directly
  under it; it comes back under a menu row, or when the window goes behind another and the bar loses its fill.

Before, Modern and Aqua had no step between sidebar and page in dark mode while light had one, a plain title bar had no line, and
the toolbar's line was another colour than the apps' own.

## Choices of the agent, told to YZ

- File Explorer's navigation pane lies on the base ground. In real Explorer it shares the white of the files; here every window
  follows one rule.
- macOS draws no line beside the sidebar (#1155 made that one ours) and often none under a plain title.
- `--a63-surface-sidebar` in dark mode is the panel, as shadcn's dark sidebar is, so a `Sidebar` outside a window changes as well.

## So that it does not come back

YZ: 「这个修复是否需要做成skill 避免再次方式？」 No skill: a skill has to be remembered, a check fails by itself.

- `window.browser.test.tsx` measures the grounds and lines of `Window` in every theme, mode and system.
- The `window` rule of `atom63 optical` measures the apps. On OS63 before this work it found 140 misses in ten looks; on the
  build that follows the rule it finds none in twenty. OS63 runs it in CI once it takes the next beta.
- Agents read the rule as `window-grounds` (`atom63 rules`, `AGENTS.md`).

## Gotchas

- The lines are found by adjacency (`title-bar + body`), so an empty element between the two puts the line back under a filled bar.
- Aqua's dark panel and muted surfaces are a step apart, so a search field on the sidebar vanished; it takes the deep well there.
- A theme's texture belongs to the content's ground. Aqua's stripes first stayed on the Windows bars while the content went flat.
  An app pane that lies over others paints the ground and the texture; any other pane stays clear.

## Shipped

YZ chose 「发 beta，OS63 上线」 (2027-01-02). The beta (#1158: styles beta.65, ui-react beta.84, cli beta.53) is on npm, and OS63
dropped its own grounds, tints and borders in atom63/os63#61, live on os.atom63.io the same day.

## Open

- The `window` rule took the track of a classic scrollbar for a pane (#1170). OS63 lists the two findings in `WAITING` until it
  takes the next `@atom63/cli`.
- The address row of File Explorer touches the title bar in Retro and Terminal, as it did before.
