# Thread 2026-12-24: four repo workflow fixes

A project thread. The weekly retro proposed the fixes as atom63/harness issues 99, 100, 102 and 120; the harness
project relayed that YZ picked "按推荐：做 5 关 2" on its decision card, and these four belong to this repo.

## Outcome

- `.gitignore` ignores `node_modules` when it is a symlink too, as in a worktree.
- The trusted-publisher table in `release-automation.md` gained `design`, `cli` and `create`. Tests hold that table
  and the changeset list in `AGENTS.md` to `published-packages.mjs`.
- `pnpm ds:new` runs `@atom63/eslint-plugin generate:data` and `@atom63/cli generate:index` itself, before the builds.
- The CLI's "scanner is missing" test runs without `NODE_PATH`, so it passes in the cloud container, whose global
  ESLint it used to find. A second case puts an ESLint on `NODE_PATH` to hold the isolation.

## Gotchas worth keeping

- The agent index holds each component's story source, so a story edit makes it stale as well as a contract change.

## Open

- `pnpm ds:new` still stops at `pnpm api:report` in a fresh checkout: the report also reads the builds of `mdx`,
  `inform`, `agent` and `widgets`, which the scaffold doesn't build. Build those four first until that is fixed.
