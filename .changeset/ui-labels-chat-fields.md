---
'@atom63/ui-react': patch
---

Note for 0.2.0-beta.45, whose changelog left this out: `UILabels` gained two required fields, `jumpToLatest` (ChatConversation's button that scrolls back to the newest turn) and `suggestions` (the ChatSuggestions group). `UIProvider labels` takes a partial set, so passing labels there needs no change; code that builds a complete `UILabels` object of its own (a translation typed as `UILabels`) must add both, or spread `defaultUILabels` first.
