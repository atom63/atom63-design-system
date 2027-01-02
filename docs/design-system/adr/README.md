# Architecture decision records

Each record states one decision: its context, the options weighed, the consequences (good and bad)
and links to the pull requests, commits, docs and checks where it landed. Where a record could not
be found, the ADR says "not recorded". Records drawn from working notes that are not in the
repository are cited as internal records.

| # | Title | Status | Summary |
| --- | --- | --- | --- |
| [0001](./0001-base-ui-primitive-layer.md) | Base UI as the primitive layer | Accepted (date not recorded) | React components wrap Base UI for behaviour; Atom63 owns styling, contracts and tests. |
| [0002](./0002-dtcg-single-token-source.md) | DTCG as the single token source | Accepted, 2026-09-24 | Every token layer is DTCG; CSS, Swift and the Figma model are generated. |
| [0003](./0003-one-component-contract.md) | One component contract for React, SwiftUI and Figma | Accepted, 2026-10-10 | A JSON contract per component, with semantic axes each renderer maps. |
| [0004](./0004-shadcn-close-not-identical.md) | A component API close to shadcn, not identical | Accepted, 2026-09-24 | shadcn-like props and role names, plus role bridges and a registry, instead of a 1:1 API. |
| [0005](./0005-themes-as-axes.md) | Themes as orthogonal axes, with contrast checked in CI | Accepted (axes predate the repo; N4 2026-10-10) | Mode, brand, theme and size knobs compose; declared contrast pairs are tested per theme, mode and brand. |
| [0006](./0006-agent-interface.md) | The agent interface: CLI, MCP and rules that name their check | Accepted, 2026-09-25 | One generated index behind a CLI and an MCP server; AGENTS.md rules each name a check; vibe tests. |
| [0007](./0007-readiness-bar-and-review.md) | A written readiness bar, reviewed by agents with an independent verifier | Accepted, 2026-11-18 | Scored criteria per layer; P1 findings 67, 25, 9 over rounds 0 to 2. |
| [0008](./0008-figma-scratchpad-code-source.md) | Figma is a scratchpad, code is the source | Superseded 2026-12-06; partly restored 2026-12-08 | The Figma pipeline was removed; a tokens-only, one-way sync came back. Code (the design source, ADR 0010) stays the source. |
| [0009](./0009-opinionated-open-source-for-ai-products.md) | An opinionated, open-source design system for building AI products | Accepted, 2026-11-25; positioning superseded by 0012 | Ownership of the whole chain for AI products is the difference; dogfood and open source run in parallel; the registry serves component source. |
| [0010](./0010-one-code-source-design-point-of-view.md) | One code source of truth, carrying the design point of view | Accepted, 2026-12-09 | Strategy, UX, visuals and motion live in one code source (`packages/design`); renderers, Figma and docs are projections; no slop. |
| [0011](./0011-production-only-hosting-previews-on-own-machine.md) | The host builds production only; previews run on our own machine | Accepted, 2026-12-21 | Vercel builds production only, this repository on releases or `[deploy]`; branch previews run on the Mac mini behind `tailscale serve`; agents review through CI screenshots. |
| [0012](./0012-look-and-habits-positioning.md) | Lead with the look and the habits as two settings | Accepted, 2027-01-02 | "One React app. Any look. Mac or Windows habits." leads every public surface; agents are the second layer; the homepage may promote. |
