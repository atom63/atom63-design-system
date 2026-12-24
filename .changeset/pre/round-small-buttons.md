---
'@atom63/ui-react': patch
'@atom63/design': patch
---

A small Button keeps its round shape: `shape="round"` and `variant="dashed"` are a circle or a pill at `xs`, `sm`, `icon-xs` and `icon-sm` again. The small sizes' own radius had overridden it since beta.62, so ChatComposer's send button was a rounded square and ChatSuggestions were not pills.
