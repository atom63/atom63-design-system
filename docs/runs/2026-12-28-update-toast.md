# The update toast on every site (2026-12-28)

YZ: 「让ds修好 然后ds去通知update endpoitns」, 「还有其他endpoitn的更新提示也要update」 and 「还有learn那边的notes和tips，website那边的portfolio」.
The agent read "endpoints" as the sites people keep open in a tab.

## Outcome

- **The fix** (#1086, issue #1085), in ui-react beta.72: the `useAppUpdate` toast always has a close button that works by
  keyboard. Closing means "later": the same deploy stays quiet and the next one is offered. A `position` moves this
  toast alone.
- **The sites:**

| Site | State |
| --- | --- |
| system.atom63.io | had none; #1088, deployed with the beta |
| os.atom63.io | its own code, with a random build id and one prompt for two open tabs; atom63/os63 #23 |
| atom63.io | its own hook with a random build id, now the design system's; atom63-vite #750 |
| portfolio.atom63.io | a page without React, with its own notice (atom63-vite #749) that stopped for good once dismissed; fixed in #750 |
| tools.atom63.io | had none; atom63/tools #89, at the top on a phone, where the bottom holds the tab bar |
| tips.atom63.io, notes.atom63.io | changed by the project that owns them, from written steps |
| learn.atom63.io | paused, not touched |
| creative board, harness pages, resume.atom63.io | left out: frozen, opened only when needed, and one page without the design system |

## Gotchas

- A build id must come from the commit. A random one tells every open tab about a rebuild of the same code.
- A Toaster's own `closeButton={false}` hid the only way out of a toast that never leaves, so the hook sets it.
- Sonner stacks toasts that carry an explicit position apart from those that take the Toaster's. Passing the same
  position as the Toaster makes the two overlap, so leave it out.
- Sonner gives the focus back by itself, a moment after the toast goes. A test has to wait for it.
- The first deploy with a new manifest is announced to nobody: tabs opened before it have no watcher, or look for the old
  field.
- The docs site imports `buildManifest` from source: its Vercel build does not build ui-react first.
- `visual/app-update.visual.ts` acts out three deploys on the built docs site. atom63/tools does the same in
  `verify:stale-chunk`.

## Open

- tips and notes take beta.72 in their own project.
