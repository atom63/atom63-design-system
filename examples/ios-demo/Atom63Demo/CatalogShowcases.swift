import Atom63UI
import SwiftUI

struct CatalogShowcase: View {
  let item: CatalogItem

  var body: some View {
    switch item {
    case .tokens:
      TokenShowcase()
    case .theme:
      ThemeShowcase()
    case .density:
      DensityShowcase()
    case .appBar:
      AppBarShowcase()
    case .pageTitle:
      PageTitleShowcase()
    case .button:
      ButtonShowcase()
    case .iconButton:
      IconButtonShowcase()
    case .actionBar:
      ActionBarShowcase()
    case .menu:
      MenuShowcase()
    case .sheet:
      SheetShowcase()
    case .confirmationDialog:
      ConfirmationDialogShowcase()
    case .destinationLink:
      DestinationLinkShowcase()
    case .tabs:
      TabsShowcase()
    case .tabBar:
      TabBarShowcase()
    case .formField:
      FormFieldShowcase()
    case .textField:
      TextFieldShowcase()
    case .textEditor:
      TextEditorShowcase()
    case .toggle:
      ToggleShowcase()
    case .picker:
      PickerShowcase()
    case .search:
      SearchShowcase()
    case .segmentedControl:
      SegmentedControlShowcase()
    case .toggleGroup:
      ToggleGroupShowcase()
    case .radioGroup:
      RadioGroupShowcase()
    case .slider:
      SliderShowcase()
    case .datePicker:
      DatePickerShowcase()
    case .formMessage:
      FormMessageShowcase()
    case .card:
      CardShowcase()
    case .widgetCard:
      WidgetCardShowcase()
    case .listRow:
      ListRowShowcase()
    case .valueRow:
      ValueRowShowcase()
    case .listSection:
      ListSectionShowcase()
    case .pageDots:
      PageDotsShowcase()
    case .selectionRow:
      SelectionRowShowcase()
    case .disclosureGroup:
      DisclosureGroupShowcase()
    case .sectionHeader:
      SectionHeaderShowcase()
    case .chip:
      ChipShowcase()
    case .amount:
      AmountShowcase()
    case .badge:
      BadgeShowcase()
    case .avatar:
      AvatarShowcase()
    case .asyncImage:
      AsyncImageShowcase()
    case .contentState:
      ContentStateShowcase()
    case .notice:
      NoticeShowcase()
    case .progress:
      ProgressShowcase()
    case .skeleton:
      SkeletonShowcase()
    case .syncStatus:
      SyncStatusShowcase()
    case .pagination:
      PaginationShowcase()
    case .toast:
      ToastShowcase()
    case .inform:
      InformShowcase()
    case .message:
      MessageShowcase()
    case .steps:
      StepsShowcase()
    }
  }
}

private struct PageTitleShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Pages", subtitle: "Open one and scroll: the large title collapses into the bar.") {
        AtomListSection {
          NavigationLink {
            PageTitleSamplePage(display: .large)
          } label: {
            AtomValueRow("Large title", value: "large", showsDisclosure: true)
          }
          NavigationLink {
            PageTitleSamplePage(display: .inline)
          } label: {
            AtomValueRow("Inline title", value: "inline", showsDisclosure: true)
          }
        }
      }
    }
  }
}

private struct PageTitleSamplePage: View {
  let display: AtomPageTitleDisplay

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
        Text("12 unread · updated just now")
          .font(.subheadline)
          .foregroundStyle(.secondary)
          .atomPageGutter()
        AtomListSection("Today") {
          ForEach(1...12, id: \.self) { index in
            AtomValueRow("Message \(index)", value: "9:\(String(format: "%02d", index))")
          }
        }
      }
    }
    .atomPageTitle("Inbox", display: display)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button("Compose", systemImage: "square.and.pencil") {}
      }
    }
  }
}

private struct AppBarShowcase: View {
  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Standard", subtitle: "On the page surface.") {
        bar
      }
      ShowcaseSection("Compact", subtitle: "Smaller title and tighter insets.") {
        bar.atomDensity(.compact)
      }
      ShowcaseSection("Floating", subtitle: "Controls on on-media plates over a picture.") {
        LinearGradient(
          colors: [
            theme.colors.brand500.resolve(for: colorScheme),
            theme.colors.brand800.resolve(for: colorScheme),
          ],
          startPoint: .topLeading,
          endPoint: .bottomTrailing
        )
        .frame(height: 160)
        .overlay(alignment: .top) {
          AtomAppBar(style: .floating) {
            AtomIconButton("Back", systemImage: "chevron.backward") {}
          } trailing: {
            AtomIconButton("Share", systemImage: "square.and.arrow.up") {}
            AtomIconButton("Save", systemImage: "heart") {}
          }
        }
        .clipShape(.rect(cornerRadius: AtomTokens.Radius.extraLarge))
      }
    }
  }

  private var bar: some View {
    AtomAppBar("Inbox") {
      AtomIconButton("Back", systemImage: "chevron.backward") {}
    } trailing: {
      AtomIconButton("Compose", systemImage: "square.and.pencil") {}
    }
  }
}

private struct TabBarShowcase: View {
  @State private var selection = "board"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection(
        "Badges",
        subtitle: "A count on Board and a short string on Activity; a count of 0 draws nothing."
      ) {
        TabView(selection: $selection) {
          page("Home")
            .tabItem { Label("Home", systemImage: "house") }
            .tag("home")
          page("Board")
            .tabItem { Label("Board", systemImage: "square.grid.2x2") }
            .tag("board")
            .badge(8)
          page("Activity")
            .tabItem { Label("Activity", systemImage: "bell") }
            .tag("activity")
            .badge("New")
          page("Profile")
            .tabItem { Label("Profile", systemImage: "person") }
            .tag("profile")
            .badge(0)
        }
        .frame(height: 280)
        .clipShape(.rect(cornerRadius: AtomTokens.Radius.extraLarge))
      }
    }
  }

  private func page(_ title: String) -> some View {
    Text(title)
      .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

private struct DensityShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Regular", subtitle: "The default rhythm.") {
        DensitySample()
      }
      ShowcaseSection("Compact", subtitle: "Spacing × 0.875, text one style smaller.") {
        DensitySample()
          .atomDensity(.compact)
      }
    }
  }
}

