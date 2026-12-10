---
'@atom63/styles': patch
---

Each rule of the generated token CSS now starts with a `/* source: <file>#<JSON pointer> */` comment naming the part of the DTCG source it comes from. Every entry of `generated/atom63.tokens.json` has a new `source` field with the same value; a hand-written `*.native.css` value names its own file. No token value changes.
