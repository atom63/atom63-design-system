import SwiftUI

/// How a page shows its title. Mirrors `PageTitleDisplay` in `@atom63/ui-foundation`.
public enum AtomPageTitleDisplay: String, CaseIterable, Sendable {
  /// A large title under the bar that collapses into the bar as the page scrolls.
  case large
  /// The title in the bar only.
  case inline
}

extension View {
  /// Titles a page the way `PageTitle` in `@atom63/ui-react` does: inside a
  /// `NavigationStack`, a large title that collapses into the bar on scroll, or
  /// the title in the bar only. Put the page's actions in `.toolbar`; a meta
  /// line goes at the top of the content. On macOS the title is the window's.
  public func atomPageTitle(_ title: String, display: AtomPageTitleDisplay = .large) -> some View {
    #if os(iOS)
      navigationTitle(title)
        .navigationBarTitleDisplayMode(display == .large ? .large : .inline)
    #else
      navigationTitle(title)
    #endif
  }

  /// Insets content from the screen edges by the page gutter
  /// (`AtomTokens.Layout.pageGutter`, `--a63-page-gutter` on the web), as
  /// `Container` does in `@atom63/ui-react`. Grouped `AtomListSection`s and
  /// native `List` sections inset themselves; use it for the rest of a page.
  public func atomPageGutter() -> some View {
    padding(.horizontal, AtomTokens.Layout.pageGutter)
  }
}
