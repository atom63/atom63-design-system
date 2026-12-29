# Atom63 Storybook

The component workbench for `@atom63/ui-react` and `@atom63/mdx`. Stories live next to their
components in `packages/ui-react/src` and `packages/mdx/src` and load the workspace packages from
source, so edits hot-reload.

```bash
pnpm --filter @atom63/storybook dev     # http://localhost:6006
pnpm --filter @atom63/storybook build   # static build in storybook-static/
```

Storybook is not published: it is a local workbench and the source of the tests below. The docs site
shows the components to everyone, and its [theme review](https://system.atom63.io/themes/review) page is
where their look is reviewed. `vercel.json` keeps the closed Vercel project from building.

The toolbar drives every personalization axis the design system supports: mode, theme, brand,
surface, tint, radius, type scale, density, and OS.

## Tests

**Render tests.** Every story is also a browser test that renders it in Chromium and runs its
`play` function, if it has one. CI runs them on every push.

```bash
pnpm --filter @atom63/storybook test
```

**Accessibility.** The same render tests run [axe](https://github.com/dequelabs/axe-core) on every
story through `@storybook/addon-a11y`, and any violation fails the test. The shared `repeatedLandmarks`
parameter in `packages/ui-react/src/components/story-probes.tsx` switches off the two landmark
uniqueness rules for theme and environment matrices, which repeat a component's landmarks by design.
Every other rule, including color contrast, applies to every story. Label every form control you add to a story.

**Runtime craft checks.** The `craft` project renders every story in Chromium again and, after it
renders, checks the craft rules that only a rendered component shows. The rules live in
`craft/rules.ts` and `craft/boundaries.ts`; the `craft-rules` project tests them on hand-written fixtures, including a
disabled button with a hover style and a 16 px icon button that must fail.

- `disabled-hover`: hovers each disabled button, link, input, option, menu item and tab (`:disabled`,
  `aria-disabled="true"` or `data-disabled`) with the real pointer. Its background, color, border,
  box-shadow, opacity and text decoration must not change.
- `target-size`: every visible, enabled pointer target (native controls, interactive roles and
  anything tabbable) is at least 24 × 24 CSS px, as WCAG 2.5.8 asks. A control wrapped in its label
  is measured by the label. The inline exception (a link in running text) and the spacing
  exception (a 24 px circle on the target's center touches no other target) apply. Targets covered
  by another element at their center, such as cards behind the front card of a stack, are skipped.
  Not checked: the essential and user-agent-control exceptions, and click handlers on elements with
  no role and no `tabindex`, which React attaches at the root where they cannot be seen.
- `focus-visible`: tabs through the story, up to 16 stops. Each element that takes keyboard focus
  must change its outline or box-shadow, the outline or box-shadow of one of its three nearest
  ancestors (a field or group ringed on `:focus-within`), or a `::before` or `::after`
  pseudo-element. Then it clicks the first plain button it tabbed to (one that does not toggle,
  open a popup or submit) and checks that the click draws no ring on the button itself.
- `horizontal-overflow`: the check resizes the viewport to phone width (390 × 844 CSS px), then to
  the 320 px of WCAG 1.4.10 (Reflow), and the story must not make the page scroll sideways at
  either; then it restores the viewport. It runs first, because the pointer and
  keyboard checks close an open popup. It reports the outermost element
  that reaches past the viewport; content inside its own scroll container (a code block, a table
  in a scroller) passes, which is where WCAG's exception for two-dimensional content belongs, so no
  story opts out. Give a story's own frame `maxWidth: '100%'` beside its fixed `width`. A fixed-width row, or a grid with no column template around a large
  image, fails it. WebKit widens such a grid even when Chromium does not, so the `grid-columns`
  lint rule catches that case in source.
  At the same widths, an open popup must not cut off its own text, controls or pictures. A popup is held
  to the viewport and clips or scrolls what does not fit, so the page never scrolls while a DatePicker loses
  a column of dates. Only a code block or a data table may scroll sideways inside one.
- `one-boundary` and `nested-outline`: the composition policies of the same names
  (`packages/design/policies/composition.json`), over surfaces only: Card, Frame, FramePanel,
  ConnectedPanel, WidgetCard and the popups by `data-slot`, and any other element painted with
  `--a63-surface-panel`, `-muted` or `-overlay`. A surface draws one edge: a border, a fill that stands
  out from its host (0.02 in OKLab), or an outer shadow. A contact shadow (at most 1 px offset and
  2 px blur) is part of the border, a fill in the surface material (panel, overlay) is the surface
  itself, and a popup's fill is not an edge. `nested-outline` reports a bordered surface whose
  nearest surface ancestor is bordered too.
- `nested-radius`: the composition policy of the same name, over the same surfaces. A surface at most
  32 px from both sides of a container that draws a rounded box is no rounder than that container.
  Pills, circles and square containers don't count. Card steps its own corner down inside a dialog,
  sheet, drawer, popover or frame panel; in a panel of your own, pass it `nested`.
- `accent-cues`: the composition policy of the same name, on template stories only, since a
  component story is a specimen sheet and not a view. It allows at most two accent cues per view,
  and each theme of a theme matrix is its own view. These count as cues: a primary or link-styled
  Button, anything set to `tone="accent"`, and any other element filled with
  `--a63-action-primary` or drawn in `--a63-text-accent`. A link inside a sentence and a checked
  checkbox, radio or switch don't count.

The project runs apart from `storybook` so the render and axe tests keep their own timing: the
check freezes CSS motion and pins remote images as the visual project does, waits for fonts,
images and the DOM to settle, and moves the pointer onto a 2 px spot in the corner of the viewport
between steps. Axe is off here, since it already runs in `storybook`.

Existing violations are listed in `docs/design-system/audits/runtime-craft-baseline.json`, by
story id, rule and element. A violation the baseline does not list fails the story; a baseline entry
that no longer occurs only prints a note, and an entry for a story that no longer exists fails
`check:craft-baseline` (CI `checks`). Rewrite the baseline after fixing or accepting violations:

```bash
pnpm --filter @atom63/storybook test:craft                               # check
CRAFT_WRITE_BASELINE=1 pnpm --filter @atom63/storybook test:craft        # rewrite the baseline
```

A run of some story files merges their results into the baseline and leaves the other stories'
entries alone.

A story whose rule result is wrong for a reason the check cannot see can opt out of that rule, with
the reason in a comment:

```ts
// The ring is drawn on the active slot, a sibling of the focused input.
parameters: { craft: { disable: ['focus-visible'] } },
```

Use this sparingly: a real violation belongs in the baseline, where it stays visible until fixed.

**Other browsers.** The `cross-browser` project renders every story in Firefox and WebKit, nightly
and before a release (CI leaves it out of other pull requests; run it locally for a risky change). It
checks rendering only: axe and visual regression run in Chromium. Axe is off there because reading
the computed `mask` shorthand of an element with more than one mask layer crashes WebKit 26.5, and
the ScrollArea scroll fade uses four layers.

```bash
pnpm exec playwright install firefox webkit   # once
pnpm --filter @atom63/storybook test:cross-browser
```

**Server rendering.** The `ssr` project renders every story with `renderToString` in Node, where
`window` and `document` do not exist, and fails if a component touches browser globals during import
or render. Browser access inside effects is fine, since effects do not run on the server.

```bash
pnpm --filter @atom63/storybook test:ssr
```

**Accessibility pattern contracts.** The `a11y` project checks the components that declare a
WAI-ARIA APG pattern (dialog, alert dialog, menu button, tabs, select-only combobox, switch,
checkbox, accordion, radio group) against that pattern's contract in
`@atom63/ui-foundation`. `a11y/patterns.test.ts` names the stories for each component and
generates the tests; `a11y/contract.ts` renders each story as a portable story, with the preview
applied, and then:

- checks the contract's accessibility tree (roles, required names, states) with ARIA role
  queries, and compares the whole tree with the reviewed ARIA snapshot in `a11y/__snapshots__/`
  (Vitest's experimental `toMatchAriaSnapshot`);
- checks each required attribute and ID reference (`aria-modal`, `aria-controls`,
  `aria-labelledby`, and so on);
- for each row of the keyboard map, sets up the state and focus it starts from, presses the key
  with `userEvent.keyboard`, and waits for the expected state and focus.

A failure names the pattern, the check and the story, and says what the APG expects and what
happened. Checks listed in a contract's `knownGaps` run as expected failures. When a story's text
changes on purpose, update its snapshot with `-u` and review the diff:

```bash
pnpm --filter @atom63/storybook test:a11y
pnpm --filter @atom63/storybook test:a11y -u   # rewrite the ARIA snapshots
```

The contract tree is checked with role queries rather than `toMatchAriaInlineSnapshot`, because
Vitest keys inline snapshots by call site and rejects one call site that sees different trees. See
[Adding an accessibility pattern contract](../../CONTRIBUTING.md#adding-an-accessibility-pattern-contract).

**Visual regression.** Every story is compared against a committed baseline screenshot in
`visual/__screenshots__/`. Stories with a `Themes` story render every theme in light and
dark, so those components get a full theme matrix; the few components without one have a `Dark`
story that sets the `mode` global. Each capture is taken at 1:1 and at the story's full height:
the test grows the viewport to the page before capturing. To keep screenshots deterministic, the
test freezes CSS motion, loads the Geist fonts before capturing, and replaces remote images with
one fixed placeholder.

The captures show scrollbars, as Windows does, where Playwright and most Macs hide them: a box that
scrolls with a native bar takes 12px from its content, and a grey track or an unexpected bar is in the
picture. The page's own bar and those at phone width stay hidden.

The comparison is the `visual` job of [CI](../../.github/workflows/ci.yml), so a failed comparison
fails the required `ci-status` check and blocks the merge. Font rendering differs across operating
systems, so only the Linux baselines produced by the
[Visual regression workflow](../../.github/workflows/visual.yml) are committed. Local runs write
`-darwin` or `-win32` screenshots, which are ignored by git and useful only for comparing two
local runs:

```bash
pnpm --filter @atom63/storybook test:visual
```

When a pull request changes how something looks on purpose, run the **Visual regression**
workflow manually on the branch. It regenerates the baselines in the same container, commits them
to the branch, and starts CI, with its comparison, for that commit; review the changed images in
the commit. When the comparison fails, the CI `visual` job uploads the actual and diff images as
the `visual-results` artifact.

A story without a baseline fails too. On CI, Vitest saves its capture in the same artifact as
`<story>-reference-chromium-linux.png` instead of writing a baseline. To add it, drop the
`-reference` part of the name and commit the file to `visual/__screenshots__/`, or run the workflow
with **update** once the branch is ready.

**One baseline per picture.** `pnpm check:visual-baselines` (CI `checks`) fails when two
committed baselines are the same image. Two stories that draw the same pixels mean one of them does
not show what its name says (a menu that only opens on right-click, a viewer that only opens on a
click) or repeats another. Make the story show it, with a `play` that opens it or a `visualState`;
a story whose difference no still capture can hold (a motion-only state, a layout that appears
wider than the 1280px capture, a remote video that never decodes) and a `Themes` story that draws
nothing the docs' theme review page doesn't (its screenshots cover it) gets `tags: ['no-visual']`,
which keeps it out of the `visual` project, and its baseline is deleted. Its `play` still runs in
the other projects.

**Visual states.** Before each capture the test moves the pointer off the page, so no story is
captured hovered or focused. To capture a hover or keyboard focus state, give the story a
`visualState` parameter with a CSS selector; the first visible element it matches gets the state,
just before the screenshot:

```tsx
// The real pointer rests on the first button, so :hover matches.
export const Hover: Story = {
  render: () => <StatePair />,
  parameters: { visualState: { hover: 'button' } },
}

// The real keyboard tabs from the top of the page to the first button, so :focus-visible matches.
export const FocusVisible: Story = {
  render: () => <StatePair />,
  parameters: { visualState: { focusVisible: 'button' } },
}
```

`hover` and `focusVisible` can be set together. The test fails if nothing matches the selector, if
the target does not match `:hover`, or if 50 Tab presses do not give it `:focus-visible`. Only one
element can be hovered and one focused, so put the target beside an element at rest to show the
difference, as `UI React/Button` `Hover` and `FocusVisible` do. The state applies only in the
`visual` project; the render, axe and craft tests see the story at rest.
