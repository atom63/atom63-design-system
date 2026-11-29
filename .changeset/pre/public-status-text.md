---
'@atom63/styles': patch
'@atom63/cli': patch
---

The status text tokens `--a63-text-warning`, `--a63-text-success` and `--a63-text-info` join the public tier, next to `--a63-text-danger`. They are the only status colours that keep AA 4.5:1 for text, so products need them; `atom63 token` now reports them as public and stable, and `check:craft` no longer flags them as internal. The public tier now has 62 tokens, with a ceiling of 64.
