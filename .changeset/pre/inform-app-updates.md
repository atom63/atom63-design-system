---
'@atom63/ui-react': minor
---

Add the new-version pattern three Atom63 sites each carried a copy of: `@atom63/ui-react/inform/vite` (`buildManifest()`, a Vite plugin that stamps each build with the commit as its id and writes `/build-manifest.json`), `@atom63/ui-react/inform/updates` (`watchForUpdates`, which checks after load, on an interval only while the tab is visible and when it is shown again, and never counts a failed fetch as an update; `installStaleChunkReload`, which reloads once on `vite:preloadError` with a cooldown) and `useAppUpdate` in `@atom63/ui-react/inform/react`, one persistent Refresh toast that never reloads on its own. The pattern page has a Deploy updates section.
