# Thread 2026-12-14 to 12-19: architecture review and plan phases A to D

Worked in two project threads, not a lead run ("Review DS architecture and reference gaps", then "Clear queued DS
follow-ups"), from a read-only review at `main` f22e611 through four phases and three releases. Written on
2026-12-20 from the threads' notes, when work outside lead runs started writing records here too (`AGENTS.md`).

## Outcome

| Phase | What | Pull requests |
| --- | --- | --- |
| Review | 49 of 90 components had a spec; tokens and contracts each had two sources; craft baseline 348 findings (197 raw mix weights in 47 distinct percentages) | review doc, plan in #802 |
| A0 | Touch adds hit area only; visual size follows the design language (supersedes #801) | #807 (decision), #816 |
| A2–A5 | Story frames fixed (the Table "overflow" was a fixed-width story); popover collision avoidance; theme gloss and texture count as material (one-boundary 151 → 43); Rune resync | #805, #819, #821, #822, atom63-rust #10 |
| B1–B2 | 25 `--a63-mix-*` purpose tokens, mode-aware wash and edge weights; all 197 literal weights replaced, raw-mix-weight baseline 0 | #823, #825, atom63-rust #11 |
| B | 92 of 92 specs; contracts as the `contract` block of `component.json`; token sources in `packages/design/tokens`; themes as folders; `@atom63/design` published; Figma draws all 92 | #826, #827, #828, #832, #834, #837, #839 |
| C | Agent message parts (reasoning, tool with approval, source, file, data); ChatApproval, ChatSources, ChatAttachments; ChatPanel renders parts; a "Design spec" section on every docs component page | #842, #844, #846, #847 |
| D | Meter, Toolbar, CheckboxGroup, Combobox, DatePicker; the 1.0 bar; usage data; theme signatures; optional toast tint | #851–#854, #857, #859, #860, #863, #869 |
| Releases | 2026-12-14 (#804), 2026-12-18 (#845, after the npm dist-tag permission on `@atom63/design`), 2026-12-19 (#894, #902) | consumer bumps: vite #669, tools #115 and #119, learn #77, creative #408, atom63-rust #16 and #17 |

## Decisions

All in `DECISIONS.md` with YZ's words: touch sizing (option A), the approved reference set (shadcn, Base UI,
coss-ui, Astryx, Frosted UI), the Phase B acceptance bar, the 1.0 bar ("按草稿定"), and each release. Design choices
inside the phases were made by recommendation with screenshots (YZ, 2026-12-14: "你帮忙推荐").

## What broke, and the gotchas worth keeping

- A new component pull request needs, besides `ds:new`: `pnpm --filter @atom63/eslint-plugin generate:data`,
  `pnpm --filter @atom63/cli generate:index` after any story edit, and API reports regenerated from a clean tree (a
  stale scaffold leaked Toolbar into Meter's report).
- A new recipe part goes into the styles `recipe-cells/<name>.browser.test.ts` markup; linked rows need a `::before`
  hit pseudo for the touch-target invariant; new tokens need the `compat/a63-from-shadcn.css` bridge.
- `git add packages/design` wholesale in a worktree with symlinked `node_modules` broke the CI install.
- Base UI 1.6 CheckboxGroup with a parent box overrides every box's id, so `Label htmlFor` breaks: wrap each box in
  its Label. Base UI Combobox opens on mousedown, which user-event in jsdom misses: tests use `fireEvent`.
- The first release promote failed with 403 because `@atom63/design`'s trusted publisher lacked "Allow npm
  dist-tag"; `release-automation.md` did not list that package.
- Consumers: `@atom63/agent` 0.3.0-beta.3 made `AgentTransportMessage.parts` required; `UILabels` gained required
  labels (breaking for a full `UILabels` object).
- Rune snapshots need `VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json` in the cloud (swiftshader crashes).
- If `git push` is rejected, don't open the pull request in the same command (atom63-rust #18 became an empty merge).

## Open

Answered later or by recommendation: material for aqua and terminal (declared as theme material), Table at narrow
widths, the mix-weight scale. Still open from the review: a weekly release cadence.
