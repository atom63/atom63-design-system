---
'@atom63/ui-react': minor
---

The error severity is now named `error`, as every other status list in the design system names it (Alert, Toast, FeedbackState, ChatSteps). `InformSeverity` is `'info' | 'success' | 'warning' | 'error'`, surfaces render `data-severity="error"`, and the part classes are `a63-Inform-border-error` and `a63-Inform-text-error`. Surfaces and messages still accept `danger` through the new `InformSeverityInput` type and read it as `error`; `danger` is deprecated and will be removed in a later release. `informSeverity()` normalises a severity the same way.
