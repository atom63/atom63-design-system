---
'@atom63/ui-ios': minor
---

Every public color token now reaches `AtomTokens.Color`: the category palette (`categoryGreen`, `categoryGreenSubtle`, `categoryGreenSubtleForeground`, …), the chart series (`chart1`–`chart5`), the full brand ramp, and the status text, selection and media roles that were missing. Add `AtomTokens.Motion.Duration` (`instant`, `fast`, `normal`, `slow`, `overlay`, in seconds) and `AtomTokens.Motion.Ease` (`standard`, `emphasized`, `overlay`) from the public `--a63-motion-*` tokens. The generator now fails when a public token group has no Swift tokens and no stated reason, so the tier and Swift stay in step.
