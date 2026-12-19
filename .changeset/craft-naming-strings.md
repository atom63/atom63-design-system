---
'@atom63/eslint-plugin': patch
---

The source rules no longer read a string that names something as a class list. The value of an `id`, `key` or `name` (`id: 'ease-in-out'`, `<input name="shadow-lg">`) and a key read out of a map (`tokens['text-primary']`) are skipped, so `raw-motion`, `token-role` and the other utility rules stop flagging identifiers that happen to look like utilities. The same words in a class string, an array or a `cva()` map are still flagged.