private struct DensitySample: View {
  var body: some View {
    AtomCard {
      VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
        AtomSectionHeader("Upcoming", subtitle: "Two trips this month")
        AtomListRow(title: "Lisbon", subtitle: "Nov 21 – 24", systemImage: "airplane")
        AtomValueRow("Total", value: "$1,240", emphasizesValue: true)
        AtomButton("Book trip", variant: .primary) {}
      }
    }
  }
}

private struct ShowcaseSection<Content: View>: View {
  let title: String
  let subtitle: String?
  @ViewBuilder let content: Content

  init(
    _ title: String,
    subtitle: String? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.title = title
    self.subtitle = subtitle
    self.content = content()
  }

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      AtomSectionHeader(title, subtitle: subtitle)
      content
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

private struct ShowcaseStateLabel: View {
  let title: String

  init(_ title: String) {
    self.title = title
  }

  var body: some View {
    Text(title)
      .font(.caption.monospaced())
      .foregroundStyle(.secondary)
      .accessibilityLabel("State: \(title)")
  }
}

private struct TokenColorSample: Identifiable {
  let name: String
  let color: AtomDynamicColor

  var id: String { name }
}

private struct TokenShowcase: View {
  private let colors = [
    TokenColorSample(name: "surfacePage", color: AtomTokens.Color.surfacePage),
    TokenColorSample(name: "surfacePanel", color: AtomTokens.Color.surfacePanel),
    TokenColorSample(name: "surfaceMuted", color: AtomTokens.Color.surfaceMuted),
    TokenColorSample(name: "textPrimary", color: AtomTokens.Color.textPrimary),
    TokenColorSample(name: "textSecondary", color: AtomTokens.Color.textSecondary),
    TokenColorSample(name: "actionPrimary", color: AtomTokens.Color.actionPrimary),
    TokenColorSample(name: "actionDanger", color: AtomTokens.Color.actionDanger),
    TokenColorSample(name: "statusSuccess", color: AtomTokens.Color.statusSuccess),
    TokenColorSample(name: "statusWarning", color: AtomTokens.Color.statusWarning),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Semantic colors") {
        LazyVGrid(
          columns: [GridItem(.adaptive(minimum: 132), spacing: AtomTokens.Space.x3)],
          spacing: AtomTokens.Space.x3
        ) {
          ForEach(colors) { sample in
            TokenColorSwatch(sample: sample)
          }
        }
      }

      ShowcaseSection("Spacing", subtitle: "4-point foundation scale") {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
          TokenMeasure(name: "x1", value: AtomTokens.Space.x1)
          TokenMeasure(name: "x2", value: AtomTokens.Space.x2)
          TokenMeasure(name: "x3", value: AtomTokens.Space.x3)
          TokenMeasure(name: "x4", value: AtomTokens.Space.x4)
          TokenMeasure(name: "x5", value: AtomTokens.Space.x5)
          TokenMeasure(name: "x6", value: AtomTokens.Space.x6)
        }
      }

      ShowcaseSection("Radius") {
        HStack(alignment: .bottom, spacing: AtomTokens.Space.x3) {
          RadiusSample(name: "small", radius: AtomTokens.Radius.small)
          RadiusSample(name: "medium", radius: AtomTokens.Radius.medium)
          RadiusSample(name: "large", radius: AtomTokens.Radius.large)
          RadiusSample(name: "xl", radius: AtomTokens.Radius.extraLarge)
        }
      }

      ShowcaseSection(
        "Display amounts", subtitle: "AtomAmountText, cents small and raised or on the baseline"
      ) {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
          AtomAmountText(13.25, currencyCode: "USD", role: .displayLarge, strong: true)
          AtomAmountText(
            13.25, currencyCode: "USD", role: .displayLarge, strong: true, fraction: .baseline)
          AtomAmountText(1234.5, currencyCode: "EUR", locale: Locale(identifier: "de_DE"))
          AtomAmountText(
            1234.5, currencyCode: "EUR", fraction: .baseline, locale: Locale(identifier: "de_DE"))
          Text("Total balance").atomDisplayFont()
        }
      }

      ShowcaseSection("Typography") {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
          Text("Large title").font(.largeTitle)
          Text("Title 2").font(.title2)
          Text("Headline").font(.headline)
          Text("Body text scales with Dynamic Type.").font(.body)
          Text("Supporting footnote").font(.footnote).foregroundStyle(.secondary)
          Text("MONOSPACED LABEL").font(.caption.monospaced())
        }
      }
    }
  }
}

private struct TokenColorSwatch: View {
  @Environment(\.colorScheme) private var colorScheme
  let sample: TokenColorSample

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
      RoundedRectangle(cornerRadius: AtomTokens.Radius.large)
        .fill(sample.color.resolve(for: colorScheme))
        .frame(height: 64)
        .overlay {
          RoundedRectangle(cornerRadius: AtomTokens.Radius.large)
            .strokeBorder(.primary.opacity(0.12))
        }
      Text(sample.name)
        .font(.caption.monospaced())
        .lineLimit(1)
        .minimumScaleFactor(0.8)
    }
  }
}

private struct TokenMeasure: View {
  let name: String
  let value: CGFloat

  var body: some View {
    HStack(spacing: AtomTokens.Space.x3) {
      Text(name)
        .font(.caption.monospaced())
        .frame(width: 28, alignment: .leading)
      Capsule()
        .fill(.tint)
        .frame(width: value * 4, height: 8)
      Text(value, format: .number)
        .font(.caption.monospacedDigit())
        .foregroundStyle(.secondary)
    }
  }
}

private struct RadiusSample: View {
  let name: String
  let radius: CGFloat

  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      Rectangle()
        .fill(.tint.opacity(0.16))
        .frame(minWidth: 52, minHeight: 52)
        .clipShape(.rect(cornerRadius: radius))
      Text(name)
        .font(.caption2.monospaced())
    }
  }
}

private struct ThemeShowcase: View {
  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      ShowcaseSection("Surface hierarchy") {
        VStack(spacing: 0) {
          ThemeSurface(
            name: "Page",
            color: theme.colors.surfacePage.resolve(for: colorScheme)
          )
          ThemeSurface(
            name: "Panel",
            color: theme.colors.surfacePanel.resolve(for: colorScheme)
          )
          ThemeSurface(
            name: "Muted",
            color: theme.colors.surfaceMuted.resolve(for: colorScheme)
          )
          ThemeSurface(
            name: "Control",
            color: theme.colors.surfaceControl.resolve(for: colorScheme)
          )
        }
        .clipShape(.rect(cornerRadius: AtomTokens.Radius.extraLarge))
      }

