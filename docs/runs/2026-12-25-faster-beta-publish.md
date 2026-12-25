# Thread 2026-12-25: a faster beta publish

A project thread. YZ asked why releases are slow, and answered "1 要" to finding where the npm publish spends its time and
removing the checks that run twice.

## What the time went on

Six releases (#932, #953, #968, #971, #988, #992) took 15 to 25 minutes from merge to `beta`:

- 6 to 11 minutes waiting for CI to repeat on the merge commit. In the last seven releases, that commit had the same git tree
  as the Version Packages pull request, whose CI had already passed.
- 3 to 5.5 minutes until npm served the new tarballs. The `last-modified` header of each tarball is 77 to 311 seconds after
  its `npm publish` returned, so this is npm's processing, not our polling.
- About 2 minutes publishing and moving dist-tags one package after another.
- On #992, another 10 minutes before the thread that merged it noticed that the versions were on `beta`.

## Outcome

One pull request, with this record: the preflight accepts the pull request's CI when the trees are identical
(`scripts/design-system/release-preflight.mjs`), and `publish-beta.mjs` stages and promotes four packages at a time.
`release-automation.md` holds the timings and when to look at a running release.

No check was dropped. The release-set check still runs before publishing, because npm never takes a version back, and
again on the published tarballs.

## Gotchas worth keeping

- `ci-status` on the pull request head only counts for the merge commit while the trees match. If `main` moved, the preflight
  waits for CI on the commit, as before.

## Open

- The first real run is the next beta. Compare it with the 7 to 10 minutes expected.
