# Bug-invariant ledger

Every `fix:` commit on `main` (167 as of 2026-12-15, through #823), grouped by the invariant it broke, with
the check that now holds that invariant for the whole system rather than for the one case that was
fixed. A class with no general check is listed under [Open](#open), so the next fix in it adds one.

When a fix lands, find its class here. If the class has a check, extend the check so it would have
caught the bug; if it has none, write the check or add the class to Open.

## Classes

| Invariant | Fixes | Held by |
| --- | --- | --- |
| Text reaches 4.5:1 and graphics 3:1 on every surface, theme, mode, brand and tint | #16, #22, #47, #92, #145, #182, #314, #332, #378, #436, #506, #629, #632 | `packages/styles/src/tokens/contrast.browser.test.ts` (every pair × theme × mode × brand × tint); `packages/figma/test/ramp.test.ts` (custom brand ramps, 36 hues × 4 saturations); axe in every story; **`invariants/contract-axes.test.ts`: axe on every contract axis value in light and dark** |
| A nested scope resolves tokens as the root does | #244, #315, #412, #657 | `contrast.browser.test.ts` nested brand-only, surface-only, mode-only and theme-only scopes; `plate-scope.browser.test.ts`; **`scope.property.browser.test.ts`: every manifest token under random stacks of every scope axis, with the cases not fixed yet pinned in its baseline ([scope-invariants.md](./scope-invariants.md))** |
| A contract's axis values, states and slots are what the renderer accepts and stamps | #187, #298, #307, #310, #403 | Generated prop types (a type check rejects other literals); `check:contract-consistency` (slots are rendered `data-slot` values); **`contract-axes.test.ts`: every axis value passed to the Playground reaches the DOM, axes of parts (`menuButtonSize` as `data-size` on the menu button) included, and an axis a Playground leaks to the DOM fails** |
| Selection stays visible in forced colours | #287, 09a3299b | ForcedColors stories' screenshots; **`invariants/forced-colors.test.ts`: under forced colours, every tab, radio and pressed button in every story looks different once selected** |
| Selection does not shift layout | #415 | **`invariants/selection-shift.test.ts`: selecting any tab, radio or pressed button in any story moves no selectable item** |
| Layouts mirror right to left | #56, #178, #191, #292, #359 | `check:craft` `physical-properties`; RightToLeft stories; **`contract-axes.test.ts` renders every axis value right to left; `invariants/hit-area.test.ts`** |
| A small control's pointer target is at least the minimum and centred on it | #299, #349, #352, #355, #358, #405 | Runtime craft `target-size`; **`hit-area.test.ts`: the target reaches equally far on both sides, in both directions** |
| Nothing widens the page at phone width | #261, #388, #397, #513, #521, #536, #796, #805 | `check:craft` `grid-columns`; runtime craft `horizontal-overflow` on every story; **`contract-axes.test.ts`: every axis value at 390px** |
| A box that scrolls shows a thumb and no track, on a system whose scrollbars take room too | os63 #38, and one fix per app before it | `check:craft` and lint `native-scroll`; **`use-host-scrollbars.browser.test.tsx`: the pixels of a native scrollbar in Chromium with scrollbars shown** |
| Focus shows on keyboard focus only, as an outline that survives shadows | #83, #84, #85, #145, #370 | `check:craft` `focus-visible` and `focus-ring-outline`; runtime craft `focus-visible` |
| Roles, names and modal state are right | #83, #291, #304, #329, #331, #340, #405, #413 | axe in every story; APG pattern contracts in `apps/storybook/a11y`; component unit tests |
| Overlays honour the portal container, theme region and stacking order | #244, #295, #305, #548 | `portal-container.test.tsx`, overlay unit tests; `check:z-layers` |
| Published packages keep `'use client'`, tree-shake and resolve | #313, #334, #344, #374, #375, #563, #565, 90e3bd8e, 14775071 | `use-client*.test.mjs`; `check:ui-react-size`; `check:utilities`; `check:package-correctness`; `check:ds-pack-smoke` |
| Releases publish the whole changed set, from the Version commit | #254, #554, #594, #597, fc13536d, e4e040eb, 018bff15 | `release.yml` guards from #554; `pnpm-overrides.test.mjs` |
| Touch adds hit area, never visual size; a size step never collapses into its neighbour | #816 (and #801, which it superseded) | `recipes.test.ts` (no painted box sized by a touch target); **`invariants/input-modality.test.ts`: every Playground story draws the same pixels under a mouse and under touch, and no element that paints changes size**; **`invariants/touch-target.test.ts`: under touch, every enabled control in every Playground answers a press 21px out from its centre on all four sides, unless another control, a slider track or an overlay takes that point, it is past the edge of the scroller it lives in, or it sits in running text; a text field counts where its box moves focus in**; **`scale-order.browser.test.ts`: rendered control sizes grow strictly xs → xl on all 360 combinations of theme, density, design language, form factor and input** |
| Every ladder keeps its order on every axis combination (type roles and steps, leading ≥ size, spacing hierarchy, radius, durations, z layers) | #327, #657, #816 | **`packages/styles/src/tokens/scale-order.browser.test.ts`** |
| A component's behaviour is a well-formed state machine: one outcome per input and state, a disabled state or option blocks every route to the change, a popup that takes focus closes on Escape and returns focus | #83 | `transitions.json` cases in jsdom, Chromium and Rune; **`packages/design/scripts/transitions.model.test.mjs`: model checks over every spec, each with a seeded counterexample** |
| The shadcn bridge resolves and moves like the full stylesheet | #740 | `recipes.test.ts` (every token the recipes read without a fallback is defined in the bridge); **`compat/motion-parity.browser.test.ts`: every motion token the bridge defines equals the stylesheet's, at rest and under reduced motion, and reduced motion stops every public duration but the feedback one** |
| Components read only public tokens, and a fallback equals its token | #587, #707, #717, #740, #823 | `check:craft` `internal-token`, `raw-color` and the literal `color-mix` weight rule; `recipes.test.ts` (z-index fallbacks); `recipes.test.mjs` (the mix scale) |
| One boundary per surface; popups stay in their review cells | #792, #819 | runtime craft `one-boundary` and `nested-outline` against `runtime-craft-baseline.json`, whose counts only go down |
| Generated tokens agree across CSS, Figma and Swift | #13, #24, #192, #194, #197, #219, #288, #341 | `check:dtcg`, `check:figma`, `check:roles`, `check:tokens`; `figma-parity` and `swift-parity` browser tests; `check:craft` `raw-color` and `mode-branch` |
| Docs pages render, pass axe and have their own meta | #426, #429, #430, #438, #466, #467 | `check:docs-routes` in a browser; docs build |
| A tab opened before a deploy moves on to the new one, never to an error page | this fix | `check:docs-stale-chunk` in a browser; `updates.test.ts` in `@atom63/ui-react/inform` |
| Lint rules flag only what they mean to | #209, #263, #484, #494, #500, #720 | `packages/eslint-plugin` rule fixtures; `vibe-measure.test.mjs` |
| iOS renders match the web contract | #102, #170, #185, #294 | iOS snapshot tests, `swift test`, the public API check |
| One-off geometry (an icon's optical centre, a bubble's tail) | #118, #284, #327, #448, #490, #504, #706, #749, and the rest of the visual fixes | Visual regression screenshots only |

## Counterexamples the new invariants found

Running the two new invariant suites against `main` on 2026-12-03 found:

- **Hit areas slid off their controls right to left.** Eleven recipes (Button, Checkbox, Radio,
  Switch, Toggle, Slider thumb, Badge, LoadMoreTrigger, the Dialog close button, toast buttons and
  Carousel dots) centred a pseudo-element with `inset: 50%` and a `min-width`. The min-width
  over-constrains the box, and right to left the browser drops `left` instead of `right`: a 26px
  icon button answered 36px to its left and only its own 13px to its right, and the Carousel dot was
  drawn 8px off centre. It also made ChatComposer and ScrollableList scroll the page sideways at
  phone width. Fixed by centring from `inset: 50% auto auto 50%`.
- **Playground controls that did nothing.** Eighteen Playground stories rendered a fixed example and
  dropped their args, so a contract axis (Alert variant, Tabs size, Card variant, …) could not be
  tried from Storybook, and nothing rendered those values at all outside hand-picked stories. Each
  Playground now passes its axis args to the component.

The second round, for the Open classes:

- **Selecting an attached tab pushed its neighbours.** Tabs `variant="attached"` drew the active
  label at weight 600 and the rest at 500, so each selection widened one label and moved every tab
  after it. The fill marks the selection; the label now keeps its weight. The Vertical tabs story's
  panels also changed width with their text and moved the list; they now have a minimum width.
- **Part axes that went nowhere.** The Playgrounds of Sidebar, Carousel, Card, Field, Item and
  Progress dropped the axes of their parts (menu button variant, size and tone, sub-button size, dot
  shape and tone, title size, legend variant, group surface and variant, media variant and aspect,
  value tone) or leaked them to the DOM. Each now passes them to the part.
- No counterexample to forced-colour selection: every selectable item in every story changes under
  forced colours.

The third round (2026-12-15), for the fixes since and the classes above marked new:

- **Disabled routes left open.** Ten transitions blocked a change by one input and not by
  another: Select opened on ArrowDown while disabled and chose a disabled option on Enter; Tabs,
  ToggleGroup, SegmentedControl and Radio selected a disabled item by Enter, Space or an arrow
  key; DropdownMenu ran a disabled item on Enter. Each spec now names the blocker, which adds ten
  blocked cases the renderers run.
- **The bridge kept moving under reduced motion.** `compat/a63-from-shadcn.css` left
  `--a63-motion-duration-normal` at 250ms and `--a63-control-feedback-duration` at 150ms, which
  the stylesheet stops, and stopped `--a63-motion-duration-fast`, which the stylesheet keeps.
- **A scrollbar thumb grew on touch.** ScrollArea drew its thumb 12px wide on touch and 8px with a
  mouse; touch now adds a clear band for the drag instead.
- **The ladders hold.** No counterexample to scale order on `main`; replayed on the parent of
  #816, the control-size ladder fails on every touch combination (xs, sm and md at one 32px
  height, #801).

- **Touch targets stopped at the drawn size in 23 Playgrounds** (`touch-target.test.ts`, 2026-12-15).
  Four causes, all fixed: controls with no hit area at all (Tabs, Menubar and NavigationMenu triggers,
  Calendar days and month buttons, Carousel buttons and dots, ChatSteps, PageTitle's back link,
  HoverCard's trigger, Sidebar rows); a scroller around the controls that clipped the hit area
  (Tabs and Menubar now scroll in a wrapper around the bar, NavigationMenu pads its list);
  `overflow: hidden` used only to clip one axis (ButtonGroup members, Marquee, Sidebar rows, now
  `overflow-x: clip`, and Collapsible, which now clips only while its height animates); and field
  boxes that took the press without moving focus (InputGroup, Autocomplete) or had no strip (OTP).
  Chromium also clips both axes of an element that is translated and clips one, which cut
  SidebarNavTree's sub-rows. The fixes also uncovered the Tabs underline bar, which the scrolling
  list had cut to half its 2px since it shipped.

## Open

Classes with no general check yet:

- Hand-overs animate both ways (rule 16): left to review with recorded frames.
- The axis round trip holds only where a Playground stamps the axis at its default on the page. A
  closed overlay (Dialog, Sheet, Drawer, Tooltip, AlertDialog sizes and sides), a part the
  Playground does not render (Card `labelTone`) and an axis the renderer does
  not stamp (Chart `type`) are rendered and checked by axe and for overflow,
  but whether the value arrives is not checked.
