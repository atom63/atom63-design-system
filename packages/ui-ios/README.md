# Atom63UI

Native SwiftUI renderer for the Atom63 design system. The package consumes
generated Swift tokens sourced from `@atom63/styles` and implements platform
appropriate controls instead of wrapping React or reproducing CSS.

## Use from Xcode

Add a local Swift package dependency pointing at `packages/ui-ios`, then import:

```swift
import Atom63UI

AtomButton("Continue", tone: .primary) {
    continueFlow()
}
```

The package targets iOS 17+ and macOS 14+.

## Components

- `AtomButton`
- `AtomIconButton`
- `AtomActionBar`
- `AtomAppBar`, `AtomAppBarTitle` and `.atomAppBar(_:)`
- `.atomPageTitle(_:display:)` and `.atomPageGutter()`
- `AtomFormField`
- `AtomFormMessage`
- `AtomTextField`
- `AtomTextEditor`
- `AtomToggle`
- `AtomGhostToggleGroup` and `AtomGhostToggleGroupItem`
- `AtomCard`
- `AtomListRow`
- `AtomValueRow`
- `AtomListSection`
- `AtomPageDots`
- `AtomSelectionRow`
- `AtomSectionHeader`
- `AtomChip`
- `AtomTabRow` and `AtomTab`
- `AtomBadge`
- `AtomAvatar` (with story rings: `ring:` and `ringStyle:`)
- `AtomMessage` and `AtomMessageEvent`
- `AtomAsyncImage`
- `AtomContentStateView`
- `AtomNotice`
- `AtomProgressView`
- `AtomSkeletonRow` and `atomSkeleton(_:)`
- `AtomResourceIntent`
- `AtomPaginationIntent` and `AtomLoadMoreView`
- `AtomSyncStatusView`
- `AtomToast`
- `AtomMotionPreference`
- `AtomDensity` and `.atomDensity(_:)`
- `AtomWidgetCard`, `AtomWidgetHeader`, `AtomWidgetGrid`, `AtomWidgetSize`,
  `AtomWidgetState` and `AtomWidgetStateView`
- generated `AtomComponentContracts`
- `AtomRendererConformance` verified renderer evidence
- `AtomTheme` and generated `AtomTokens`

## Shared variants

The web surface and emphasis additions have native SwiftUI counterparts. Defaults
preserve the earlier rendering, so existing call sites do not need to pass the
new arguments:

```swift
AtomTextField("Search", text: $query, variant: .filled)
AtomCard(variant: .elevated) { ProjectSummary() }
AtomButton("Locate", tone: .neutral, emphasis: .raised, shape: .round) {}
AtomButton("More", tone: .muted, emphasis: .ghost) {}

AtomGhostToggleGroup {
  AtomGhostToggleGroupItem("All", isSelected: filter == .all) { filter = .all }
  AtomGhostToggleGroupItem("Unread", isSelected: filter == .unread) { filter = .unread }
}

Slider(value: $volume).atomSliderTone(.neutral)
AtomProgressView("Upload", value: progress, tone: .neutral)
```

### Density

`.atomDensity(.compact)` is the native counterpart of the web `data-a63-density`
axis. Inside it, spacing in `AtomCard`, `AtomListRow`, `AtomValueRow`,
`AtomSectionHeader` and `AtomMessage` scales by 0.875, their text steps down one Dynamic Type
style, and an `AtomButton` draws one size smaller (`.regular` as `.compact`).
Hit areas do not shrink: buttons, tab rows and selection rows keep the 44pt
touch target. Use it for dense phone screens; the default is `.regular`.

```swift
ScreenContent()
  .atomDensity(.compact)
```

### Page title and gutter

`.atomPageTitle(_:display:)` titles a screen the way `PageTitle` does on the web:
inside a `NavigationStack`, `.large` (the default) draws a large title that
collapses into the bar as the page scrolls, and `.inline` keeps the title in the
bar. Page actions go in `.toolbar`; a meta line goes at the top of the content.
`.atomPageGutter()` insets content by `AtomTokens.Layout.pageGutter`, the
`--a63-page-gutter` a web `Container` pads by.

