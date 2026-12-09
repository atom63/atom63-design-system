---
'@atom63/cli': patch
---

New command `atom63 gap <what is missing>` (also an MCP tool). When the system has no token, component, variant or pattern for what a screen needs, it drafts an issue labelled `source-gap` in atom63-design-system (title, body, a prefilled link and a `gh` command) instead of a local value. The `tokens-only` rule and the AGENTS.md block now point agents to it.
