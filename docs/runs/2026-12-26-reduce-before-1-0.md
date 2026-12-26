# Reduce the system before 1.0 (2026-12-26)

YZ asked 「整体的ds还能做reduce吗？」 and, to the coordinator's summary of a measured list, answered 「都计划做吧」. The summary
named items 1 to 4 below; the coordinator read the answer as the whole list and told YZ that it includes 5 and 6. The
list was limited to what nobody uses: public names, one duplicate component and files. Tokens, themes and axes were
measured too and left alone (876 `--a63-*` tokens, one read by nobody).

## Outcome

| Item | Pull request | Result |
| --- | --- | --- |
| 1. Public surface of `@atom63/ui-foundation` | #1041 | 406 root names, from about 1,800: one contract per component |
| 2. `PreviewCard` and `HoverCard` | #1040 | One component, `HoverCard`; the old docs page redirects |
| 3. Deprecated names | atom63-vite#703, then this pull request | Every `@deprecated` alias, prop and helper is gone |
| 4. Raw vibe results and starter screenshots | #1038 | 7 MB out of `docs/`; the reports stay |
| 5. `compare-computed-styles.mjs` | #1041 | 5,000 lines gone; it proved the recipe migration and no job ran it |
| 6. Copies of the contracts | #1041 | Scripts read the `contract` block of the component specs |

It all ships with the next beta. The migration for every name is in the changesets.

## Agent choices, not YZ's

- AlertDialog's `size` is no longer deprecated; only its `default` alias went. It is a contract axis with a native
  mapping, and atom63-vite, atom63-creative and the docs use `size="sm"`.
- `ArtPlate`, `LayeredScene` and `Spot` stay, though no app uses them: whether to keep them is a product question for 1.0.
- `atom63/no-deprecated-value` stays with an empty list, for the next rename. It is tested over a map of its own.
- atom63-vite snapped a few line heights and tracking values to Tailwind steps, since the lint rules allow no arbitrary
  ones. The largest change is the Location temperature, whose line box is up to 7px taller.

## Gotchas worth keeping

- **A widget class does not always replace a widget style.** `widgetTypeStyle` wrote inline values that beat everything;
  `widgetTypeClass` loses to a component's own size rule. Badge, Button and AvatarFallback need utilities instead
  (`WIDGET_CONTROL_TYPE_CLASS` in atom63-vite). The Instagram avatar's initial fell from 11px to 6.4px and only the
  independent review saw it: the fallback is hidden once the picture loads, so no screenshot shows it.
- **tailwind-merge reads `text-wu-14/12` as a text colour** and drops it, or the colour beside it. `text-[length:…]` is safe.
- **The lint autofix for a deprecated value leaves in the release that removes the value**, because its data comes from the
  contracts. Run `eslint --fix` with the old version first; the changeset says so.
- A test that compares a class with the helper it replaces has to move to the source of both before the helper can go. The
  widget class tests now read the ramps.
- The nested scope property test in `packages/styles` took 6 to 13 s on CI against a 15 s limit and timed out on a
  busy runner. It has a limit of its own now (#1041).

## Open

- The beta needs YZ's yes. A search of the consumers found two uses of a removed name, moved in atom63-vite#703 and
  atom63-creative#460. Both are merged.
- On the Behance widget, `cn()` drops the muted colour of the count badge (the tailwind-merge trap above). It predates
  this work and is not fixed.