      ShowcaseSection("Semantic actions") {
        HStack(spacing: AtomTokens.Space.x3) {
          ThemeColorDot(
            name: "Primary",
            color: theme.colors.actionPrimary.resolve(for: colorScheme)
          )
          ThemeColorDot(
            name: "Success",
            color: theme.colors.statusSuccess.resolve(for: colorScheme)
          )
          ThemeColorDot(
            name: "Warning",
            color: theme.colors.statusWarning.resolve(for: colorScheme)
          )
          ThemeColorDot(
            name: "Danger",
            color: theme.colors.actionDanger.resolve(for: colorScheme)
          )
        }
      }
    }
  }
}

private struct ThemeSurface: View {
  let name: String
  let color: Color

  var body: some View {
    Text(name)
      .font(.subheadline.weight(.medium))
      .padding(AtomTokens.Space.x4)
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(color)
  }
}

private struct ThemeColorDot: View {
  let name: String
  let color: Color

  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      Circle()
        .fill(color)
        .frame(width: 44, height: 44)
      Text(name)
        .font(.caption2)
    }
    .frame(maxWidth: .infinity)
  }
}

private enum ShowcaseButtonVariant: String, CaseIterable, Identifiable {
  case primary
  case neutral
  case secondary
  case destructive
  case outline
  case ghost

  var id: Self { self }

  var value: AtomButtonVariant {
    switch self {
    case .primary: .primary
    case .neutral: .neutral
    case .secondary: .secondary
    case .destructive: .destructive
    case .outline: .outline
    case .ghost: .ghost
    }
  }

  var title: String { rawValue.capitalized }
}

private struct ButtonShowcase: View {
  @State private var lastAction = "Choose an action"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x5) {
      ShowcaseSection("Variants") {
        VStack(spacing: AtomTokens.Space.x3) {
          ForEach(ShowcaseButtonVariant.allCases) { variant in
            AtomButton(
              variant.title,
              variant: variant.value,
              fullWidth: true
            ) {
              lastAction = "\(variant.title) pressed"
            }
          }
        }
      }

      ShowcaseSection("Sizes and states") {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
          AtomButton("Compact", variant: .outline, size: .compact) {}
          AtomButton("Regular", variant: .primary) {}
          AtomButton("Large", variant: .neutral, size: .large) {}
          AtomButton("Loading", variant: .primary, isLoading: true) {}
          AtomButton("Disabled", variant: .outline) {}
            .disabled(true)
        }
      }

      ShowcaseSection("Shapes") {
        HStack(spacing: AtomTokens.Space.x3) {
          AtomButton("Follow", tone: .primary, shape: .round) {}
          AtomButton(tone: .primary, size: .icon, shape: .round, action: {}) {
            Image(systemName: "play.fill")
              .accessibilityLabel("Play")
          }
          AtomButton("Default", emphasis: .outline) {}
        }
      }

      Text(lastAction)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
  }
}

private struct IconButtonShowcase: View {
  @State private var actionCount = 0

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      HStack(spacing: AtomTokens.Space.x3) {
        AtomIconButton("Add", systemImage: "plus", variant: .primary) {
          actionCount += 1
        }
        AtomIconButton("Favorite", systemImage: "star", variant: .outline) {
          actionCount += 1
        }
        AtomIconButton("More actions", systemImage: "ellipsis") {
          actionCount += 1
        }
        AtomIconButton(
          "Loading",
          systemImage: "arrow.clockwise",
          variant: .neutral,
          isLoading: true
        ) {}
      }
      Text("Actions: \(actionCount)")
        .font(.footnote.monospacedDigit())
        .foregroundStyle(.secondary)
    }
  }
}

private struct ActionBarShowcase: View {
  @State private var status = "No action yet"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      AtomActionBar(
        primaryTitle: "Publish",
        primaryAction: { status = "Published" },
        secondaryTitle: "Save draft",
        secondaryAction: { status = "Draft saved" }
      )
      Text(status)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
  }
}

private struct MenuShowcase: View {
  @State private var showsDetails = true
  @State private var lastAction = "No action selected"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      Menu("Project actions", systemImage: "ellipsis.circle") {
        Button("Duplicate", systemImage: "plus.square.on.square") {
          lastAction = "Duplicate selected"
        }
        Toggle("Show details", isOn: $showsDetails)
        Button("Unavailable action") {}
          .disabled(true)
        Divider()
        Button("Delete", systemImage: "trash", role: .destructive) {
          lastAction = "Delete selected"
        }
      }

      Text(lastAction)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
  }
}

private struct WidgetCardShowcase: View {
  var body: some View {
    AtomWidgetGrid {
      AtomWidgetCard {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
          AtomWidgetHeader("Builds", systemImage: "hammer")
          Spacer(minLength: 0)
          Text("12")
            .font(.largeTitle.weight(.semibold))
          Text("passing today")
            .font(.footnote)
            .foregroundStyle(.secondary)
        }
      }
      .atomWidgetSize(.small)

      AtomWidgetCard {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
          AtomWidgetHeader("Reviews", systemImage: "checkmark.bubble")
          Spacer(minLength: 0)
          Text("3")
            .font(.largeTitle.weight(.semibold))
          Text("waiting for you")
            .font(.footnote)
            .foregroundStyle(.secondary)
        }
      }
      .atomWidgetSize(.small)

      AtomWidgetCard {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
          AtomWidgetHeader("Release", systemImage: "shippingbox")
          Spacer(minLength: 0)
          Text("0.2.0-beta.11")
            .font(.title3.weight(.semibold))
          ProgressView(value: 0.7)
            .accessibilityLabel("Release checklist")
        }
      }
      .atomWidgetSize(.medium)

      AtomWidgetCard {
        AtomWidgetStateView(.loading, title: "Loading builds")
      }
      .atomWidgetSize(.small)

      AtomWidgetCard {
        AtomWidgetStateView(.empty, title: "No reviews yet")
      }
      .atomWidgetSize(.small)

      AtomWidgetCard {
        AtomWidgetStateView(
          .error,
          title: "Unable to load the release",
          description: "The server did not respond.",
          onRetry: {}
        )
      }
      .atomWidgetSize(.medium)
    }
  }
}

private struct InformShowcase: View {
  // Its own defaults suite, so the showcase never touches the app's dismissals.
  @State private var store = AtomInformDismissalStore(
    defaults: UserDefaults(suiteName: "atom63.demo.inform") ?? .standard
  )
  @State private var asksForReview = false
  @State private var pointsOutFilters = false

