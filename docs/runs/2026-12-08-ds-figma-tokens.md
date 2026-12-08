# Run 2026-12-08 ds-figma-tokens

Fourth lead-harness run in atom63-design-system, and the first with `HARNESS_REVIEW=claude`: rebuild a Figma sync
after the 12-06 removal, tokens only and one way, from YZ's reference design (an adapter → `Spec` → sync engine →
`use_figma` scripts). One pane, three rounds.

## Outcome

| Pane | Item | PR | Result |
| --- | --- | --- | --- |
| `figma-tokens` | `apps/figma-plugin`: adapter, CSS evaluator, sync engine, chunked `use_figma` scripts, Node tests | #645 | synced into a scratch file; compare all same; one changed token is one update |

- Seven collections: primitives 625 (hidden), brand 15 × b1–b6, semantics 140 × Light/Dark, density 16 ×
  comfortable/compact, radius 15 × 4, typography 95 × xs/sm/md, motion 23; 7 effect styles, 14 text styles
  (Geist, Brawler, Geist Mono, Doto load).
- The build precomputes the spec and writes seven sync scripts and seven compare scripts, each under the
  `use_figma` limit of 50000 characters (31–46k). The engine indexes every local variable by CSS name, so a later
  chunk aliases variables an earlier one wrote.
- Tests compare every variable in every mode with the committed generated CSS, and run the engine and the built
  chunks against a fake Figma API that throws on unknown property reads, as the sandbox does.
- Scratch file on YZ's Professional team: 10 modes per collection are allowed (the 11th is refused), and a variable
  name that is also a group prefix is accepted.

## Decisions

- "重新做一个figma，在icloud里有个文档你看下": the reference design.
- "keyi 去plan然后执行": the plan's recommendations: tokens only, one way, no components, private app in this
  repo, the collection map in the plan, the `use_figma` scripts first.
- The scratch file's team (A63, Professional) was YZ's pick.

## What review caught

A fresh Claude subagent, one review: the built script was 312k characters against the 50000-character limit while
the bundle test passed (P1); fonts not loaded before writing a font-family value, one throwing write aborting the
whole sync, a fake too lenient to catch wrong calls, hard-coded style names (`SemiBold` vs `Semi Bold`) (P2).

## What broke

1. **The surface didn't fit its channel.** The first build bundled the DTCG sources and the evaluator (305 KiB);
   nothing checked the tool's input limit. Fixed by precomputing the spec and chunking.
2. **The fake hid a sandbox rule.** Reading a property a Figma object doesn't have throws in the plugin sandbox;
   the fake returned `undefined`. The real run stopped at chunk 04 (`variable.planned: no such property`); the
   failed call rolled back whole. The fake now throws the same way.
3. **The pane ran near its context limit** (87%) through two fix rounds; its Handoff stayed current.

## Cost

Pane about 1.5 hours over three rounds. Review and the Figma runs went through Claude subagents (the chunk runs
pass each 31–46k script as tool input).

## Changes proposed

- Kit: a pane whose output runs through an external tool should have that tool's input limits and runtime rules in
  its brief, and the lead runs the real tool before the review round, not after.
