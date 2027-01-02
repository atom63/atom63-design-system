# ADR 0012: Lead with the look and the habits as two settings

**Status:** Accepted, 2027-01-02 (YZ chose it on a card; the wording of this record is the agent's). It replaces the
positioning in [ADR 0009](./0009-opinionated-open-source-for-ai-products.md), decision items 1, 2 and 7. Items 3 to 6 of
ADR 0009 stand.

## Context

- ADR 0009 (2026-11-25) introduced Atom63 as a system for building AI products, named ownership as its difference and
  ruled out a promotional site. The docs homepage says "The design system your agents can read".
- Since then the system gained what that line does not mention: `macos` and `windows` themes, a desktop entry, and `os`
  as a setting of its own, apart from `theme` (DECISIONS, 2027-01-01). OS63 runs on it.
- YZ said on 2026-12-23 that theme capability and full customizability matter most.
- Agent readiness no longer sets a system apart. Meta's [Astryx](https://github.com/facebook/astryx) also presents itself
  as made for people and agents, with a CLI.
- On 2027-01-02 YZ asked for the public face of the system (README, site and the rest) to be redone to support promotion.

## Decision

1. **Positioning.** "One React app. Any look. Mac or Windows habits." Atom63 is a React design system where the look
   (`theme`) and the habits (`os`) are two separate settings. OS63 is the proof.
2. **Audience of the README and the site's first screen.** Design engineers and independent developers who want a product
   that does not look like every other one, then people who build UI with coding agents. Component docs keep designers
   as their first audience (DECISIONS, 2026-12-14).
3. **Agents are the second layer.** The chat components, the agent runtime, the CLI and the MCP server stay in scope and
   in the docs. They do not open the README or the site.
4. **The homepage may promote.** It shows the system at work instead of only linking to the docs.
5. **Claims stay checkable.** Two sets of habits. The looks may grow, so give no number of them. Do not say
   "any operating system", "only" or "first": there are no Linux, iOS or Android habits, and
   [react-ui-os](https://saschb2b.github.io/react-ui-os/themes/overview/) also ships operating system themes.

## Options considered

- **Keep ADR 0009's line.** Accurate, but other systems now say the same, and it leaves out the theme work.
- **Look and habits as two settings** (chosen). A reader sees it in one picture.
- **"Any operating system's look and habits."** Not true while there are two sets of habits.

## Consequences

- The README, the npm descriptions, the site's metadata, `llms.txt` and the docs introduction repeat one sentence.
- The homepage headline and the share image still show the old positioning until the new first screen is chosen.
- A theme or habit that breaks in some combination is now a broken promise, not an edge case.
