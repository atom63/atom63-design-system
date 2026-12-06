# Design system handbook

**Contributors:** start here if you are joining the team, reviewing a PR, or an
agent about to change tokens, themes, contracts, or shared UI.

Executable styles package: [`packages/styles/README.md`](../../packages/styles/README.md).
Runnable adopter example: [`examples/vite-basic`](../../examples/vite-basic).
Current direction and progress: [roadmap.md](./roadmap.md) (phases A–E, done),
[roadmap-next.md](./roadmap-next.md) (next phase, draft) and
[token-single-source.md](./token-single-source.md) (DTCG as the only token source).
Key decisions and their trade-offs: [architecture decision records](./adr/README.md).

## What this system is

Seven packages are published on the npm `beta` tag:

| Package | Role |
| --- | --- |
| `@atom63/styles` | CSS: shared scales, semantic roles, contracts, themes, OS chrome styles, adapters |
| `@atom63/ui-foundation` | TypeScript contracts + personalization axis SSOT (`axes.ts`) |
| `@atom63/ui-react` | React renderer, recipes, layout/media/theme subpaths, and appearance UI |
| `@atom63/mdx` | MDX prose components and blocks |
| `@atom63/inform` | The inform pattern: message registry, arbiter and surfaces |
| `@atom63/agent` | The headless agent (chat) runtime and its React hooks |
| `@atom63/widgets` | The widget foundation: units, card, surface, states and hosted shell |

Product apps, such as the ones in `atom63-vite`, install these from npm rather than from this workspace.

## Mental model (5 minutes)

```txt
App JSX          → Tailwind / shadcn roles   (bg-background, text-muted-foreground)
Shared component → ui-react recipe           reads --a63-*
Roles            → semantics / brand         what “primary” means
Shared scales    → foundation                palette, space, radius, type, blur…
Skin character   → themes/*.css              gel / bevel / CRT under [data-a63-theme]
```

**Foundation owns shared dictionaries.** Themes may keep skin-private material in the theme file. Do not dump every px into foundation, and do not invent a second global palette in a theme or contract.

Full policy: [authoring-surfaces.md](./authoring-surfaces.md) ← **canonical for where to edit**.

## Reading order

### Humans (new teammate)

1. This page
2. [roadmap.md](./roadmap.md) — direction, phases and what is done; [roadmap-next.md](./roadmap-next.md) for the next phase
3. [authoring-surfaces.md](./authoring-surfaces.md) — where to edit
4. Design-system site: Architecture → Overview, then Foundation → Designing in code
5. [cross-renderer-contracts.md](./cross-renderer-contracts.md) for React/SwiftUI parity
6. [theme-authoring.md](./theme-authoring.md) if you touch skins
7. [personalization-axes.md](./personalization-axes.md) if you touch `data-a63-*`
8. [package-governance.md](./package-governance.md) + [ui-react-component-review.md](./ui-react-component-review.md) when shipping components
9. [release-automation.md](./release-automation.md) before a release

### Agents / AI

1. This page + [authoring-surfaces.md](./authoring-surfaces.md)  
2. [CONTRIBUTING.md](../../CONTRIBUTING.md) — DTCG sources, generated files, and the checks CI runs  
3. [token-single-source.md](./token-single-source.md) — how tokens, resolvers, and derived values are structured  
4. Design-system page **Architecture → Agent instructions** for product boundaries  
5. Verify `@atom63/ui-react` props via Storybook MCP when using components — never invent props  

## Where to edit (cheat sheet)

| You want to… | Open |
| --- | --- |
| Change blue-500 / spacing | `packages/styles/src/tokens/foundation/*.tokens.json` |
| Change the radius or blur ladder | `packages/styles/src/tokens/foundation/radius.tokens.json`, `effects.resolver.json` |
| Change the type scale | `packages/styles/src/tokens/foundation/typography.resolver.json` |
| Change what “primary” means | `tokens/brand-action.resolver.json` / `tokens/semantics.resolver.json` |
| Make Aqua glossier / Retro chunkier / Terminal glow | `packages/styles/src/themes/<id>.resolver.json` |
| Add a shared Button+Input size knob | Contract growth rule → maybe `contracts/control.tokens.json` |
| Style a page in an app | Tailwind / shadcn roles only |
| Wire a shared component | Recipe in `@atom63/ui-react` reading `--a63-*` |