```swift
NavigationStack {
  ScrollView {
    Text("12 unread").atomPageGutter()
    AtomListSection("Today") { rows }
  }
  .atomPageTitle("Inbox")
  .toolbar { composeButton }
}
```

### App bar

`AtomAppBar` is a custom top bar, the native counterpart of the web `AppView`
top-bar slot. Keep the native navigation bar for a plain back-and-title screen;
use `AtomAppBar` when the bar needs what the native one cannot draw: icon
buttons floating over a photo (`style: .floating`, on on-media plates), a search
field across the bar (the `principal` slot), or a compact bar. `.atomAppBar`
places it in the top safe-area inset, so content scrolls under it.

```swift
PhotoDetail()
  .toolbar(.hidden, for: .navigationBar)
  .atomAppBar {
    AtomAppBar(style: .floating) {
      AtomIconButton("Back", systemImage: "chevron.backward") { dismiss() }
    } trailing: {
      AtomIconButton("Share", systemImage: "square.and.arrow.up") { share() }
    }
  }
```

### Message

`AtomMessage` is a message in a thread between people, the native counterpart of
the web `Message`: a bubble per `direction` (`.incoming`, `.outgoing`), grouped by
`position` (`.single`, `.first`, `.middle`, `.last`), with an optional time, delivery
`status` (`.sending` to `.read`, or `.failed`), avatar and media. `AtomMessageEvent`
is a line in the thread that is not a message (a date, "Maya joined"). Story rings go on
`AtomAvatar(name:ring:)`: `.unseen` or `.seen`, with `ringStyle:` for a gradient.

```swift
AtomMessageEvent("Today")
AtomMessage("Are we still on for 7?", from: "Maya", position: .first) {
  AtomAvatar(name: "Maya", size: 28)
}
AtomMessage("Yes, see you there", from: "Me", direction: .outgoing,
            time: "18:42", status: .read)
```

### Widgets

The widget views are the native counterpart of `@atom63/widgets`. `AtomWidgetGrid`
lays out square cells, `columns` across; each child takes the cells of its
`.atomWidgetSize(_:)` (`AtomWidgetSize`: `.small` is one cell, `.medium` two wide,
`.large` two by two) and fills the first gap it fits in. `AtomWidgetCard` draws the
widget rim and card face around its content (stack several views yourself), and `AtomWidgetHeader` is the title row,
read as a heading by VoiceOver. `AtomWidgetStateView` shows a tile's loading, empty or
error state; `AtomWidgetState.resolve(hasError:isLoading:isEmpty:)` picks it in the same
order as the web (an error wins over loading). The header and state view draw no
chrome, so the same content can be a WidgetKit widget's body, where
`AtomWidgetSize.widgetFamily` gives the matching family; leave `onRetry` out there.

```swift
AtomWidgetGrid(columns: 2) {
  AtomWidgetCard {
    VStack(alignment: .leading) {
      AtomWidgetHeader("Steps", systemImage: "figure.walk")
      Text("8,204")
    }
  }
  .atomWidgetSize(.small)

  AtomWidgetCard {
    VStack(alignment: .leading) {
      AtomWidgetHeader("Calendar", systemImage: "calendar")
      if let state = AtomWidgetState.resolve(
        hasError: failed, isLoading: loading, isEmpty: events.isEmpty
      ) {
        AtomWidgetStateView(state, title: state == .error ? "Couldn't load" : "No events",
                            onRetry: state == .error ? reload : nil)
      } else {
        EventList(events)
      }
    }
  }
  .atomWidgetSize(.medium)
}
```

