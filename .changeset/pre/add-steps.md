---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': patch
---

Add Steps, where a task stands in a short, fixed sequence of steps. Pass `steps` as `{ label, state }` items, each `done`, `current` or `todo`. `variant="segments"` (the default) draws one equal bar per step, compact enough for a list row; `variant="labelled"` draws a numbered marker and a label per step, and fits five steps on a phone. It is neutral by default; `tone="accent"` uses the primary fill. It renders an ordered list with `aria-current="step"` on the current step, names its position ("Step 3 of 5") and marks done steps through the new `stepOf` and `stepDone` UIProvider labels. `doneIcon` replaces the check. SwiftUI gets `AtomSteps`.
