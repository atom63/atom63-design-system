# Thread 2026-12-11 to 12-14: design system adoption in the consumers

Worked in project threads, not a lead run ("Audit DS adoption across all consumers", "Lower atom63-vite DS lint
baseline", "Tighten DS adoption in creative board-web"). A read-only audit, then one round of upgrades per consumer.
Written on 2026-12-20 from the threads' notes.

## Outcome

| Consumer | Before (2026-12-11) | After | Pull requests |
| --- | --- | --- | --- |
| atom63-tools | latest DS, recommended lint, baseline 0 | unchanged: fully adopted | none |
| atom63-learn | styles beta.27, lint with `grid-columns` only | latest DS, recommended lint (baseline 71), craft CSS check (81) in CI | learn #43, #47 |
| creative board-web | no DS lint | recommended lint (baseline 90 → 71), craft CSS check, its own workflow; React Compiler hook rules on with no baseline | creative #376, #381, #383 |
| atom63-vite | styles beta.27, `migrate` lint, baseline 2058, 0 uses of `MOTION_SPRING` | baseline 1083; physical-properties, focus-ring-outline, ghost-needs-tone, raw-motion and icon-button-label at 0; `MOTION_SPRING.springy` for 11 hand-rolled springs | vite #600, #614, #619, #620, #633, #635, #636, #638, #639, #641–#644, #646 |
| slides | declared `--a63-category-*` tokens | its own `--theme-slide-*` tokens | slides #10 |

## Design system changes it caused

`springy` spring (#701), plain `z-0`…`z-10` inside a component (#702), public scrim, overlay, border, widget and
weather tokens (#776), control radius, field shadow, backdrop and half spacing (#785, #787), on-media drop-shadow
utilities (#784, #788), `--a63-on-category-foreground` (#783, #793), and lint fixes for #697 and #698 (#720).
Decisions are in `DECISIONS.md`.

## Gotchas worth keeping

- Arbitrary `leading-[x]` and `tracking-[x]` raise `no-raw-value` per file and fail vite's `check:ratchets`.
- Widget components render their own inline style, so a class on them loses; when converting inline styles, drop
  classes the old inline style used to override.
- App themes defining `--color-1`…`--color-5` made Tailwind read `outline-2` as a colour (renamed to
  `--color-rainbow-*`); `ring` → `outline` needs `outline-solid` where the base is `outline-none`.
- Known lint false positives at the time: `grid-columns` on `it()` / `describe()` titles and per string in `cn()`;
  `focus-visible` on an object key `focus:`.

## Open

atom63-vite's 35 `mode-branch` findings each change one mode's look and need YZ's design call; the largest
remaining baselines are `no-inline-style`, `no-raw-value`, `no-component-override` and `no-raw-control`.
