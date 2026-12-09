This app is built on the Atom63 design system. Components come from `@atom63/ui-react`, tokens
from `@atom63/styles`, and long-form content from `@atom63/mdx`.

## Project

- `pnpm dev` runs the site; `pnpm typecheck`, `pnpm check` and `pnpm build` must pass before a change is done. `pnpm check`
  (`atom63 check`) runs the Atom63 rules on the scripts and stylesheets and checks every `atom63` command in
  these docs; fix what it names rather than silencing a rule. The agent hooks in `.claude`, `.codex` and
  `.cursor` run it on each file an agent edits, and the git pre-commit hook runs it on the staged files.
- Routes live in `src/router.tsx`, pages in `src/pages`, and shared pieces in `src/components`.
  A site page is a child of `siteRoute`, which draws the header and footer; a full-window page,
  such as an AppView, is a child of `rootRoute` and draws no site chrome.
- Content is MDX in `src/content`. The file name is the slug; the frontmatter fields are the ones
  the loader next to the folder reads (`posts.ts` or `docs.ts`).
- Mode and theme are set once in `src/theme.tsx` through `Atom63Theme`. Style with tokens and the
  Tailwind utilities mapped onto them (`bg-background`, `text-muted-foreground`, `border-border`).
- `npx shadcn add <component>` works (see `components.json`). Use it only for something the design
  system does not offer; its components pick up the same tokens through the shadcn bridge.

