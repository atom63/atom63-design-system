---
'@atom63/ui-react': minor
---

`@atom63/ui-react/theme` exports `PERSONALIZATION_AXES`, every value each personalization axis accepts, and `parsePersonalization(input, defaults)`, which keeps only valid values from untrusted input (stored JSON, a cookie, a query) and takes the rest from `defaults`. The personalization controller now reads its stored state through it, so a stale or unknown value no longer reaches `applyPersonalization`.