**Promote** a theme value into foundation only when a second theme, a contract default, or an adapter needs the same stop.

## Compat bridges (do not confuse)

| Import | Direction | Who |
| --- | --- | --- |
| `@atom63/styles/compat/shadcn` | `--a63-*` → shadcn names | Atom63 apps |
| `@atom63/styles/compat/a63-from-shadcn` | shadcn → `--a63-*` | External shadcn hosts only |

Never both in one Atom63 app. No check enforces this; review it when an app adds a compat import.

## Checks that guard the system

```bash
pnpm check:control-alignment                        # same size rung => same rendered height, and real touch targets, in a browser
pnpm --filter @atom63/ui-foundation check:contracts # contract JSON → generated TS and cross-renderer metadata
pnpm --filter @atom63/ui-ios check:swift-tokens     # token sources → generated Swift tokens
pnpm check:theme-authoring                          # theme overrides stay within the authoring rules
pnpm check:craft                                    # tokens, logical directions, focus rings, no mode branches
pnpm --filter @atom63/styles test
```

Deferred shared-scale debt in contracts: [foundation-value-drift.md](./foundation-value-drift.md). Do **not** mass-migrate; harden when you already touch that pocket.

Web ↔ iOS component-token gap: [web-ios-token-parity.md](./web-ios-token-parity.md).

## Team norms

- Prefer the smallest owner (app → package → foundation).  
- Themes never fork component anatomy in React.  
- Docs track shipped behavior; archive plans that no longer describe reality.  
- When unsure, open [authoring-surfaces.md](./authoring-surfaces.md) — it wins on value ownership.

## Doc index

| Doc | Use for |
| --- | --- |
| [authoring-surfaces.md](./authoring-surfaces.md) | Where to edit / value ownership |
| [theme-authoring.md](./theme-authoring.md) | Theme file guardrails |
| [personalization-axes.md](./personalization-axes.md) | `data-a63-*` ownership |
| [foundation-value-drift.md](./foundation-value-drift.md) | Known contract drift backlog |
| [attribute-runtime.md](./attribute-runtime.md) | Who stamps which attributes |
| [cross-renderer-contracts.md](./cross-renderer-contracts.md) | React/SwiftUI parity levels and authoring flow |
| [web-ios-token-parity.md](./web-ios-token-parity.md) | Assessment: where the iOS renderer diverges from the web component-token layer |
| [ui-react-component-review.md](./ui-react-component-review.md) | Component PR checklist |
| [visual-qa-matrix.json](./visual-qa-matrix.json) | Versioned visual QA route, viewport, theme, state, and reduced-motion matrix |
| [package-governance.md](./package-governance.md) | Package boundaries |
| [dependency-version-policy.json](./dependency-version-policy.json) | Machine-readable React peer, runtime dependency, type-visible dependency, and stable semver policy |
| [roadmap.md](./roadmap.md) | Direction for phases A–E, decisions D1–D5 and progress |
| [token-single-source.md](./token-single-source.md) | Phase B design: DTCG as the only token source, CSS-native values, themes in Figma and iOS |
| [token-optimization-plan.md](./token-optimization-plan.md) | Token architecture plan under ADR 0009: a public token tier, seed-colour brands, token slots on every contract, consumer guardrails and dogfood cleanup (T1–T6) |
| [release-automation.md](./release-automation.md) | GitHub Actions beta release workflow and npm trusted publishing setup notes |
| [starter-app-plan.md](./starter-app-plan.md) | The `app` kind of `@atom63/create`: a product app built from the page templates, which replaced `examples/product-shell` |