  private var messages: [AtomInformMessage] {
    [
      AtomInformMessage(
        id: "maintenance",
        surface: .banner,
        severity: .warning,
        dismiss: .session,
        content: AtomInformContent(
          title: "Scheduled maintenance",
          body: "Syncing pauses from 02:00 to 03:00 UTC."
        )
      ),
      AtomInformMessage(
        id: "synced",
        surface: .cornerFlyout,
        severity: .success,
        priority: 2,
        dismiss: .session,
        content: AtomInformContent(body: "All projects are synced.")
      ),
      AtomInformMessage(
        id: "offline-edits",
        surface: .cornerFlyout,
        severity: .info,
        priority: 1,
        dismiss: .session,
        content: AtomInformContent(body: "Edits you make offline sync when you reconnect.")
      ),
      AtomInformMessage(
        id: "review",
        surface: .dialog,
        dismiss: .session,
        when: { [asksForReview] _ in asksForReview },
        content: AtomInformContent(
          title: "Enjoying Atom63?",
          body: "A short review helps other teams find the design system.",
          actions: [
            AtomInformAction(id: "later", label: "Not now") {},
            AtomInformAction(id: "review", label: "Write a review", role: .primary) {},
          ]
        )
      ),
      AtomInformMessage(
        id: "filters",
        surface: .spotlight,
        dismiss: .session,
        anchor: "filters",
        when: { [pointsOutFilters] _ in pointsOutFilters },
        content: AtomInformContent(
          title: "Filter your projects",
          body: "Show only active, draft or archived work.",
          systemImage: "line.3.horizontal.decrease.circle"
        )
      ),
    ]
  }

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      Text("While the dialog or the tip is open, the flyouts wait: only one blocking message shows at a time.")
        .font(.footnote)
        .foregroundStyle(.secondary)
      HStack(spacing: AtomTokens.Space.x2) {
        AtomButton(variant: .primary, size: .compact, action: { asksForReview = true }) {
          Text("Ask for a review")
        }
        AtomButton(variant: .outline, size: .compact, action: { pointsOutFilters = true }) {
          Text("Show a tip")
        }
        AtomButton(variant: .outline, size: .compact, action: {
          asksForReview = false
          pointsOutFilters = false
          store.clear()
        }) {
          Text("Reset")
        }
      }
      Color.clear
        .frame(height: 440)
        .overlay(alignment: .top) {
          Label("Filters", systemImage: "line.3.horizontal.decrease.circle")
            .font(.subheadline)
            .padding(AtomTokens.Space.x4)
            .atomInformAnchor("filters")
        }
        .atomInform(messages, route: "/catalog/inform", store: store)
        .background(.quaternary.opacity(0.3), in: .rect(cornerRadius: AtomTokens.Radius.large))
    }
  }
}

private struct SheetShowcase: View {
  @State private var isPresented = false

  var body: some View {
    AtomButton("Open project sheet", variant: .primary) {
      isPresented = true
    }
    .sheet(isPresented: $isPresented) {
      NavigationStack {
        Form {
          Section("Details") {
            LabeledContent("Project", value: "Mobile design system")
            LabeledContent("Status", value: "Draft")
          }
        }
        .navigationTitle("Project details")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
          ToolbarItem(placement: .confirmationAction) {
            Button("Done") {
              isPresented = false
            }
          }
        }
      }
      .presentationDetents([.medium, .large])
    }
  }
}

private struct ConfirmationDialogShowcase: View {
  @State private var isPresented = false
  @State private var outcome = "No decision"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      AtomButton("Delete project", variant: .destructive) {
        isPresented = true
      }
      Text(outcome)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
    .alert("Delete project?", isPresented: $isPresented) {
      Button("Delete", role: .destructive) {
        outcome = "Deletion confirmed"
      }
      Button("Cancel", role: .cancel) {
        outcome = "Deletion cancelled"
      }
    } message: {
      Text("This action cannot be undone.")
    }
  }
}

private struct DestinationLinkShowcase: View {
  private var websiteURL: URL {
    guard let url = URL(string: "https://atom63.io") else {
      preconditionFailure("The Atom63 website URL must remain valid")
    }
    return url
  }

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      NavigationLink {
        Text("Internal destination")
          .navigationTitle("Project")
      } label: {
        Label("Open internal project", systemImage: "arrow.right")
      }

      Link(destination: websiteURL) {
        Label("Open Atom63 website", systemImage: "arrow.up.right")
      }
      .accessibilityHint("Opens outside the app")
    }
  }
}

private enum TabsShowcaseSelection: String {
  case overview
  case activity
  case files
  case members
  case settings
}

private enum TabsShowcaseTravel: String {
  case stays
  case flights
  case cars
  case taxis
}

private enum TabsShowcaseFilter: String {
  case all
  case open
  case closed
}

private struct TabsShowcase: View {
  @State private var selection: TabsShowcaseSelection = .overview
  @State private var travel: TabsShowcaseTravel = .stays
  @State private var filter: TabsShowcaseFilter = .all

  // In-page tabs on iOS. The underline variant is AtomTabRow: section tabs over
  // the content they select, scrolling when they do not fit. The default
  // variant is a segmented picker, for a short second-level filter. TabView is
  // for app-level sections, like the demo's own tab bar.
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      AtomTabRow(
        "Project sections",
        selection: $selection,
        tabs: [
          AtomTab("Overview", value: .overview),
          AtomTab("Activity", value: .activity),
          AtomTab("Files", value: .files),
          AtomTab("Members", value: .members),
          AtomTab("Settings", value: .settings),
        ]
      )
      .accessibilityIdentifier("catalog-tabs")

      Picker("Status filter", selection: $filter) {
        Text("All").tag(TabsShowcaseFilter.all)
        Text("Open").tag(TabsShowcaseFilter.open)
        Text("Closed").tag(TabsShowcaseFilter.closed)
      }
      .pickerStyle(.segmented)

      sectionContent
        .frame(maxWidth: .infinity)

