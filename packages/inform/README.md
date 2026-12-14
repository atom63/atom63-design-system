# @atom63/inform

The Atom63 inform pattern: one message model, one arbiter, four surfaces.

```bash
pnpm add @atom63/inform @atom63/ui-react react-hook-form
```

`@atom63/ui-react` is a peer dependency, so the app owns the one copy that the surfaces and its
own components share; `react-hook-form` is a required peer of `@atom63/ui-react`.

```css
@import '@atom63/styles';
@import '@atom63/ui-react/recipes.css';
@import '@atom63/inform/styles.css';
```

The surfaces ship their own stylesheet (`.a63-Inform*` classes on `--a63-*` tokens) and need no
Tailwind.

- `@atom63/inform` — message types, `defineInformRegistry`, the arbiter, and the dismissal stores. No React.
- `@atom63/inform/react` — `InformProvider`, `InformOutlet`, `useInform`, `useInformContext`, `useAppUpdate`.
- `@atom63/inform/surfaces` — `InformBanner`, `InformDialog`, `InformCornerFlyout`, `InformSpotlight`,
  `InformFlyoutStack` and the icon, media and dismiss slots. Controlled components, usable without
  the runtime.
- `@atom63/inform/updates` — the new-version watcher: `watchForUpdates`, `fetchLiveBuildId` and
  `installStaleChunkReload`. No React. `useAppUpdate` in `@atom63/inform/react` shows its toast.
- `@atom63/inform/vite` — `buildManifest()`, the Vite plugin that stamps each build with an id and
  writes `/build-manifest.json`.

See the design system's [Inform pattern page](https://system.atom63.io/docs/inform) for
the message model, the arbiter and when to use each surface.
