# @atom63/cli

Look up Atom63 components, tokens, examples and docs from the command line, or let a coding agent do it over MCP. The
answers ship in the package, so it needs no network.

```bash
pnpm add -D @atom63/cli@beta
pnpm exec atom63 build billing settings page
pnpm exec atom63 component dialog
```

## Usage

In this repo, run it through the root script:

```bash
pnpm atom63 build billing settings page
pnpm atom63 template settings-page
pnpm atom63 copy settings-page src/templates
pnpm atom63 search date picker
pnpm atom63 component dialog
pnpm atom63 example badge Sizes
pnpm atom63 token --a63-surface-page
pnpm atom63 docs theme-system
pnpm atom63 api AtomWidgetCard
pnpm atom63 api @atom63/ui-react/media
pnpm atom63 rules
pnpm atom63 gap a token for the gap between a label and its hint --kind token
pnpm atom63 manifest --json
```

In another project, install it as a dev dependency and run it with `pnpm exec`:

```bash
pnpm add -D @atom63/cli@beta
pnpm exec atom63 build billing settings page
```

Every command takes `--json` and prints one typed envelope on stdout, `{ "type": …, "data": … }`.
Failures print `{ "type": "error", "data": { "code", "message", "suggestions" } }`. The exit code
is 0 for an answer, 1 for a failed query (for example an unknown component) and 2 for a wrong
command line. `manifest` lists every command, argument, flag, response type and error code.
Error codes are append-only: once shipped, a code keeps its meaning. The command table in
`src/commands.mjs` defines the CLI and the manifest, and it will define the MCP tools too.

## The optical pass

`atom63 optical <url>` opens a running page with the project's own Playwright, at phone and desktop width, and lists
near misses: two edges 4px apart are a mistake, two edges 40px apart are a layout. It exits 1 when it finds one.

```bash
pnpm exec atom63 optical http://localhost:5173/settings --margin 16 --shots shots/settings
```

`--margin` is the page margin when you know it; without it, the edge most lines share counts. `--scope` measures one
part, `--ignore` leaves parts out, and `--shots` saves the page and enlarged crops of it in light and dark. A menu or a
window has to be open to be measured, so a project's own Playwright test can run the same rules in any state:

```js
import { measureOptical } from '@atom63/cli/optical'

const findings = await page.evaluate(measureOptical, { margin: 16, scope: '[role="dialog"]' })
```

It measures what can be measured. Whether a screen looks right is still for a pair of fresh eyes on the crops.

## MCP

`atom63 mcp` serves the same commands as MCP tools over stdio, built with
`@modelcontextprotocol/server` v2. Each tool has the command's name and a typed input schema, and
it is marked read-only; `copy` and `optical`, which write files, are left out. The result carries the CLI's text as `content` and the `{ type, data }`
envelope as `structuredContent`. A failed query is an `isError` result that holds the error
`code`.

This repo's `.mcp.json` registers the server for Claude Code; approve it once when Claude Code
asks. In another project, add it by hand, for example:

```bash
claude mcp add atom63 -- node /path/to/atom63-design-system/packages/cli/src/bin.mjs mcp
```

## Checking a project

`atom63 check [paths…]` holds a project that builds on Atom63 to the system's rules, in one report
with one exit code (`check.report`; exit 1 when anything is an error). It runs:

- the project's own ESLint with its own config on scripts (the `@atom63/eslint-plugin` rules,
  `unknown-token` included);
- the plugin's craft scanner on stylesheets, the scan `atom63-craft-css` runs, with undefined
  `--a63-*` names reported as `unknown-token`;
- command replay: every `atom63 <command>` in a code span or block of the project's Markdown must
  be a command in the manifest, with flags it takes.

The report also lists the composition policies (`policies`: how components combine in a view, from
`packages/design/policies/composition.json`), each with its budget. A policy that lint holds shows
how many findings break it; one that only a render or a review can hold (the accent-cue budget, one
boundary per surface, hierarchy) is listed as not checked here, so a pass never claims a budget it
did not test. The text report prints them for a whole-project check only; an edit hook gets its
findings alone.

