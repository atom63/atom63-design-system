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

## Follow-up: every exported part

A spec covers a component, not each part it exports, and an export without a spec was invisible to the checks. About
165 public exports were drawn by no row. They are now, most in a new set, "Parts", and two more checks hold it:

- `theme-exports.test.tsx` renders every row, records what React is asked to draw, and fails for a public export of any
  published package that none of them draws. `themeExportOmissions` holds the ones left out, each with its reason.
- `theme-review.visual.ts` fails for text cut by its box. YZ found the case on a screenshot: "这个上面的line 2lines，导致gapping不对了"
  (a Drawer whose second line ran under its footer). A row that scrolls or slides on purpose says why in `cuts`.

YZ also asked of the code block: "header/content之间要有visual separation吗？" The answer built here is no rule: the gap was
38px and the code sat 5px off the label, so the two now sit close and share a left edge. The changeset lists the other
faults this set showed.

Gotchas:

- The docs site loaded `@atom63/mdx/styles/a63.css` before `@atom63/ui-react/recipes.css`, so KeyIdea lost its label
  colour, title size and gradient there. MDX goes last. atom63-learn has the old order (it is paused).
- A dialog in a browser test is portalled to the body, outside the themed provider. Set `data-a63-theme` on the root
  element, or the test measures Modern under every theme's name.
- `min-inline-size: min-content` on a field label keeps short words whole and lets a very long word leave the screen;
  the craft story test caught it. The control gives way instead, down to a floor.
- `Input` goes beside `FieldLabel`, not inside it: the label is a flex row, and a full-width input breaks its text.

## Still open

- Pagination's labels follow the viewport, not the pagination's own width, so in a narrow pane it scrolls.
