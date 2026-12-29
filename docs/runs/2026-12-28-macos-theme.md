# Today's macOS as a theme (2026-12-28)

OS63 is to pass for a real Mac at first look (its `docs/INTENT.md`). That needed a theme the design system did not
have. YZ, 2026-12-27: 「不过aqua是旧版本mac了」, so it is a theme of its own beside Aqua. Everything else below is the
agent's choice, shown to YZ with screenshots.

## Outcome

- **The `macos` theme** (#1075): glass menus, wide soft window shadows, quiet grey controls 24px tall, the reader's
  own system face, and the system blue as the accent. The personalization axes win over it.
- **The tools in the title bar** (the pull request of this record): `WindowTitleBar variant="toolbar"` with `leading`,
  `WindowSidebar` and `ToolbarButton pressed`. Whether the sidebar runs the height of the window is data in
  `platforms.json` (`window.sidebar`), so it follows the system and not the theme.
- Values were measured on Apple's macOS 27 UI kit in Figma. The kit's pictures were for comparing only: nothing of
  Apple's is in the repository, and the face is called from the reader's Mac by name.
- **The beta** (#1072): styles beta.53, ui-react beta.69, ui-foundation beta.47, mdx beta.57, design beta.16.
- **The apps on it**: atom63-vite #744, atom63/tools #84, atom63-creative #472 and harness #162. Screenshots of each app
  before and after match, in light and dark, on a desktop and a phone. The one visible change is on atom63.io: its
  Appearance panel offers macOS, with the theme cards three in a row. OS63 upgrades on its own, and atom63-learn is
  paused.

## After OS63 took it

YZ said of OS63's Preview window: 「这个chrome不太对」 (2026-12-28). The white strip over a grey page was OS63's, but beside
Apple's kit three things were ours: no place for the sidebar's own button over the sidebar (now `sidebarTool`), 8px too
much above the sidebar's first section, and a sidebar two steps too light (`#ededed` where the kit has `#e6e6e6`). At
`#e6e6e6` an input border and the amber and green marks fell under 3:1 at some tints, so the sidebar rests a hair lighter
and the two marks go deeper.

The beta with the round button took two tries: #1079 changed ui-foundation's generated theme list and its changeset did
not name the package, which only the publish of #1081 noticed. CI's `packages` job now asks the same on the pull request.

The sidebar button went out in #1084: styles beta.55, ui-react beta.72.

OS63's Quick Look is a Dialog with `modal={false}`, and it still dimmed the desktop (#1089). Drawer had already settled
what not modal means: no scrim, and the page takes input. Dialog, Sheet and the command palette now do the same (#1090).
The docs open many dialogs at once by making them not modal, so their pictures add the scrim themselves.

YZ on the search field in OS63's Settings: 「search bar的颜色」, 「ds的颜色？」 (2026-12-28). It was ours: a filled field on
the sidebar was a 13% grey well, darker than the selected row. In Apple's kit it is glass: the grey behind it a hair
brighter (233 on 230 in light, 40 on 22 in dark), a rim of light along the top and the foot, a hairline and a soft shadow, in
a capsule 24px tall at the regular size (36px in a toolbar). So a theme can now draw a filled field differently on one
ground. The kit has no Settings window, so the field was measured on the sidebar's grey.

It went out in #1093 with #1090: styles beta.56, ui-react beta.73.

OS63 built its Spotlight on Command, and three things kept it from looking like one. The palette had a grey field and a
grey tray inside a white panel; on macOS it is now one sheet of the menus' glass, with a hairline over the results. The
field shared the rows' text size; it now has its own, a title's. And in Modern the highlighted row had exactly the tray's
grey (without a theme it was 4 steps of 255 away), so the arrow keys showed nothing. Modern has no tray any more, as in
shadcn, and without a theme the highlight is a veil of the text colour. `command-palette.browser.test.tsx` measures the
row against its ground in every theme and mode. Apple's kit has no Spotlight, so the field's size (57px tall, 22px text) and
the 26px corner are inferred from the kit's titles and alerts, not measured.

A Mac's menu bar starts with a logo and the app's name in bold. `AppMenu` takes a `title` for that, so both are menus of
the one bar: an open menu hands over along it, and Control+F2 lands on the logo.

OS63's Control Center and Apps panel had written the glass by hand, so it is a Card now (`variant="glass"`), and the
palette's field stands alone as `CommandSearchField`: the Apps panel opens where Spotlight does and has to match it.

The palette's field on macOS has no fill to deepen on focus and OS63 asked for no ring, so the caret takes the accent, as
a Mac's does (`--a63-command-field-focus-caret`). The runtime craft check now reads a caret that takes its own colour on
focus as an indicator, for a combobox or searchbox only; a field that changes nothing still fails.

All of this is #1095 and went out in #1096: styles beta.57, ui-react beta.74. Two checks after the last local run cost a CI
round each: a story edit stales the agent index, and a changed contract stales ui-foundation's API report only once its
`dist` is rebuilt.

OS63 took it and found three things. A glass Card had a menu's corner, clearly smaller than Spotlight's, so it takes the
palette's. The hairline over the results lay outside the panel and a clipping parent cut it, so it is inside now. And a
Card has no width of its own in a parent that shrinks to fit, which its guidance says now.

## Below WCAG on purpose, in this theme only

White on the system blue (3.4:1 light, 3.1:1 dark), the half-strength focus halo, the accent as a sidebar icon for a
light brand, and small grey or red text of a glass menu over a window of the opposite mode. `prefers-contrast: more`
takes a deeper blue and a solid ring, `prefers-reduced-transparency` solid menus.

## Gotchas

- A theme that lowers the floor of control heights can collapse the size steps: with a 24px floor xs, sm and md were one
  size. The floor stays at 16px. `--a63-control-min-width` keeps a segment or a toggle 24px wide, but not an icon
  button: a floor on one side only made the small ones 24 by 22px, and YZ saw the same fault in the toolbar the day it
  shipped (YZ, 2026-12-28: 「有button不是1/1会不会奇怪？」). The hit area already reaches 24px, so the box stays square.
  `icon-buttons.browser.test.tsx` measures every icon size in every theme, density and type scale.
- A round plate with a fixed padding is a circle at one size only, because the type scale raises a button too. The tools
  at a plate's ends take their inset from their own height.
- A bare `0` inside `max()` is invalid CSS; a recipe writes it as `{"dim": [0, "px"]}`.
- `:has(> .part)` still matches a part that is `display: none`. The window's first column is `minmax(auto, 0)`, so it
  closes with the sidebar, and a second one opens only as far as the lights reach past it.
- An empty subgrid still holds its outer tracks open by its own padding. Put the inset on the child instead.
- A `z-index` inside a component leaks into the page unless its root is isolated: a window behind drew its edge over the
  one in front.
- The docs' theme review draws every row once per theme. Recording a fifth theme went past the fixed two minutes, so the
  time now follows the number of themes.
- A row of the theme review that takes the focus scrolls the page. The window was measured against that scroll, so the
  longest section was recorded without its end, at a height that changed from run to run. It is measured from the title
  now, and a section past the window fails.
- A new theme needs its own docs baselines from `visual.yml`, and that takes about 25 minutes.
- `AppearancePanel` lists every theme in the registry and a host cannot leave one out, so a new theme reaches the visitors
  of any site that shows the panel with its next upgrade. A site that keeps a theme list of its own (atom63.io's
  personalization store) needs the new id there, and in its fonts per theme: without it, macOS kept Terminal's mono face.
- `verify:phone-ui` in atom63/tools timed out once in CI, waiting for the English page after the language switch, and passed
  on a rerun. Side by side with the old beta it passed three times out of three on both; several runs at once in one
  checkout can fail.

## Open

- Compared with the UI kit, with Inter standing in for the system face on Linux. Not checked on a real Mac.
- A tool that does not fit in a narrow window runs past its edge; there is no overflow menu yet.
- Modern's `--a63-focus-ring` does not react to `prefers-contrast: more` at the root.
- Windows 11 as a theme: done on 2026-12-29, see [`2026-12-29-windows-theme.md`](2026-12-29-windows-theme.md).
