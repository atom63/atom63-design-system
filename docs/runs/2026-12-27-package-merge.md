# Fewer packages: 14 to 10 (2026-12-27)

YZ, 2026-12-27: 「有什么是可以合并+减少的」, on the logo: 「logo是否还有必要存在现在有了单独的 atom63-brand repo了」, and on the plan: 「可以，全面update一下，然后合并那块我同意你的方案」.

## Outcome

- **#1056** (with atom63-creative #462): `@atom63/logo` is gone. atom63-brand is the one source of the logo; the docs
  site keeps a committed copy taken at a pinned commit, and atom63-creative reads atom63-brand itself.
- **#1057**: `@atom63/inform`, `@atom63/widgets` and `@atom63/desktop` are the beta entries `/inform`, `/widgets` and
  `/desktop` of `@atom63/ui-react`, each with its own stylesheet (`inform.css`, `widgets.css`, `desktop.css`). npm gets
  9 packages instead of 11.
- An app that imports none of the three ships none of their code: a bundle of everything the root exports holds none of
  their class names. The published total went from 140 kB to 167 kB gzip, and the budget followed it to 168.
- Kept apart, and why: `styles` and `design` are sources that Rune also reads; `mdx` carries Shiki and Mermaid; `agent`
  has no UI; `eslint-plugin`, `cli` and `create` are used alone; `templates` is private and has two readers.
- The beta with these entries went out the same day (styles beta.51, ui-react beta.67), approved by YZ on a card.
- **atom63-vite #714** moves atom63.io and OS63 to it. The registry smoke test imports the three entries from npm.

## What broke, and the gotchas

- `changeset version` stops when a changeset names a package that left the workspace, and the released ones in
  `.changeset/pre` count. Removing a package means editing them too; a dry run in a scratch clone shows it.
- Tailwind reads every scanned file as class names and theme variables, tests and comments included. The moved files
  put 98 lines nobody needs into `utilities.css`, and a `--shadow-sm` in a test's CSS string gave one swatch of the
  Shadow Scale story a shadow. Both scans now leave those files out.
- The golden cell tests in `packages/styles` import another package's CSS by relative path, which a search for
  `packages/<name>` does not find. One import that does not resolve makes every cell after it wait 30 seconds, so the
  `styles` job ran into its 20 minute limit and was cancelled instead of naming the file.
- An entry kept out of the root still counts in the all-files size check, but not in the per-import ones.
- The registry smoke test cannot import a new entry before the release that adds it. The packed smoke test covers it
  until then.
- The same beta gave a stopped answer the status `stopped` in `@atom63/agent`. A host that saves only `complete`
  answers loses the stopped ones, and one that draws every message shows an empty bubble. Only atom63-vite's own test
  caught it; `git grep "'complete'"` in a host finds the places.

## Still open

- Deprecate `@atom63/inform` and `@atom63/widgets` on npm (Mac mini, passkey).
- The Shadow Scale story draws no shadows: Tailwind emits `--shadow-*` only when a class uses it, and the story reads
  the variables. It did so before this work.
- `ui-foundation` could join ui-react too, since only the `create` starter imports it directly. It is in the 1.0 scope
  YZ set on 2026-12-15, so it was left alone.
