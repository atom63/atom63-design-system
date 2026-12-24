# Thread 2026-12-24: every component of every package, in every theme

A project thread, the next step after the theme review page. YZ asked: "我觉得theme很好，另外就是希望有一些好的visual review机制，避免有component 漏网之鱼，由于我们还有几个不同的包比如widgets, mdx这些".

## Outcome

The theme review page drew 60 of the 151 components that have a spec. It now draws all of them, from `ui-react`,
`mdx`, `widgets` and `inform`, in seven sets: components, panels, media, MDX, widgets, messages, and the ones that
take a whole window. Three checks keep it that way:

- The docs unit test compares the rows with `packages/design/components/*/component.json`, so a component of any
  package fails CI until a row draws it.
- `apps/docs/visual/theme-review.visual.ts` opens each set and looks for the selectors in each component's binding,
  so a row that names a component without drawing it fails too.
- The same file compares screenshots of every set but Components, whose components have a `Themes` story in Storybook.

Drawing the other 91 showed about 18 faults, all fixed; the changeset lists them. The ones a user would have met:
light code blocks in dark-theme colours when nested in a dark page, pink footers in Aqua's Sheet and Drawer,
InformDialog's title unreadable on the Retro and Terminal caption bar, and banners without an edge in Aqua and Retro.

## Gotchas worth keeping

- Chromium drops the hue of a low-chroma colour in `color-mix(in oklch, …)`, even against `transparent`, so a
  blue-grey tint turns pink. Mix in oklab; `recipes.test.mjs` fails on oklch in a recipe.
- `.dark .x` also matches inside a light scope on a dark page. Use `light-dark()`, which follows `color-scheme`.
- A component that composes `Frame` can't set its border from one class: Frame's rules weigh as much or more and may load
  later. Name the panel's class in the binding's root (`.mdx-media-placeholder.mdx-frame-panel`).
- A component that takes the whole window (a dialog, a lightbox) hides its neighbours from assistive technology and
  traps focus, so each is drawn in an iframe at `/preview/screen/<id>`.
- What made the shots differ between runs: the lightbox's auto-hiding controls, the browser's video clock, a focus
  ring that any of the frames could win, and favicons from the network. The specimen, `screenshot.css`
  and the test each settle theirs.

## Changed on purpose

- The Carousel's buttons were tested as round in every theme (#984). Since #1000 a round Button is square in Retro and
  Terminal, so they are too, and the test says so.

## Still open

- Numbers of an ordered list hang about 8px outside the text column in Terminal, whose figures are wider.
- Labels in the Radius row of the appearance panel are cut off in a pane this narrow.
