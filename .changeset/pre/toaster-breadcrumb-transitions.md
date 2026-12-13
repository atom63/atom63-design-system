---
'@atom63/ui-foundation': patch
---

Toaster's cross-renderer contract gains the shared outcome `dismissal-is-reported`: its close and
cancel buttons report a dismissal, its action button reports the action and then dismisses the toast.
The Toaster and Breadcrumb specs now write their behaviour as transitions, so every renderer runs them.