      AtomTabRow(
        "Travel",
        selection: $travel,
        tabs: [
          AtomTab("Stays", systemImage: "bed.double", value: .stays),
          AtomTab("Flights", systemImage: "airplane", value: .flights),
          AtomTab("Cars", systemImage: "car", value: .cars),
          AtomTab("Taxis", systemImage: "car.side", value: .taxis),
        ]
      )
    }
    .frame(minHeight: 220, alignment: .top)
  }

  @ViewBuilder
  private var sectionContent: some View {
    switch selection {
    case .overview:
      ContentUnavailableView(
        "Overview",
        systemImage: "rectangle.grid.1x2",
        description: Text("Project summary and current status.")
      )
    case .activity:
      ContentUnavailableView(
        "Activity",
        systemImage: "clock.arrow.circlepath",
        description: Text("Recent project changes.")
      )
    case .files:
      ContentUnavailableView(
        "Files",
        systemImage: "doc.on.doc",
        description: Text("Documents shared in the project.")
      )
    case .members:
      ContentUnavailableView(
        "Members",
        systemImage: "person.2",
        description: Text("People working on the project.")
      )
    case .settings:
      ContentUnavailableView(
        "Settings",
        systemImage: "gearshape",
        description: Text("Project name, access and notifications.")
      )
    }
  }
}

private struct FormFieldShowcase: View {
  @State private var value = ""

  var body: some View {
    VStack(spacing: AtomTokens.Space.x4) {
      AtomFormField("Project code", supportingText: "Use six letters or digits.") {
        TextField("Project code", text: $value)
          .textInputAutocapitalization(.characters)
      }

      AtomFormField(
        "Project code",
        errorMessage: "Enter a six-character project code."
      ) {
        Text("A63")
          .foregroundStyle(.secondary)
      }

      GroupBox("Grouped Form context") {
        AtomFormField("Project code", supportingText: "Container owns the row surface.") {
          TextField("Project code", text: $value)
            .textInputAutocapitalization(.characters)
        }
        .atomFormPresentation(.grouped)
      }
    }
  }
}

private struct TextFieldShowcase: View {
  @State private var name = "Atom63"
  @State private var email = "invalid-address"
  @State private var password = "password"

  var body: some View {
    VStack(spacing: AtomTokens.Space.x4) {
      AtomTextField("Project name", text: $name, prompt: "Untitled project")
      AtomTextField(
        "Email",
        text: $email,
        prompt: "you@example.com",
        errorMessage: email.contains("@") ? nil : "Enter a valid email address"
      )
      AtomTextField(
        "Password",
        text: $password,
        prompt: "At least eight characters",
        isSecure: true
      )
    }
  }
}

private struct TextEditorShowcase: View {
  @State private var description = ""

  var body: some View {
    AtomTextEditor(
      "Project description",
      text: $description,
      prompt: "Describe the product outcome",
      supportingText: "\(description.count) characters",
      minHeight: 96
    )
  }
}

private struct ToggleShowcase: View {
  @State private var notificationsEnabled = true
  @State private var productUpdatesEnabled = false

  var body: some View {
    VStack(spacing: AtomTokens.Space.x4) {
      AtomToggle(
        "Activity notifications",
        isOn: $notificationsEnabled,
        description: "Receive important account activity."
      )
      AtomToggle(
        "Product updates",
        isOn: $productUpdatesEnabled,
        description: "Occasional design-system release notes."
      )
    }
  }
}

private enum PickerShowcaseValue: String, CaseIterable, Identifiable {
  case active = "Active"
  case draft = "Draft"
  case archived = "Archived"

  var id: Self { self }
}

private struct PickerShowcase: View {
  @State private var selection: PickerShowcaseValue = .draft

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      Picker("Project status", selection: $selection) {
        ForEach(PickerShowcaseValue.allCases) { value in
          Text(value.rawValue).tag(value)
        }
      }

      LabeledContent("Selected value", value: selection.rawValue)

      Picker("Disabled status", selection: $selection) {
        ForEach(PickerShowcaseValue.allCases) { value in
          Text(value.rawValue).tag(value)
        }
      }
      .disabled(true)
    }
  }
}

private struct SearchShowcase: View {
  @State private var query = ""

  private let results = ["Mobile design system", "Portfolio", "OS63"]

  var body: some View {
    NavigationStack {
      List(results.filter { query.isEmpty || $0.localizedStandardContains(query) }, id: \.self) {
        result in
        Text(result)
      }
      .searchable(text: $query, prompt: "Search projects")
      .navigationTitle("Projects")
    }
    .frame(minHeight: 280)
  }
}

private enum CompactSelection: String, CaseIterable, Identifiable {
  case list = "List"
  case grid = "Grid"
  case timeline = "Timeline"

  var id: Self { self }
}

private struct SegmentedControlShowcase: View {
  @State private var selection: CompactSelection = .list

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      Picker("Layout", selection: $selection) {
        ForEach(CompactSelection.allCases) { value in
          Text(value.rawValue).tag(value)
        }
      }
      .pickerStyle(.segmented)

      LabeledContent("Selected layout", value: selection.rawValue)
    }
  }
}

private struct ToggleGroupShowcase: View {
  @State private var selection: CompactSelection = .list

  var body: some View {
    AtomGhostToggleGroup {
      ForEach(CompactSelection.allCases) { value in
        AtomGhostToggleGroupItem(
          value.rawValue,
          isSelected: selection == value,
          action: { selection = value }
        )
        .disabled(value == .timeline)
      }
    }
  }
}

private struct RadioGroupShowcase: View {
  @State private var selection: CompactSelection = .grid

  // An inline Picker shows every option as a row with the selected trait only
  // inside a Form or List; outside one, iOS draws a wheel.
  var body: some View {
    Form {
      Picker("Default project view", selection: $selection) {
        ForEach(CompactSelection.allCases) { value in
          Text(value.rawValue).tag(value)
            .disabled(value == .timeline)
        }
      }
      .pickerStyle(.inline)
    }
    .scrollDisabled(true)
    .frame(height: 240)
  }
}

private struct SliderShowcase: View {
  @State private var priority = 50.0

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      LabeledContent("Priority", value: "\(Int(priority)) percent")
      Slider(value: $priority, in: 0...100, step: 10)
        .accessibilityLabel("Priority")
        .accessibilityValue("\(Int(priority)) percent")

      Slider(value: .constant(30), in: 0...100)
        .disabled(true)
        .accessibilityLabel("Disabled priority")
    }
  }
}

private struct DatePickerShowcase: View {
  private let allowedRange = Date(timeIntervalSince1970: 1_735_689_600)...
  @State private var startDate = Date(timeIntervalSince1970: 1_751_328_000)

  var body: some View {
    DatePicker(
      "Start date",
      selection: $startDate,
      in: allowedRange,
      displayedComponents: .date
    )
  }
}

