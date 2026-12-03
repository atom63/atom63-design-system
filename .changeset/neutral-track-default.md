---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/ui-ios': minor
---

**Breaking:** `Slider` and `Progress` default to `tone="neutral"` (the primary text colour) instead of the accent, as rule 5 asks: the accent is for one or two cues per view. Pass `tone="accent"` where the slider or bar is one of them. iOS follows: `AtomProgressView` and `atomSliderTone(_:)` default to `.neutral`.

Contract names follow `check:contract-consistency`, which now also reads lists named `*Sizes` and `*Tones` and holds the resting tone to `neutral`:

- `SidebarMenuButton` and `SidebarMenuRow` sizes are `sm`, `md`, `lg`; `size="default"` still works and renders `data-size="md"` (style `[data-size='md']` instead of `'default'`).
- The Toaster contract's plain tone is `neutral` (`toasterTones`); `default` stays as a deprecated alias. Nothing renders differently: the tones map to `toast()` and its helpers, not to a prop.
