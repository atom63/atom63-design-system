# Remove ArtPlate, LayeredScene and Spot (2026-12-27)

YZ saw the three components in screenshots, with the recommendation to delete all of them or to keep `ArtPlate` for a
landing page soon, and answered 「全删了吧」.

## Outcome

- `ArtPlate`, `LayeredScene` and `Spot` are gone, with their contracts, recipes, docs pages, stories and tests. No template
  or app used them. The old docs addresses open the component overview.
- The occlusion check (`foreground-occlusion.mjs`) went too: only `LayeredScene` had a foreground to check.
- The art-landing skill builds its hero from `Image` and the page's own grid. `pnpm plate:palette` stays.
- The onboarding screen of the replication benchmark draws its own shapes from the category utilities, with no escapes.

## Gotchas worth keeping

- **Removing a component can move another module into a different built file.** `ArtPlate` was the reason `Image` had a
  chunk of its own. Without it, `use-reduced-motion.ts` landed in the lightbox chunk and the ui-react build failed until
  the hook was listed as server-safe in `scripts/design-system/lib/use-client.mjs`. The client boundaries did not change.

## Open

- It ships with the next beta, which needs YZ's yes.
- atom63-rust holds a copy of the three recipes and drops them at its next sync.
