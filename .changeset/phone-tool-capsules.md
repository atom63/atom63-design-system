---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-react": patch
---

Phone sizes are what they say. `1rem` stays 16px when `<html>` carries `data-a63-form-factor="phone"`, so a menu row is 44px instead of 46.75px. Menu rows on a phone have 12px beside their text instead of 6px. In a macOS window's toolbar on a phone, the capsule is 44px tall and a tool that is on sits 4px inside it with a corner that follows the capsule's. The bar's two ends have the same inset on a phone, and a menu's divider starts with the text of its rows.
