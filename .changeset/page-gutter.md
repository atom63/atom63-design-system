---
'@atom63/styles': minor
'@atom63/ui-react': minor
---

New public token `--a63-page-gutter`: the inline padding between page content and the screen edge, 24px and 16px on a phone screen (`[data-a63-form-factor='phone']`, which `AppView layout="phone"` stamps). `Container` pads inline by it, so a phone page gets the iOS layout margin; nothing changes outside a phone. SwiftUI reads the same value as `AtomTokens.Layout.pageGutter`.
