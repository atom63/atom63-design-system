---
'@atom63/ui-react': patch
'@atom63/design': patch
---

InputOTP draws its boxes, current and refused edges, disabled fade and separators from a recipe. Its
private `--otp-*` custom properties become the recipe slots `--input-otp-border`, `--input-otp-accent`,
`--input-otp-ring` and `--input-otp-slot-size`. No computed style changes.