private struct FormMessageShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x3) {
      AtomFormMessage(
        "Helpful context",
        message: "This information is visible to your collaborators."
      )
      AtomFormMessage(
        "Ready to publish",
        message: "All required fields are complete.",
        tone: .success
      )
      AtomFormMessage(
        "Review required",
        message: "Resolve the highlighted fields before continuing.",
        tone: .error
      )
    }
  }
}

private struct CardShowcase: View {
  @State private var outcome = "No card action yet"

  var body: some View {
    VStack(spacing: AtomTokens.Space.x3) {
      AtomCard {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x2) {
          Text("Mobile design system")
            .font(.headline)
          Text("Native components driven by shared Atom63 intent.")
            .font(.subheadline)
            .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
      }

      AtomCard(action: { outcome = "Profile opened" }) {
        HStack(spacing: AtomTokens.Space.x3) {
          AtomAvatar(name: "You Zhang")
          VStack(alignment: .leading, spacing: AtomTokens.Space.x1) {
            Text("You Zhang").font(.headline)
            Text("Design engineer").font(.footnote).foregroundStyle(.secondary)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
      }
      .accessibilityIdentifier("catalog-interactive-card")

      Text(outcome)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
  }
}

private struct ListRowShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      AtomListRow(
        title: "Mobile design system",
        subtitle: "Shared semantics with native SwiftUI implementation.",
        systemImage: "iphone",
        badge: "Active",
        badgeTone: .success
      )
      Divider()
      AtomListRow(
        title: "Appearance",
        systemImage: "circle.lefthalf.filled",
        showsDisclosure: true
      )
      Divider()
      AtomListRow(
        title: "Accessibility",
        subtitle: "Dynamic Type, VoiceOver, and reduced motion.",
        systemImage: "accessibility"
      )
    }
  }
}

private struct ValueRowShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x3) {
      AtomValueRow("Runtime", value: "Native SwiftUI", systemImage: "swift")
      AtomValueRow("Minimum OS", value: "iOS 17", systemImage: "iphone")
      AtomValueRow("Dynamic Type", value: "Accessibility 5", systemImage: "textformat.size")
      AtomValueRow("Units of measure", value: "Imperial", emphasizesValue: true, showsDisclosure: true)
    }
  }
}

private struct ListSectionShowcase: View {
  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme
  @State private var notifications = true
  @State private var includeSteps = true

  var body: some View {
    VStack(spacing: AtomTokens.Space.x6) {
      AtomListSection {
        HStack(spacing: AtomTokens.Space.x3) {
          AtomAvatar(name: "You Zhang", badge: .dot(accessibilityLabel: "Online"))
          VStack(alignment: .leading, spacing: AtomTokens.Space.x1) {
            Text("You Zhang").font(.headline)
            Text("Account, iCloud and more").font(.footnote).foregroundStyle(.secondary)
          }
        }
        .atomListRowInsets()
        .accessibilityElement(children: .combine)
      }

      AtomListSection("General", footer: "Currency and units apply to every device.") {
        NavigationLink {
          Text("USD")
            .navigationTitle("Currency")
        } label: {
          AtomValueRow("Currency", value: "USD", showsDisclosure: true)
        }
        .accessibilityIdentifier("catalog-list-section-currency")
        AtomValueRow("Appearance", value: "Automatic", showsDisclosure: true)
        AtomValueRow("Start week on", value: "Sunday", emphasizesValue: true, showsDisclosure: true)
      }

      AtomListSection {
        AtomToggle("Notifications", isOn: $notifications)
        AtomListRow(
          title: "Face ID",
          systemImage: "faceid",
          badge: "Set Up",
          badgeTone: .primary,
          showsDisclosure: true
        )
      }

      // surface: .muted — grey cards for a white page.
      AtomListSection("On a white page", surface: .muted) {
        AtomValueRow("Units of measure", value: "Imperial", emphasizesValue: true, showsDisclosure: true)
        AtomToggle("Include steps", isOn: $includeSteps)
      }
      .padding(AtomTokens.Space.x4)
      .background(theme.colors.surfacePanel.resolve(for: colorScheme))
      .clipShape(.rect(cornerRadius: AtomTokens.Radius.large))
    }
  }
}

private struct PageDotsShowcase: View {
  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme
  @State private var page = 0
  private let slides = ["Plan", "Build", "Ship"]

  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      TabView(selection: $page) {
        ForEach(slides.indices, id: \.self) { index in
          Text(slides[index])
            .font(.title2.weight(.semibold))
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(theme.colors.surfaceMuted.resolve(for: colorScheme))
            .clipShape(.rect(cornerRadius: AtomTokens.Radius.large))
            .tag(index)
        }
      }
      .tabViewStyle(.page(indexDisplayMode: .never))
      .frame(height: 160)

      AtomPageDots(count: slides.count, selection: $page)
      AtomPageDots(count: slides.count, selection: $page, tone: .accent)
      AtomPageDots(count: slides.count, selection: $page, shape: .pill)

      AtomPageDots(count: slides.count, selection: $page, tone: .onMedia)
        .frame(maxWidth: .infinity)
        .background(AtomTokens.Color.mediaStage.resolve(for: colorScheme))
        .clipShape(.rect(cornerRadius: AtomTokens.Radius.large))
    }
  }
}

private struct SelectionRowShowcase: View {
  @State private var selection = "native"

  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      AtomSelectionRow(
        "Native SwiftUI",
        subtitle: "Recommended for production apps",
        isSelected: selection == "native"
      ) {
        selection = "native"
      }
      AtomSelectionRow(
        "Web container",
        subtitle: "Reserved for embedded web experiences",
        isSelected: selection == "web"
      ) {
        selection = "web"
      }
    }
  }
}

private struct DisclosureGroupShowcase: View {
  @State private var isExpanded = false

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      DisclosureGroup("Implementation details", isExpanded: $isExpanded) {
        Text("Native SwiftUI renderer with shared product intent.")
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.top, AtomTokens.Space.x2)
      }

      DisclosureGroup("Unavailable details") {
        Text("This content cannot be revealed.")
      }
      .disabled(true)
    }
  }
}

private struct SectionHeaderShowcase: View {
  @State private var message = "No action yet"

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x5) {
      AtomSectionHeader("Projects")
      AtomSectionHeader(
        "Recent work",
        subtitle: "Updated across all connected devices"
      )
      AtomSectionHeader(
        "Collaborators",
        subtitle: "People with access to this project",
        actionTitle: "Manage"
      ) {
        message = "Manage selected"
      }
      Text(message)
        .font(.footnote)
        .foregroundStyle(.secondary)
    }
  }
}