With no paths it checks the whole project; `--changed` checks git's changed and untracked files
and `--staged` its staged ones (read with `-z`, so non-ASCII names work). A path that does not
exist fails with `check.path_not_found`, one outside the project with `check.path_outside_project`;
a named file is checked even in a dot folder, which the whole-project walk and git modes skip. ESLint and the plugin are resolved from the project, so
the check agrees with its `pnpm lint`; one it needs and cannot find fails the check with
`check.missing_dependency`, naming what to install. It never fixes.

`atom63 hook <claude|codex|cursor>` is the after-edit hook for a coding agent: it reads the agent's
hook payload on stdin, checks the files the edit touched and hands the report back the way that
agent reads it (Claude Code: exit 2 with the report on stderr; Codex: `{ decision: "block",
reason }`; Cursor, on `afterFileEdit`: `{ additional_context }` plus the report on stderr, though
Cursor documents no output for that event). The `@atom63/create` starter wires all three and a
git pre-commit hook. `src/check.mjs` and `src/hook.mjs` hold the logic; `test/fixtures/check` holds
the clean and known-bad projects their tests run on.

`atom63 gap <what is missing>` is the path to take when the system has no token, component,
variant or pattern for what a screen needs (ADR 0010). Instead of a local value, it drafts an issue
labelled `source-gap` in atom63-design-system: the title and body, a prefilled new-issue link and a
`gh issue create` command (`gap.report`). `--kind`, `--where` and `--tried` fill in what kind of
thing is missing, where it is needed and the local value it replaces. It opens nothing itself, so
the MCP server serves it too.

## Keeping the index current

The index is generated from the component catalog and docs helpers in `apps/docs`, the contracts
in `@atom63/ui-foundation`, the token manifest in `@atom63/styles` and the co-located stories. CI fails when it is stale:

```bash
pnpm --filter @atom63/cli generate:index
pnpm check:agent-index
```

Search quality is pinned by the golden queries in `src/core.test.mjs`. When a query should find a
component by another word, add it to `synonyms` in `src/synonyms.mjs` and to the golden list.
When it should find a token, docs page, story example or template that no component name leads to
(`gradient`, `price cents`, `bottom sheet`), add a `topics` entry there instead; its entries
rank first, in order, with a note that says what to use, and the topic golden list pins them.

## What is in the package

Released on the `beta` tag with the other packages, starting at `0.1.0-beta.0`. Status by step:

1. **Agent index and query core.** `generated/agent-index.json` holds every answer, so queries
   need no repo, network or build. `src/core.mjs` exposes `search`, `component`, `example`,
   `token`, `docsPage` and `rules`. Each returns `{ type, data }` or throws an `AtomError` with a
   stable `code`.
2. **The `atom63` command.** See above.
3. **`atom63 mcp`**, an MCP server over stdio. See above.
4. **`atom63 agents`**, the AGENTS.md section generated from `src/rules.mjs` (itself generated from
   `packages/design/rules/agent-rules.json` in this repository). It covers how to query the system
   and the rules with their reasons, and sits between `atom63:agents` markers so it can be kept in
   sync. Paste it into a consuming project's AGENTS.md. This repo's own
   `AGENTS.md` embeds it, and `pnpm check:agents-md` fails when it is stale.
5. **Templates.** The index holds every page and block in `@atom63/templates`, with its source
   files and the components and blocks it uses (derived from its imports). `atom63 template`
   lists or shows them (a shown template carries its blocks' files too, since templates are
   copy-only and ship in no package), `atom63 copy` writes one and the blocks it uses into a
   project, and
   `atom63 build <idea>` returns a kit: the closest pages and blocks, the components they use,
   the foundation and the rules. `search` finds templates too.
6. **Public API.** The index lists the exports of every published JavaScript entry point, each
   mapped to a docs page. `atom63 api <name>` answers an export or a whole entry point, and
   `search` finds them by name. The index build fails on an entry point with no docs page.

The plan and its decisions are in [`docs/design-system/agent-interface-plan.md`](https://github.com/atom63/atom63-design-system/blob/main/docs/design-system/agent-interface-plan.md).
