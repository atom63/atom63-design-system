# Agent guide: Atom63 design system

This repository is the Atom63 design system: one token architecture rendered in React.
[CONTRIBUTING.md](./CONTRIBUTING.md) is the full contributor guide; this file is the short
version for coding agents.

## Where things live

| Path | Contents |
| --- | --- |
| `packages/styles` | `@atom63/styles`: the CSS and manifest generated from the DTCG token sources in `packages/design/tokens` |
| `packages/ui-foundation` | `@atom63/ui-foundation`: the component contracts generated from `packages/design` (`src/components/<name>/<name>-contract.ts`) and the cross-renderer contracts |
| `packages/ui-react` | `@atom63/ui-react`: React components, recipes (`<name>.css`), stories and tests. Beta entries of their own: `/inform` (messages: registry, arbiter, surfaces), `/widgets` (widget units, card, states, hosted shell) and `/desktop` (an app window and its commands, after macOS or Windows) |
| `packages/mdx` | `@atom63/mdx`: MDX prose components and blocks |
| `packages/agent` | `@atom63/agent`: the headless agent (chat) runtime and its React hooks, with no UI |
| `packages/cli` | `@atom63/cli`: the `atom63` CLI and MCP server that answer questions about the system |
| `apps/docs`, `apps/storybook` | Docs site, Storybook with render/axe/visual tests |
| `scripts/design-system` | Audits, guardrails and the `ds:new` scaffold |

## How to work here

