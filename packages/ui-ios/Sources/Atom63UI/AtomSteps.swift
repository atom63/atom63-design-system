import SwiftUI

/// Where a step stands in an `AtomSteps` sequence. Mirrors `StepState` in
/// `@atom63/ui-foundation`.
public enum AtomStepState: String, CaseIterable, Sendable {
  case done
  case current
  case todo
}

/// How `AtomSteps` draws its steps. Mirrors `StepsVariant` in `@atom63/ui-foundation`.
public enum AtomStepsVariant: String, CaseIterable, Sendable {
  /// One equal bar per step, compact enough for a list row.
  case segments
  /// A numbered marker and a label per step, for a header.
  case labelled
}

/// One step of an `AtomSteps` sequence.
public struct AtomStep: Hashable, Sendable {
  public var label: String
  public var state: AtomStepState

  public init(_ label: String, state: AtomStepState) {
    self.label = label
    self.state = state
  }
}

/// Where a task stands in a short, fixed sequence of steps: which are done, which one is current
/// and which are still to do. Mirrors `Steps` in `@atom63/ui-react`; the shared intent lives in the
/// cross-renderer contract. For a continuous amount, use `AtomProgressView`.
public struct AtomSteps: View {
  @Environment(\.atomTheme) private var theme
  @Environment(\.colorScheme) private var colorScheme

  private let steps: [AtomStep]
  private let variant: AtomStepsVariant
  private let tone: AtomTrackTone

  public init(
    _ steps: [AtomStep],
    variant: AtomStepsVariant = .segments,
    tone: AtomTrackTone = .neutral
  ) {
    self.steps = steps
    self.variant = variant
    self.tone = tone
  }

  public var body: some View {
    Group {
      switch variant {
      case .segments:
        segments
      case .labelled:
        labelled
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(accessibilityLabel)
    .accessibilityValue(accessibilityValue)
  }

  private var segments: some View {
    HStack(spacing: AtomTokens.Space.x1) {
      ForEach(Array(steps.enumerated()), id: \.offset) { _, step in
        Capsule()
          .fill(segmentColor(step.state))
          .frame(height: 4)
          .frame(maxWidth: .infinity)
      }
    }
  }

  private var labelled: some View {
    HStack(alignment: .top, spacing: 0) {
      ForEach(Array(steps.enumerated()), id: \.offset) { index, step in
        VStack(spacing: AtomTokens.Space.x2) {
          ZStack {
            HStack(spacing: 0) {
              connector(visible: index > 0, reached: step.state != .todo)
              Color.clear.frame(width: markerSize)
              connector(
                visible: index < steps.count - 1,
                reached: index + 1 < steps.count && steps[index + 1].state != .todo
              )
            }
            marker(index: index, state: step.state)
          }

          Text(step.label)
            .font(.caption.weight(step.state == .current ? .semibold : .regular))
            .foregroundStyle(
              (step.state == .current ? theme.colors.textPrimary : theme.colors.textSecondary)
                .resolve(for: colorScheme)
            )
            .lineLimit(1)
            .truncationMode(.tail)
        }
        .frame(maxWidth: .infinity)
      }
    }
  }

  private let markerSize: CGFloat = 24

  private func marker(index: Int, state: AtomStepState) -> some View {
    ZStack {
      Circle().fill(markerFill(state))
      if state == .current {
        Circle().strokeBorder(fill, lineWidth: 2)
      }
      if state == .done {
        Image(systemName: "checkmark")
          .font(.system(size: 11, weight: .bold))
          .foregroundStyle(onFill)
      } else {
        Text("\(index + 1)")
          .font(.caption2.weight(.semibold).monospacedDigit())
          .foregroundStyle(
            (state == .current ? theme.colors.textPrimary : theme.colors.textSecondary)
              .resolve(for: colorScheme)
          )
      }
    }
    .frame(width: markerSize, height: markerSize)
  }

  private func connector(visible: Bool, reached: Bool) -> some View {
    Capsule()
      .fill(visible ? (reached ? fill : track) : Color.clear)
      .frame(height: 2)
      .frame(maxWidth: .infinity)
      .padding(.horizontal, AtomTokens.Space.x1)
  }

  private var fill: Color {
    switch tone {
    case .accent:
      theme.colors.actionPrimary.resolve(for: colorScheme)
    case .neutral:
      theme.colors.actionNeutral.resolve(for: colorScheme)
    }
  }

  private var onFill: Color {
    switch tone {
    case .accent:
      theme.colors.actionPrimaryForeground.resolve(for: colorScheme)
    case .neutral:
      theme.colors.actionNeutralForeground.resolve(for: colorScheme)
    }
  }

  private var track: Color {
    theme.colors.surfaceMuted.resolve(for: colorScheme)
  }

  private func segmentColor(_ state: AtomStepState) -> Color {
    switch state {
    case .done:
      fill
    case .current:
      fill.opacity(0.5)
    case .todo:
      track
    }
  }

  private func markerFill(_ state: AtomStepState) -> Color {
    switch state {
    case .done:
      fill
    case .current:
      theme.colors.surfacePage.resolve(for: colorScheme)
    case .todo:
      track
    }
  }

  private var reachedIndex: Int {
    if let current = steps.firstIndex(where: { $0.state == .current }) { return current }
    return max(steps.lastIndex(where: { $0.state == .done }) ?? 0, 0)
  }

  private var accessibilityLabel: String {
    "Step \(reachedIndex + 1) of \(steps.count)"
  }

  private var accessibilityValue: String {
    guard steps.indices.contains(reachedIndex) else { return "" }
    return steps[reachedIndex].label
  }
}