private struct ChipShowcase: View {
  @State private var selection = "All"
  private let options = ["All", "Active", "Draft", "Archived"]

  var body: some View {
    ScrollView(.horizontal) {
      HStack(spacing: AtomTokens.Space.x2) {
        ForEach(options, id: \.self) { option in
          AtomChip(
            option,
            systemImage: option == "All" ? "square.grid.2x2" : nil,
            isSelected: selection == option
          ) {
            selection = option
          }
        }
      }
    }
    .scrollIndicators(.hidden)
  }
}

private struct AmountShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Raised", subtitle: "The default: cents at half size, raised.") {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
          AtomAmountText(13.25, currencyCode: "USD", role: .displayLarge, strong: true)
          AtomAmountText(1234.5, currencyCode: "EUR", locale: Locale(identifier: "de_DE"))
        }
      }
      ShowcaseSection("Baseline", subtitle: "Cents at half size, on the baseline.") {
        VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
          AtomAmountText(
            13.25, currencyCode: "USD", role: .displayLarge, strong: true, fraction: .baseline)
          AtomAmountText(
            1234.5, currencyCode: "EUR", fraction: .baseline, locale: Locale(identifier: "de_DE"))
        }
      }
    }
  }
}

private struct BadgeShowcase: View {
  var body: some View {
    FlowLayout(spacing: AtomTokens.Space.x2) {
      AtomBadge("Neutral")
      AtomBadge("Primary", tone: .primary)
      AtomBadge("Success", tone: .success)
      AtomBadge("Warning", tone: .warning)
      AtomBadge("Danger", tone: .danger)
    }
  }
}

private struct FlowLayout: Layout {
  let spacing: CGFloat

  func sizeThatFits(
    proposal: ProposedViewSize,
    subviews: Subviews,
    cache: inout ()
  ) -> CGSize {
    arrange(proposal: proposal, subviews: subviews).size
  }

  func placeSubviews(
    in bounds: CGRect,
    proposal: ProposedViewSize,
    subviews: Subviews,
    cache: inout ()
  ) {
    let result = arrange(proposal: proposal, subviews: subviews)
    for (index, point) in result.points.enumerated() {
      subviews[index].place(
        at: CGPoint(x: bounds.minX + point.x, y: bounds.minY + point.y),
        proposal: .unspecified
      )
    }
  }

  private func arrange(
    proposal: ProposedViewSize,
    subviews: Subviews
  ) -> (size: CGSize, points: [CGPoint]) {
    let maxWidth = proposal.width ?? .infinity
    var points: [CGPoint] = []
    var cursor = CGPoint.zero
    var rowHeight: CGFloat = 0
    var measuredWidth: CGFloat = 0

    for subview in subviews {
      let size = subview.sizeThatFits(.unspecified)
      if cursor.x > 0, cursor.x + size.width > maxWidth {
        cursor.x = 0
        cursor.y += rowHeight + spacing
        rowHeight = 0
      }
      points.append(cursor)
      cursor.x += size.width + spacing
      rowHeight = max(rowHeight, size.height)
      measuredWidth = max(measuredWidth, cursor.x - spacing)
    }

    return (
      CGSize(width: min(measuredWidth, maxWidth), height: cursor.y + rowHeight),
      points
    )
  }
}

private struct AvatarShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      HStack(alignment: .bottom, spacing: AtomTokens.Space.x4) {
        AvatarSample(name: "You Zhang", size: 36)
        AvatarSample(name: "Atom Sixty Three", size: 44)
        AvatarSample(name: "Design Systems", size: 64)
      }

      ShowcaseStateLabel("badge")
      HStack(alignment: .bottom, spacing: AtomTokens.Space.x4) {
        AtomAvatar(name: "You Zhang", size: 36, badge: .dot(accessibilityLabel: "Online"))
        AtomAvatar(name: "Atom Sixty Three", badge: .dot(accessibilityLabel: "Online"))
        AtomAvatar(
          name: "Design Systems",
          size: 64,
          badge: .count(3, accessibilityLabel: "3 unread messages")
        )
      }

      ShowcaseStateLabel("ring")
      HStack(alignment: .bottom, spacing: AtomTokens.Space.x5) {
        AtomAvatar(name: "Your Story", size: 56, ring: .unseen, ringStyle: storyGradient)
        AtomAvatar(name: "Ada Lovelace", size: 56, ring: .unseen)
        AtomAvatar(name: "Lin Wu", size: 56, ring: .seen)
      }
    }
  }

  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme

  /// A story ring as a gradient of theme colours; a product passes its own.
  private var storyGradient: AnyShapeStyle {
    AnyShapeStyle(
      AngularGradient(
        colors: [
          theme.colors.statusWarning.resolve(for: colorScheme),
          theme.colors.brand500.resolve(for: colorScheme),
          theme.colors.statusWarning.resolve(for: colorScheme),
        ],
        center: .center
      )
    )
  }
}

private struct AvatarSample: View {
  let name: String
  let size: CGFloat

  var body: some View {
    VStack(spacing: AtomTokens.Space.x2) {
      AtomAvatar(name: name, size: size)
      Text(size, format: .number)
        .font(.caption2.monospacedDigit())
        .foregroundStyle(.secondary)
    }
  }
}

private struct AsyncImageShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      ShowcaseStateLabel("remote")
      AtomAsyncImage(
        url: URL(
          string: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900"
        ),
        accessibilityLabel: "Design workspace"
      )

      ShowcaseStateLabel("failure")
      AtomAsyncImage(
        url: URL(string: "https://invalid.atom63.dev/missing.jpg"),
        accessibilityLabel: "Unavailable project image",
        aspectRatio: 3 / 2
      )
    }
  }
}

private struct ContentStateShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x5) {
      VStack(spacing: AtomTokens.Space.x2) {
        ShowcaseStateLabel("empty")
        AtomContentStateView(
          title: "No projects yet",
          message: "Create a project to start building.",
          systemImage: "square.stack.3d.up.slash",
          actionTitle: "Create project"
        ) {}
      }

      Divider()

      VStack(spacing: AtomTokens.Space.x2) {
        ShowcaseStateLabel("error")
        AtomContentStateView(
          title: "Couldn’t load projects",
          message: "Check the connection and try again.",
          systemImage: "wifi.exclamationmark",
          tone: .error,
          actionTitle: "Try again"
        ) {}
      }
    }
  }
}