- **Read the shared context first.** Before DS work, read on `origin/main`:
  [`docs/design-system/DECISIONS.md`](docs/design-system/DECISIONS.md) (YZ's decisions),
  the "Current state" and "Outcomes" sections of
  [`docs/design-system/roadmap-next.md`](docs/design-system/roadmap-next.md) (goals, plans in flight, open
  questions) and the latest record in [`docs/runs/`](docs/runs/). Agent memory is kept per start folder and
  other sessions may see none of it, so DS facts live in these files, not in memory. A new decision of YZ's goes into
  `DECISIONS.md` in a small docs pull request of its own (it is a user-approved file), not inside a feature
  pull request.
- **Two record-only docs changes merge on green CI without asking YZ again:** lines in `DECISIONS.md` that only
  quote an answer YZ already gave, and lines in `roadmap-next.md` that only record a result or a status. A decision
  that adds interpretation or extends the answer, and any change to goals, order or scope, still goes to YZ first.
- **Every piece of work ends with a record in `docs/runs/`** (a project thread, a single session):
  `docs/runs/<date>-<slug>.md` with the outcome (pull requests), YZ's decisions in his words, what broke and the gotchas worth keeping, and what is still open, in the shape of the existing records. It goes in with the
  work's last pull request or a small docs pull request of its own. Agent memory keeps a one-line pointer to it,
  never the progress itself. A weekly retro on the Mac mini (atom63/harness `checks/`) reads the week's records
  and `DECISIONS.md` and proposes changes to the rules, skills and checks as inbox cards.
- **This repo is the only one changed by default.** The consumer repos (atom63-tools, atom63-vite,
  atom63-learn, atom63-creative) are context, not targets.
- **Look things up with `pnpm atom63`** (or the `atom63` MCP server from `.mcp.json`) before
  reading source: `pnpm atom63 component dialog`, `pnpm atom63 token --a63-surface-page`.
- **Add a component with `pnpm ds:new <name>`**, not by copying one. `pnpm ds:new <name> --dry-run …` shows what it would change.
- **Place a new component on the theme review page.** Every component with a spec, and every public export that
  draws something, in every package, has a row in `apps/docs/src/components/theme/specimens` (docs page
  `/themes/review`), which draws it in each theme and mode. The docs unit tests fail for a component no row names and
  for an export no row draws (`themeExportOmissions` lists the few left out, each with a reason). `docs-visual` fails
  for a row that names a component without drawing it and for text cut by its box (a row that scrolls or slides on
  purpose says why in `cuts`), and its screenshots compare the rest. Look at the new row in every theme before you
  merge. `axes.visual.ts` in the same job fails for an element that ignores a personalization axis (radius, font, type
  scale, density, surface, tint, brand, panel) in any theme: take the value from a token, or add an exception with its
  reason when standing still is the design.
- **Draw a new component on its docs page.** `apps/docs/src/demos/<name>.tsx` is the demo at the top of the page (and
  its Code tab), `<name>.figures.tsx` what the Anatomy and States sections draw; the README there says how. A docs unit
  test fails for a component without them, or for a part or state with no decision, and `docs-visual` opens every
  page and fails for a part no pin finds or a state no element is in. A state is forced through the binding's own
  selectors, so a picture that looks wrong is usually the component, not the figure: fix it there.
- **Change a token in its DTCG source** under `packages/design/tokens` (tokens, `contracts/`, `themes/`,
  native CSS, the public tier), then run `pnpm --filter @atom63/styles generate:tokens`, which builds
  the CSS and manifest from them and copies into `packages/styles/src` only what the package publishes
  (the native stylesheets and the JSON files its exports name). Every script reads a source from
  `packages/design/tokens`, never a copy (`packages/design/scripts/token-sources.mjs`). Never edit a
  copy, the generated CSS or the manifest by hand; `pnpm check:generated` fails on one that differs.
- **Change a component contract in its spec**: the `contract` block of
  `packages/design/components/<name>/component.json`. Then run
  `pnpm --filter @atom63/ui-foundation generate:contracts`, which writes the TypeScript from it (with
  `crossRenderer` completed from the spec). Never edit the generated `*-contract.ts` or the component
  barrels by hand.
- **Write design decisions in `packages/design`** (ADR 0010), the one code source of the design point
  of view. It holds the agent rules, the craft rubric and every component's spec (`component.json`:
  usage, anatomy, states, behaviour, outcomes, motion and contract), with a recipe (`recipe.json`, which
  generates the component's CSS with its `*.native.css`) for the components drawn from one, and the
  token sources (`tokens/`). Edit its JSON, then run
  `pnpm generate:design`; `pnpm check:generated` fails when a generated file differs from its source,
  and `pnpm check:completeness` when a spec leaves a state, part, outcome test or motion unaccounted for.
- **Every design value comes from `packages/design`.** `pnpm check:single-source` fails on an `--a63-*`
  token given a value outside a generated file, a component stylesheet not generated from a recipe, and a
  spring, duration or curve written as a number in component TypeScript. It has no
  baseline: fix a finding, never record it.
- **Regenerate instead of hand-editing** anything a `check:*` script writes: API reports
  (`pnpm api:report`), audits (`pnpm check:<audit> --write`), the craft baseline
  (`pnpm check:craft --write`), `utilities.css`, the agent index
  (`pnpm --filter @atom63/cli generate:index`) and the block below
  (`pnpm --filter @atom63/cli sync:agents-md`).
- **What CI runs.** `scripts/design-system/lib/ci-plan.mjs` picks the jobs: a pull request skips a job only when
  every changed file is on that job's list of files it cannot see, and a push to `main` of files a pull request
  already passed on runs nothing. Firefox, WebKit and the whole contrast domain run nightly (a failure opens an
  issue) and on the Version Packages pull request, which stays a draft with a light run until it is marked ready
  for review. A new job, or a check that reads a new folder, updates that file's lists.
- **Verify the way CI does.** CI builds only some packages per job, so delete a workspace
  package's `dist` before checking code that newly imports it. `pnpm check:local` runs most of CI's
  non-browser checks in one go.
- **Deploys:** Vercel builds no previews. It deploys the docs site to production only for a
  "chore: version packages" merge or a `main` commit whose message carries `[deploy]` (the `ignoreCommand` in
  `apps/docs/vercel.json`), because a build on every merge cost the most Vercel
  build minutes. When the site must update before the next release, put `[deploy]` in the merge commit's message
  (the squash subject, for example `commit_title` on the merge API); a pull request title alone can be dropped.
- **Previews** run on YZ's Mac mini behind `tailscale serve`, not Vercel (ADR 0011, atom63/harness `preview/`). A
  cloud session can't open them: review a visible change through the `visual` and `docs-visual` CI screenshots.
- **Merge one pull request at a time.** CI tests a pull request merged into the current `main`, so each merge
  can stale the generated files of every other open pull request. Before merging, merge `main` in, regenerate,
  wait for green, and check that `main` has not moved. In a conflict on a generated file, take either side and
  regenerate. Run what applies: `pnpm generate:design`, `pnpm --filter @atom63/styles generate:tokens`,
  `pnpm --filter @atom63/ui-foundation generate:contracts`, `pnpm --filter @atom63/ui-react generate:utilities`,
  `pnpm --filter @atom63/cli generate:index`, `pnpm --filter @atom63/cli sync:agents-md`, `pnpm api:report`,
  `pnpm build:registry` (after `generate:index`), and `pnpm check:<audit> --write` for each baseline a check
  reports as stale.
- **Visual baselines come only from the `visual.yml` workflow** (a bot commit to the branch). Never record them
  by hand, and don't push to the branch while it runs. A `ready` template needs its baselines that way too.
  A change to a token or color re-records the baselines of the stories it shows in, even when `visual` passes:
  pixelmatch's threshold lets a small color shift through, so the stored shots drift from what `main` renders
  (#632's sidebar selection stayed out of its baselines until #618 re-recorded them).
- **Check a premise before calling something unused or wrong.** "No `var()` reference in web code" is not
  "unused": grep the tests, the token's `$description`, the compat files and the published consumers first.
- **Known traps:** a `ui-react` module that ends up in a `'use client'` chunk must be listed as server-safe in
  `scripts/design-system/lib/use-client.mjs`; spring values come from
  `packages/design/tokens/motion/springs.json`; `pnpm ds:new` writes the lint rule data and the agent
  index once, so after a later contract, component or story change rerun `pnpm --filter @atom63/eslint-plugin generate:data` and
  `pnpm --filter @atom63/cli generate:index`, the second always before `pnpm build:registry`.
- **Independent review:** a fresh Claude subagent by default. Ask Codex only when YZ asks for it or a second
  opinion is needed, not on every round.
- **Score UI with the craft rubric** (`packages/design/rubric/craft-rubric.json`, docs page "Craft rubric"). For a
  review from screenshots only, use the `ui-screenshot-review` skill in atom63/harness.
- **Do the optical pass before showing YZ a screen; never wait to be told.** YZ, 2026-12-29: 「此类的optical polish，不希望每次我提醒」.
  `pnpm atom63 optical <url> --shots <dir>`, fix what it lists, then a fresh reviewer who gets only the crops (rule
  `optical-pass` below). `docs-visual` measures every row of the theme review page with the same rules
  (`apps/docs/visual/optical.ts`); fix a finding, and list it in `WAITING` only when its fix is a pull request of its own.
- **Outside references:** YZ keeps a list of component libraries, other design systems and product examples in
  vault63, `30 Resources/Design/2026-12-14 Design System & Product References.md`
  ([atom63/vault63](https://github.com/atom63/vault63)). Read it when looking for prior art; borrow the idea,
  then build it from this system's tokens and components, and add new finds there, not here.
- **Changesets:** a change to a published package (`@atom63/design`, `@atom63/styles`, `@atom63/ui-foundation`,
  `@atom63/ui-react`, `@atom63/mdx`, `@atom63/agent`,
  `@atom63/cli`, `@atom63/create`, `@atom63/eslint-plugin`; the list is `scripts/design-system/published-packages.mjs`) needs
  `pnpm changeset`; tooling-only changes need `pnpm changeset --empty`.
- **Releases need YZ's approval.** Merging the "Version Packages" pull request publishes to npm
  (beta tag). Do not merge it, run `pnpm release`, or dispatch the publish workflow without YZ's
  explicit approval. YZ releases in batches: let the pull requests in flight merge first. The publish runs in
  GitHub Actions (OIDC, `release-candidate` then `beta`; see
  [`docs/design-system/release-automation.md`](docs/design-system/release-automation.md)); never publish by
  hand. Manual npm operations (`dist-tag`, `deprecate`) run on YZ's Mac mini, which signs in with a passkey.
- **Icons:** do not hard-wire ATOM63 brand icons into `ui-react`. Built-in icons come from
  `lucide-react`; where a component shows an icon, let the caller replace it.
- **Commits and pull requests:** Conventional Commit titles (`feat(scope): …`, `fix: …`), with
  English bodies that say what changed. Commits, pull requests and docs in this repo are English only, with no
  Chinese block (this overrides the global bilingual rule); talk to YZ in Chinese. `main` accepts pull requests only, and the `ci-status`
  check must pass.

<!-- atom63:agents:start — generated by `atom63 agents`; edit packages/design/rules/agent-rules.json in atom63-design-system instead -->

## Building UI with Atom63

Ask the design system before writing UI, and start each screen with `atom63 build <idea>`, the idea in your own words. The `atom63` CLI and its MCP server (`atom63 mcp`) answer from the same generated index as the packages:

- `atom63 build <idea>`: a kit for what you are building: the closest page templates and blocks, the components they use, the foundation and the rules. For a phone screen it leads with `AppView layout="phone"` and a snippet to start from.
- `atom63 template <id>` and `atom63 copy <id> <dir>`: read a page or block template, then copy it and the blocks it uses into your project to adapt.
- `atom63 search <words>`: find a component, template, docs page, story example, token or public API name (the export of a package entry point).
- `atom63 api <name>`: a JavaScript export (`MediaLightbox`, `KeyIdea`) with its import line and docs, and for an MDX block its purpose, an example and its props; an entry point (`@atom63/ui-react/media`) with everything it exports.
- `atom63 component <slug>`: the import line, contract (axes, defaults, slots, states, behavior), related components and examples.
- `atom63 example <slug> [story]`: a known-good usage sample to start from.
- `atom63 token <name or words>`: a token with its values per theme and mode.
- `atom63 spacing <screenshot.png>`: the gaps between the ink in a screenshot, in CSS px, against the spacing ladder.
- `atom63 optical <url> --shots <dir>`: opens a running page at phone and desktop width, lists the small misses a person sees at once (content off the shared edge, icons off centre, crowded buttons, cut text) and saves enlarged crops in light and dark. Run it before you show a screen.
- `atom63 rules`: the rules below, with their reasons.
- `atom63 gap <what is missing>`: when the system has no token, component or variant for what you need, the issue to open in the design system instead of writing a local value.
- `atom63 check [paths…]`: lint, the craft rules on stylesheets (undefined `--a63-*` tokens included) and every `atom63` command in your Markdown, in one report. Run it before calling work done, and fix what it names.

Add `--json` for a typed `{ type, data }` envelope. `atom63 manifest` lists every command and error code.

### Rules

`atom63 rules` gives each rule with its reason and how it is checked.

1. Query the design system before writing UI: start a screen from the closest page template, then search for components, read their contracts, and start from story examples. The templates, catalog, contracts and examples are the reviewed answers; guessing reinvents them with drift.
2. Compose existing components before writing new ones. Add a component to the system with `pnpm ds:new`, not by copying another. A new component must be wired into contracts, recipes, docs and tests; the scaffold does that, a copy does not.
3. Pass only the axis values a component's contract lists (sizes, variants, orientations), and rely on its defaults. Recipes are built for exactly those values.
4. Take every color, space, radius, shadow and duration from `--a63-*` tokens, and look a name up with `atom63 token` before using it. No literal colors and no Tailwind palette utilities. Paint text with `--a63-text-*` tokens and backgrounds with fill tokens, not the other way round. Outside the design-system components, read and set only public tokens (`atom63 token` says which). When the system has no token for a value you need, run `atom63 gap` and open the issue it drafts instead of writing a literal. Checked by the craft rules: `raw-color`, `unknown-token`, `token-role`, `internal-token` and `internal-primitive`.
5. Use the accent for one or two cues per view; the main action may be neutral. Give a view at most one `variant="primary"` Button. Selection is neutral by default; set `tone="accent"` on a selection, Slider or Progress only when it is one of those cues. Where the product draws its main action or its links in its brand colour, keep `variant="primary"` and `variant="link"`: sparing means one or two cues, not none. An accent on every control points at nothing. Button `default` is a high-emphasis neutral solid; `primary` is for a main action in the brand colour. Taking the accent off a product whose main action is brand-coloured loses the cue the product relies on.
6. Draw secondary actions in toolbars, list rows and card headers as `variant="ghost"` Buttons with `tone="muted"`, icon-only at `icon-sm` or `icon-xs` in dense rows. Keep the main action at full contrast. Muted ghost actions rest in the secondary text colour, with no box, and go to full contrast on hover, focus and press, so a row of actions stays calm and still answers the pointer.
7. One boundary per element: border, fill or shadow, not two. Don't nest outlined containers. Each extra edge is another line to read past. Card `filled` and `elevated` and Button `raised` give a fill or a shadow without the border.
8. Controls drawn over photos or video use the `--a63-on-media-*` and `--a63-media-*` tokens. Draw secondary text there with `text-on-media-muted` (`--a63-on-media-muted-foreground` with `mix-blend-mode: var(--a63-on-media-muted-blend)`), not by lowering the opacity of white. Theme colors are meaningless on an unknown picture; these hold contrast on any image. Opacity mixes white into the picture and turns it grey; plus-lighter adds light to it, so the line keeps the picture's hue and never reads darker than its ground.
9. Draw content that carries its own colours (illustrations, game pieces, map series, story rings, category marks) with the `--a63-category-{hue}` palette: 17 hues and 5 neutrals, each with `-subtle` and `-subtle-foreground`, as utilities such as `bg-category-green` and `text-category-green-subtle-foreground`. Chart series take `--a63-chart-1` to `--a63-chart-5`, which keep apart from the brand; the `Chart` component reads them for you. For another shade, mix two tokens with `color-mix(in oklch, var(--a63-category-green) 75%, var(--a63-text-primary))`, never a colour keyword or value. Another company's mark that must keep its exact colours (a sign-in logo, an Instagram ring) is a picture: keep it in an `.svg` file of its own, never in a class, a style or a stylesheet. The palette follows the theme and the mode, so content stays legible in dark mode. A literal colour, or a keyword such as `black` inside `color-mix()`, fails `raw-color` and makes a vibe case invalid. An outside mark must not follow the theme, and in a file of its own its colours cannot leak into the product's UI. Checked by the craft rules: `raw-color`.
10. Use logical properties and utilities (`margin-inline-start`, `ps-4`, `text-start`, `border-s`), not left and right. Checked by the craft rules: `physical-properties`.
11. Lay out a component by the width it is given, not by the viewport: switch its columns, direction or visibility with container queries (`@container` on the component, `@md:` and `@xl:` inside), and keep `sm:` / `md:` / `lg:` for page shells. Give every grid a column template at the base (`grid-cols-1` is `minmax(0, 1fr)`), so its content cannot widen it. A component sits in a column beside a sidebar or a rail as often as across the page; at a 768px viewport that column can be 410px wide, and a viewport breakpoint splits it anyway and squeezes its text. A grid with no template sizes its implicit column to its content, so a large image or a long word widens the page; WebKit, which every iPhone browser uses, does this even for an image with `max-width: 100%`. The Storybook craft test renders every story at phone width and fails one that scrolls the page sideways. Checked by the craft rules: `grid-columns`.
12. Draw focus rings on `:focus-visible` (`focus-visible:` in Tailwind), never on `:focus`. Checked by the craft rules: `focus-visible`.
13. Draw focus rings as an `outline` (`focus-visible:outline-*` in Tailwind), not a `box-shadow` or `ring-*`. Inset it with a negative `outline-offset` where a parent clips it. Checked by the craft rules: `focus-ring-outline`.
14. Never branch on light or dark mode in component code; let tokens and `UIProvider` resolve the mode. Checked by the craft rules: `mode-branch`.
15. A component you pass as `render` must spread the props it receives onto the element it renders and forward its ref. The part merges its class, data attributes and ref into that element; a wrapper that drops them renders unstyled.
16. When one view hands over to another (a command list and a chat, a list and its detail, two tab panels), give every element that leaves an exit and every element that arrives an entry, in both directions. Exits are short and do not stagger; entries fade or rise in, groups may stagger; the exit and the entry overlap so the container is never empty. Under reduced motion the swap is instant. A hard cut on one side of a transition reads as a glitch, and the way back is as visible as the way there; designing only the forward trip leaves half the transition broken. An empty container between views reads as a load.
17. Keep the native semantics components render (buttons, links, labels, dialogs) and give every icon-only control an accessible name. Assistive technology reads the roles, states and names those elements carry.
18. Space a layout from one hierarchy, the closer two things belong the smaller the step: `--a63-spacing-tight` 4, `-item` 8, `-group` 16, `-section` 24 and `-inset` 16 (`gap-item`, `p-inset` in Tailwind). Around a region of a page, use `Section`, or its `--a63-spacing-region-*` steps (32 to 160, `py-region-loose`). Set it in two passes. First the numbers: every gap and padding is a whole step. Then the eye: measure the rendered ink ink to ink (`atom63 spacing <screenshot.png>`), and where a box carries whitespace around its ink (half-leading, an icon's padding, a control's hit area) offset it by whole 4px steps until the ink lands on the step within 2px. The result is still a whole step, never an odd value. People see ink, not boxes: two text rows set 16px apart read 24px apart once their half-leading is counted, so box values alone break the hierarchy. Offsets in whole steps keep the values on the scale, so they follow density and stay legible in review.
19. Do the optical pass before you show anyone a screen, without being asked. Run `atom63 optical <url> --shots <dir>` on each changed page, with the page's `--margin`, and fix what it finds. It opens a URL and cannot click, so measure an open menu, sheet or window with `measureOptical` from `@atom63/cli/optical` in a Playwright script that opens it. Then have a reviewer who did not build it, and who gets only the enlarged crops, look at them in light and dark, at phone and desktop width: one shared start and end edge, controls no closer to each other than the space inside them suggests, icons and labels on one middle, nothing cut off, no control from outside the system. Fix what they see, then show it. A title 4px off the edge of the text under it is the first thing a person notices and the last thing its builder does: at full size it hides, and lint sees only that each value is a token. Finding it is the builder's work, not the work of whoever gets the screenshot.
20. An app window has two grounds and one line, and `Window` draws both. What the window shows lies on `--a63-surface-document`, the way around it on `--a63-surface-sidebar`, and every seam is one `--a63-border-subtle` hairline. Never give `WindowTitleBar`, `WindowMenubar`, `WindowSidebar` or `WindowBody` a background or a border in an app. A pane of your own (a status bar, a list beside its detail) stays clear or takes one of the two grounds, with one such hairline where it meets the other. Each app that picks its own fill and border puts a line at one seam, none at the next and two at a third, in greys that almost match. Side by side the windows stop looking like one system.
21. Nest corners: a surface close inside a rounded one takes a smaller radius step, never a larger one. A Card steps down by itself inside a Dialog, Sheet, Drawer, Popover or FramePanel; in a panel you draw, pass it `nested`. Corners that share a frame are read together: a card rounder than its panel looks like a pill dropped into a box, and a short one turns into a pill.
22. Scroll with `ScrollArea`, not `overflow-auto` or `overflow-scroll`: `orientation="vertical"` for a list or a panel, `"horizontal"` for a wide table or code. Where it does not fit, add `scrollbar-reveal`, or `scrollbar-none` to a row that shows in another way that it scrolls. Checked by the craft rules: `native-scroll`.

<!-- atom63:agents:end -->
