# Every app on beta.79, and atom63.io's panel complete (2027-01-01)

YZ asked whether the other apps' personalization code was out of date (2027-01-01: 「其他consumer用的ds的personalization包是不是没有更新」).
It was. There is no package of that name: it is `@atom63/ui-react/theme`, so an app is as new as its `ui-react`.

## Outcome

Styles beta.62 and ui-react beta.79 in:

| App | Pull request | From |
| --- | --- | --- |
| atom63.io | atom63-vite #768 | beta.75 |
| tools | axis #27 | beta.75 |
| tips | atom63-tips #11 | beta.72 |
| review-kit | harness #185 | beta.75 |
| creative board | atom63-creative #510 | beta.75 |
| swipefile review | swipefile #11 | beta.58 |

- atom63.io's panel gained the Windows theme and the Panels choice (solid or translucent). A test there now compares its
  theme list with the system's `THEME_OPTIONS`, so the next new theme cannot be missed.
- Its Preferences flyout drew its own frosted fill. It now follows Panels, so it is opaque until a visitor picks Translucent.
- tools offers only mode and type size, on purpose.

## Gotchas

- A new word in `UILabels` breaks the types of harness `review-kit/kit/labels.ts`. Fix it there, run `pnpm kit`, then sync the
  kit into creative and swipefile.
- review-kit, the creative board and swipefile's review app install with pnpm 10. pnpm 11 rewrites their lockfiles and adds a
  `pnpm-workspace.yaml`.
- Headless Chromium at 2x on a phone width did not draw the backdrop blur of a translucent panel; at 1x it did.

## Open

- OS63 is upgraded in its own work. It had no setting for Panels when this was written.
- tailboard is on beta.76: it is released by hand, so it was left alone.
- atom63-learn is paused and stays on beta.60.
