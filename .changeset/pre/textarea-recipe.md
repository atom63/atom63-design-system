---
'@atom63/ui-react': patch
---

Textarea's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. Its private custom properties are renamed from `--field-*` to `--textarea-*` (`--textarea-background`, `--textarea-border`, `--textarea-radius`, …), the prefix every recipe slot takes.
