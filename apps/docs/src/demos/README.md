# Component demos and figures

Each component page shows two files from this folder, both named after the component's spec folder in
`packages/design/components`:

- `<name>.tsx`: the demo at the top of the page. Its source is the Code tab, so it is what a reader copies. A
  component whose page is written by hand (`src/pages/component-<name>.mdx`) brings its own examples and has none.
- `<name>.figures.tsx`: what the Anatomy and States sections draw.

`src/components/figures/figures.test.ts` fails for a component without them, and `visual/component-figures.visual.ts`
for a part no pin finds, a state no element is in, and two states drawn by the same sample.

## The demo

- One small, real situation the component is made for, with real words: a plan, an invoice, a trip. No "Example",
  "Option 1" or a sentence about the component itself.
- The default look and size, unless the component is about its variants. One idea, not every prop.
- Self-contained: it imports from published `@atom63/*` entry points, `react` and `lucide-react` only, and draws a
  picture as inline SVG, so it needs no network.
- Laid out with the spacing steps (`gap-item`, `gap-group`, `gap-section`) and a `max-w-*`, never a fixed width: it
  must hold at 300px. Colours come from tokens. Every control has a label or a name.
- An overlay's demo is the trigger and the overlay, and passes its props to its root:
  `export default function DialogDemo(props: ComponentProps<typeof Dialog>)`. The figures file says how to show it
  open (`open: { height, props: { defaultOpen: true, modal: false } }`), so the reader sees the surface at once.

## The figures

The fields are described in `src/components/figures/figure-types.ts`.

- `base` is one instance at rest, as small as it can be. Hover, pressed and focus are forced onto it through the web
  binding (`<name>.binding.json`), so they need no sample. Put `data-figure-target` on an element to choose which one
  of several takes the state, and `data-figure-target="composed"` when it belongs to a component inside that has its
  own binding (the Input of a Combobox).
- `states` holds a sample for each state the component keeps (checked, open, disabled), set through its props, never
  by writing the attribute by hand. Use `null` only for a state a still can't show: an entry, an exit, reduced motion.
- `anatomy` defaults to the demo. Give one that shows as many parts as one instance can. `anatomyZoom` enlarges a
  small control. A part that neither its binding nor its `data-slot` finds gets a selector in `parts`; `null` is for a
  part with no box of its own (a portal, a provider) or one that can't be on screen with the others.
- `stateLayout` is `pair` or `wide` when three in a row are too narrow.
