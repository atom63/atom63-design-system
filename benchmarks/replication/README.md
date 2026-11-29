# Replication benchmark

Can Atom63 rebuild screens that already exist in other products, using only its public components
and public tokens? Each screen here rebuilds a common product pattern, and
`pnpm replication` scores how far it had to step outside the system. It is the yardstick of the
daily quality loop: a fix to the system should lower the escapes and close the gaps it reports.

This package is private. It is not published, and the docs site does not link it. The references
describe patterns, never a real product: no product names, logos, copy or images
(`parseReference` rejects a reference that names one).

## Run it

```bash
pnpm --filter atom63-replication-benchmark build
pnpm replication --out /tmp/replication        # print the report, save screenshots
pnpm replication --screen phone-chat           # one screen
pnpm replication --write                       # also write docs/design-system/audits/replication-<date>.md and JSON
pnpm replication --check                       # exit 1 when a screen misses thresholds.json
pnpm replication --judge --judge-runs 3        # add the visual judge's score (calls `claude -p`)
```

It needs Playwright's Chromium. Set `CHROMIUM_PATH` to use a preinstalled Chromium instead.

## The rules for a screen

- Import only `@atom63/ui-react` (and its published entry points such as `/layout` and `/chart`),
  `@atom63/styles`, React and `lucide-react`. The copy-paste blocks in `@atom63/templates` are not
  available: a consumer would own that code, so a screen that needs one rebuilds it and its
  escapes count.
- Write no CSS. Use the components, their props, and token-backed utilities.
- When the system lacks something, build the closest honest version and leave a `gap:` comment
  that names what is missing. Gaps are the benchmark's backlog.
- Keep `data-replication` attributes only where a check needs a hook that has no role (the KPI
  tiles, the illustration).

## What is scored

| Measure | How |
| --- | --- |
| **Escapes** | Every place a screen did what the system should have done: a `check:craft` violation at the consumer token tier, a literal color, a `style` prop, an arbitrary value that reads no token, an arbitrary selector, an interactive HTML element that is not a component's `render` element, a color/type/border/radius/shadow utility on a system component, an import from outside the published entry points, a CSS rule. Counted per occurrence (`scripts/design-system/lib/replication.mjs`). |
| **Fidelity** | The share of the reference's checks that pass (`references/<id>.json`): roles, names, counts, and where things sit (docked at the bottom, on the start side, spanning the width). Every screen is rendered in the four themes, light and dark, and the worst render counts. |
| **axe and overflow** | axe-core on every render; any render wider than its viewport. |
| **Visual** | With `--judge`, a fresh `claude -p` with only the Read tool scores each screen out of 100 from its contact sheet and its Modern light and dark renders, against the reference in words: reference 35, hierarchy 20, spacing 15, surfaces 15, themes 10, polish 5. It never sees the source. `--judge-runs n` repeats it and reports the mean and spread. It also lists the most visible issues, which are often the system's. |
| **Gaps** | The `gap:` comments, listed. |
| **Cost** | Lines of code, distinct system components used, and the system share of JSX elements. |

Fidelity is structural: it proves the screen has the reference's parts in the right places, not
that it looks as good. Look at the contact sheets (`<id>-sheet.png`) as well; when a review finds
a visual miss the checks did not catch, add a check for it, as `composer-wide` was added after the
pilot found a composer that did not span the screen.

## Thresholds

`thresholds.json` holds the bar a screen must meet: at most 2 escapes, no axe violation, no
overflow, and a visual score of at least 80 when the judge runs. Structural fidelity is reported
but does not gate (`minFidelity: null`): it saturates once a screen has its parts, so it cannot
tell a good rebuild from a passable one. The launch bar for open-sourcing is all five screens
meeting the thresholds.

The visual minimum is provisional. In the first calibration (three runs per screen, 2026-11-29)
the screens scored 80 to 88 and no screen's runs were more than 7 points apart. Raise the minimum
once more runs show where a good screen lands.

## Add a screen

1. Write `references/<id>.json`: `form` (`phone` or `desktop`), `viewport`, `pattern` (the layout
   in plain words), `regions`, and at least five `checks`. A check finds elements by `role` (with
   `name`, `level`, `checked`, `within`), `selector` or `text`, and may require `min`, `max`,
   `position` (`top`, `bottom`, `upper`), `side` (`start`, `end`), `minWidthRatio`, `minXRatio`,
   `textAlign` or `sameRow`. A `name` or `text` written `/…/flags` is a regular expression.
2. Build `src/screens/<id>.tsx` and register it in `src/screens/index.ts`.
3. Run `pnpm replication --screen <id>`.
