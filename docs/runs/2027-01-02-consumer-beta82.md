# The apps on beta.82 (2027-01-02)

Styles beta.64 and ui-react beta.82, the release with the hover plate, taken into the apps.

## Outcome

| App | Pull request | From | State |
| --- | --- | --- | --- |
| atom63.io | atom63-vite #772 | beta.81 | merged |
| tools | axis #33 | beta.79 | merged |
| tips | atom63-tips #18 | beta.79 | merged |
| review-kit | harness #202 | beta.79 | merged |
| creative board | atom63-creative #524 | beta.79 | merged |
| swipefile review | swipefile #12 | beta.79 | merged |
| OS63 | os63 #60 | beta.80 | green, waits for YZ |

- At rest atom63.io looks the same as before.
- OS63 in the macOS look changes in two places: in dark Settings the chosen card is lighter than its tray, where it read as a hole,
  and the Spotlight field is a step smaller on a phone. Its window toolbars keep their 18px icons.

## Gotchas

- Since beta.80 `state.theme` can be `system`, which `Atom63Theme` does not take: pass `resolveTheme(state)`.
- An app that overrides the hover fill of a ghost `Button` sets it on the plate now, `hover:after:bg-*`. Only atom63.io's panel
  demo did.
- axis: `npm run sync:ds-tokens` opens Chromium. Where it finds none it fails and leaves the snapshot as it was, which looks like
  "nothing changed" until CI says it is stale. Set `PW_CHROMIUM`.
- os63: run `pnpm generate:made-of` after a bump.
- OS63 loads its icons from the network. Where that is blocked, a comparison of before and after misses every icon: serve them from
  `@iconify-json/material-symbols`.

## Open

- os63 #60.
- tailboard is upgraded by its own project, and atom63-learn is paused.
