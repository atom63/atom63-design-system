# Cross-renderer component contracts

> The SwiftUI renderer left this repository in #614 (iOS is a later roadmap item), so the Swift
> and iOS passages below are historical. A native renderer, Rune, is planned to
> check these contracts as a conformance renderer
> ([ADR 0010](./adr/0010-one-code-source-design-point-of-view.md), decision 8); today it reads tokens only.

Atom63 shares component intent across React and SwiftUI without requiring both
renderers to use the same implementation primitive. Each component keeps its
cross-renderer contract under `crossRenderer` in the `contract` block of its spec,
`packages/design/components/<name>/component.json` (the intent, required states, outcomes and
motion are projected from the spec itself), and `packages/design/contracts/cross-renderer.json`
lists those components in catalog order. `pnpm generate:design` writes both into
`packages/ui-foundation/contracts/`.

The registry currently covers the shared mobile-ready subset: actions, fields,
search, selection, menus, disclosure, date input, modal tasks, navigation, content
surfaces, feedback, loading, pagination, and transient notifications.

## Parity levels

| Level | Required outcome |
| --- | --- |
| `strict` | States, semantic tone, accessibility outcome, and recovery behavior match. |
| `recipe` | Strict parity plus shared motion kind, duration token, easing, direction, and reduced-motion fallback. |
| `platform-adaptive` | Intent and accessibility match while geometry or interaction follows the native platform convention. |

Platform adaptation is not permission to drift. A native control may use a
different API or anatomy only when the registry states the adaptation explicitly.

## Alignment model

Each registered component separates invariant system decisions from renderer
adaptations:

| Contract field | Meaning |
| --- | --- |
| `intent` | The user or product goal shared by every renderer. |
| `requiredStates` | The state vocabulary every renderer must represent. |
| `stateTones` | Optional semantic tone mapping for status-bearing states. |
| `sharedOutcomes` | Behavior and recovery results that may not drift. |
| `accessibilityOutcomes` | Assistive-technology results, independent of platform API. |
| `motion` | Brand recipe required when parity is `recipe`. |
| `platformAdaptations.react` | Explicitly allowed web implementation differences. |
| `platformAdaptations.swiftUI` | Explicitly allowed native implementation differences. |

Renderer anatomy, geometry, and interaction primitives may differ only inside the
declared adaptation boundary. An undeclared difference is a conformance gap.

## Semantic axes

Every component with a cross-renderer contract except Search Field and Skeleton,
which have no axes, also declares an `intent` block in its contract source:
platform-neutral axes (Button's `tone`, `emphasis`, `content`), sizes with the
token that sets their rendered height on each platform where one is declared,
and how each platform's props map onto them. An iOS prop names the hand-written
Swift enum it maps (`swiftEnum`), and the generator fails unless the enum's raw
values are exactly the mapped ones. Where iOS has no such axis, the intent
`description` says so. On the web, every value of a
mapped prop is either mapped (`destructive-outline` → destructive × soft) or listed
as a web extension with a reason (`link`, the palette hues); the generator fails
when a value is neither. `stateAliases` records state names that differ from the
canonical ones (Input's `focus` → `focus-visible`) until a breaking release renames
them. A test checks that the hit target, the larger of the rendered height and the
platform's interaction floor, meets WCAG 2.5.8 on the web and 44pt on iOS at every
size and density.

## Generated renderer metadata

Run:

```bash
pnpm --filter @atom63/ui-foundation generate:contracts
pnpm --filter @atom63/ui-foundation check:contracts
```

Generation writes `packages/ui-foundation/src/conformance/cross-renderer-contracts.generated.ts`.

The generator rejects duplicate IDs, duplicate Catalog mappings, missing intent or
shared outcomes, missing renderer adaptation declarations, required states that are
absent from the Foundation component axis, state-tone mappings for unknown states or
tones, recipe parity without a motion contract, stale generated files, and missing
Skeleton motion recipe wiring.

React consumes the generated TypeScript registry. Do not edit the generated file.

## Renderer evidence

A contract is `declared` when it exists in the canonical registry. It becomes
`verified` only after a renderer registers executable evidence for every required
state, shared outcome, accessibility outcome, and motion recipe.

All 29 canonical contracts now have renderer evidence. They cover Button, Alert,
Dialog/Sheet, AlertDialog/Alert, Field, DestinationLink, Input, Textarea, Switch,
Select/Picker, SegmentedControl/segmented Picker, RadioGroup/inline Picker,
Slider, DropdownMenu/Menu, Accordion/DisclosureGroup, Calendar/DatePicker,
SearchField/searchable, Tabs/TabView, Load More, Skeleton, Toggle/Chip, Card,
Badge, Avatar, Empty/ContentUnavailableView, Progress, Toaster/AtomToast,
Item/AtomListSection, and Carousel/AtomPageDots:

- React evidence:
  `packages/ui-react/src/conformance/renderer-conformance.test.tsx` (the verified list; the export
  `reactRendererConformance` is read from the contracts)
- React executable harness:
  `packages/ui-react/src/conformance/renderer-conformance.test.tsx`

Evidence arrays must exactly match generated contracts. Adding a required state or
outcome therefore fails renderer tests until the corresponding implementation and
evidence are updated. The native Catalog displays `declared` or `verified` beside
the parity level.

`Dialog`, `Select`, `AlertDialog`, `DestinationLink`, `Tabs`, `SegmentedControl`,
`RadioGroup`, `Slider`, `DropdownMenu`, `Accordion`, `Calendar`, and `SearchField`
demonstrate why verification is outcome-based rather than primitive-based. React
uses compound portal/focus, combobox/listbox, tab, radio, range-input, disclosure,
calendar-grid, and native search primitives. SwiftUI uses `.sheet`, `.alert`,
`NavigationLink`, `Link`, `TabView`, styled `Picker`, `Slider`, `Menu`,
`DisclosureGroup`, `DatePicker`, and `.searchable`. Their anatomy and geometry
remain platform-owned, while context, dismissal, destination, single-selection,
bounded value, action, disclosure, query, disabled behavior, accessible naming,
and selected-value outcomes remain shared.

## Authoring a cross-renderer component

1. Define or update the API vocabulary in the `contract` block of the component's spec,
   `packages/design/components/<name>/component.json`.
2. Write the shared intent, required states and outcomes in the spec itself; add semantic
   state tones where status color communicates intent, and renderer-specific adaptations,
   under `contract.crossRenderer`, and list the component in
   `packages/design/contracts/cross-renderer.json`. Run `pnpm generate:design`.
3. Add semantic CSS contract tokens when appearance or motion must be shared.
4. Regenerate TypeScript and Swift metadata.
5. Implement each renderer with native primitives.
6. Add renderer tests for the strict outcomes and recipe values.
7. Register renderer evidence only after those tests exercise the implementation.
8. Expose the generated contract and verification status in the native Catalog.

Motion-sensitive components must also provide a reduced-motion result. Continuous
loaders use linear timing; interaction feedback uses the semantic control timing
token; platform-native progress indicators may remain platform-adaptive.