The JSON files in `tokens/` document how the platform-neutral component slots
map to SwiftUI. Component anatomy and behavior remain native to iOS.
Cross-renderer contracts may therefore map a React component to a native SwiftUI
API rather than an `Atom*` wrapper. For example, React `Dialog` maps to `.sheet`
and React `Select` maps to `Picker`; the generated contract aligns intent, states,
outcomes, and accessibility without replacing native presentation.
See [`docs/coverage.md`](./docs/coverage.md) for the native/Atom63 ownership
boundary and reference-flow inventory.
See [`docs/forms.md`](./docs/forms.md) for field composition and validation
patterns.
See [`docs/building-blocks.md`](./docs/building-blocks.md) for the UI acceleration
roadmap and native ownership boundary.
See [`docs/app-foundation.md`](./docs/app-foundation.md) for the infrastructure
to design-intent boundary.
See [`docs/catalog.md`](./docs/catalog.md) for the executable component catalog
contract and contribution requirements.

## Token generation

The DTCG token sources in `@atom63/styles` and the cross-renderer component
registry are the source of truth. Swift colours are resolved from the web
semantic and contract tokens through the Figma sync model
(`@atom63/styles/figma-sync.json`). `AtomTokens.Color` holds the defaults an app
starts with (skin modern, brand b1, surface n1); `AtomTheme(skin:brand:surface:)`
resolves any other selection at runtime from the generated variable graph
(`AtomTokenGraph.generated.swift`), reading variables that vary on several axes
from `@atom63/styles`'s `atom63.computed-values.json`:

```swift
ContentView()
  .atomTheme(AtomTheme(skin: .aqua, brand: .b3, surface: .n2))
```

The web gradient tokens are drawn from the theme's colors, so they follow the
selection and the color scheme: `brandGradient(for:)`, `brandSubtleGradient(for:)`
and `brandFadeGradient(for:)` on `AtomThemeColors`, and `AtomTokens.Gradient.scrim`.
`brandFadeGradient` is the hero that fades from the brand into the page; put overlay
controls and on-media labels only in its top `AtomTokens.Gradient.brandFadeDarkZone`
share, and use the page colors below it:

```swift
@Environment(\.atomTheme) private var theme
@Environment(\.colorScheme) private var colorScheme

Rectangle().fill(theme.colors.brandFadeGradient(for: colorScheme))
```

The display text roles (`--a63-type-display*`) are `AtomDisplayRole.display`
(40pt) and `.displayLarge` (56pt), scaled with Dynamic Type like `largeTitle`.
`AtomAmountText` draws a balance or price in one: the amount is formatted for the
locale, the fraction (".25" of "$13.25") is half size and raised as the web's
`amount-fraction` draws it (`fraction: .baseline` keeps it on the baseline, as
`amount-fraction-baseline` does), the digits are monospaced and VoiceOver reads the
whole amount. `.atomDisplayFont()` sets a display role on any other text:

```swift
AtomAmountText(13.25, currencyCode: "USD", role: .displayLarge, strong: true)
AtomAmountText(13.25, currencyCode: "USD", fraction: .baseline)
Text("Total balance").atomDisplayFont()
```

Regenerate the checked-in Swift tokens and contract metadata after changing
either source:

```bash
pnpm --filter @atom63/ui-ios generate:swift
pnpm --filter @atom63/ui-ios check:swift-tokens
```

The generators read `packages/styles/src/tokens/foundation/primitives.css` and
the `crossRenderer` contracts in `packages/ui-foundation/contracts/components/*.json`; do not hand-edit
files under `Sources/Atom63UI/Generated`.
`check:swift-tokens` fails when the generated tokens are stale; CI runs it.

## Run the demo

Open `examples/ios-demo/Atom63Demo.xcodeproj`, select an iPhone simulator, and run
the `Atom63Demo` scheme. Use the Catalog tab for isolated components and the
other tabs for complete product flows. From the repository root:

```bash
pnpm --filter @atom63/ui-ios test:swift
pnpm --filter @atom63/ui-ios test:app
pnpm --filter @atom63/ui-ios test:ui
pnpm --filter @atom63/ui-ios build:app

DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer \
  xcodebuild \
  -project examples/ios-demo/Atom63Demo.xcodeproj \
  -scheme Atom63Demo \
  -destination 'platform=iOS Simulator,name=iPhone 17 Pro' \
  build
```

For remote SwiftPM consumption, SemVer policy, public API review, and isolated
consumer verification, see
[`docs/production-adoption.md`](./docs/production-adoption.md).