private struct NoticeShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x3) {
      AtomNotice(
        "Design system connected",
        message: "Shared intent is rendering through native SwiftUI."
      )
      AtomNotice(
        "Changes saved",
        message: "Your project is up to date.",
        tone: .success
      )
      AtomNotice(
        "Offline changes",
        message: "Updates will synchronize when the connection returns.",
        tone: .warning
      )
      AtomNotice(
        "Upload failed",
        message: "Check the connection and try again.",
        tone: .error,
        actionTitle: "Retry"
      ) {}
    }
  }
}

private struct ProgressShowcase: View {
  var body: some View {
    VStack(spacing: AtomTokens.Space.x5) {
      AtomProgressView(
        "Synchronizing", message: "Contacting the remote source", tone: .accent)
      AtomProgressView(
        "Foundation coverage",
        message: "Core mobile product patterns",
        value: 0.72,
        tone: .accent
      )
      AtomProgressView("Upload", message: "3 of 8 files", value: 3, total: 8, tone: .neutral)
    }
  }
}

private struct SkeletonShowcase: View {
  @State private var isLoading = true

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      AtomToggle("Show skeleton", isOn: $isLoading)

      ShowcaseSection("Loading", subtitle: "Shared leading-to-trailing shimmer recipe") {
        VStack(spacing: AtomTokens.Space.x3) {
          AtomSkeletonRow()
          AtomSkeletonRow()
          AtomListRow(
            title: "Loaded project",
            subtitle: "The same anatomy can be redacted.",
            systemImage: "square.stack.3d.up"
          )
          .atomSkeleton(isLoading)
        }
      }

      ShowcaseSection("Reduced motion", subtitle: "Static placeholder, no transition") {
        AtomListRow(
          title: "Reduced motion project",
          subtitle: "The loading shape remains visible without shimmer.",
          systemImage: "figure.walk.motion"
        )
        .atomSkeleton()
        .atomMotionPreference(.reduced)
      }
    }
  }
}

private struct SyncStatusShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x3) {
      ForEach(AtomSyncIntent.allCases, id: \.self) { intent in
        VStack(alignment: .leading, spacing: AtomTokens.Space.x1) {
          ShowcaseStateLabel(intent.rawValue)
          AtomSyncStatusView(intent: intent)
        }
      }
    }
  }
}

private struct PaginationShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x4) {
      ForEach(AtomPaginationIntent.allCases, id: \.self) { intent in
        VStack(alignment: .leading, spacing: AtomTokens.Space.x1) {
          ShowcaseStateLabel(intent.rawValue)
          AtomLoadMoreView(intent: intent) {}
        }
      }
    }
  }
}

private struct ToastShowcase: View {
  @State private var toast: AtomToast?

  private static let tones: [(AtomToastTone, String)] = [
    (.default, "Link copied"),
    (.info, "A new version is available"),
    (.success, "Project saved"),
    (.warning, "Working offline"),
    (.error, "Couldn’t save project"),
    (.loading, "Uploading 3 photos…"),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Tones", subtitle: "The web Toaster's tones, on the default card.") {
        ForEach(Self.tones, id: \.0) { item in
          AtomToastView(AtomToast(message: item.1, tone: item.0))
        }
      }
      ShowcaseSection("Inverse", subtitle: "A compact pill for a short status.") {
        AtomToastView(
          AtomToast(message: "Scheduling message…", systemImage: "clock", variant: .inverse)
        )
      }
      ShowcaseSection("Presented", subtitle: "Swipe up to dismiss. A timed toast leaves after 3 seconds.") {
        AtomButton("Show success toast", variant: .primary) {
          toast = AtomToast(message: "Project saved", tone: .success)
        }
        AtomButton("Show loading toast", variant: .outline) {
          toast = AtomToast(message: "Uploading 3 photos…", tone: .loading, duration: nil)
        }
        AtomButton("Show inverse toast", variant: .outline) {
          toast = AtomToast(
            message: "Scheduling message…",
            systemImage: "clock",
            variant: .inverse
          )
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .topLeading)
    .atomToast($toast)
  }
}

private struct MessageShowcase: View {
  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Thread", subtitle: "Runs join at their shared corners; the last shows the avatar and the tail.") {
        VStack(spacing: AtomTokens.Space.x1 / 2) {
          AtomMessageEvent("Today")
          AtomMessage("Hey!", from: "Ada", position: .first, time: "12:01") { avatar }
          AtomMessage("Are we still on for Saturday?", from: "Ada", position: .middle, time: "12:01") { avatar }
          AtomMessage("I can bring the tent.", from: "Ada", position: .last, time: "12:02") { avatar }
          AtomMessage("Yes, 9am at the station", from: "You", direction: .outgoing, position: .first, time: "12:04", status: .read)
            .padding(.top, AtomTokens.Space.x3)
          AtomMessage("Bring snacks too", from: "You", direction: .outgoing, position: .last, time: "12:04", status: .delivered)
          AtomMessageEvent("Missed voice call · 12:10", systemImage: "phone.arrow.down.left")
            .padding(.vertical, AtomTokens.Space.x3)
          AtomMessage("Sure", from: "You", direction: .outgoing, time: "12:13", status: .sending)
        }
      }
      ShowcaseSection("Delivery states", subtitle: "Each status is named for VoiceOver.") {
        VStack(spacing: AtomTokens.Space.x1) {
          ForEach(AtomMessageDeliveryState.allCases, id: \.self) { state in
            AtomMessage(state.rawValue, from: "You", direction: .outgoing, time: "12:04", status: state)
          }
        }
      }
    }
  }

  private var avatar: some View {
    AtomAvatar(name: "Ada Lovelace", size: 28)
  }
}

private struct StepsShowcase: View {
  private let phases = [
    AtomStep("Topic", state: .done),
    AtomStep("Style", state: .done),
    AtomStep("Render", state: .current),
    AtomStep("Review", state: .todo),
    AtomStep("Publish", state: .todo),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: AtomTokens.Space.x6) {
      ShowcaseSection("Segments", subtitle: "One bar per step, under a list row's title.") {
        AtomSteps(phases)
      }
      ShowcaseSection("Labelled", subtitle: "A numbered marker and a label per step.") {
        AtomSteps(phases, variant: .labelled)
      }
      ShowcaseSection("Accent", subtitle: "When the current step is one of the view's accent cues.") {
        VStack(spacing: AtomTokens.Space.x4) {
          AtomSteps(phases, tone: .accent)
          AtomSteps(phases, variant: .labelled, tone: .accent)
        }
      }
    }
  }
}
