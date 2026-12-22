/** The words and the page order of the review file: the index, the Handoff guide, the groups. */
import { RENDERED } from './renders.mjs'
import { SHEETS } from './sheets.mjs'
import { SPECS } from './spec-sheets.mjs'

const GROUPS = [
  ['MDX', /^mdx-/],
  ['Inform', /^inform/],
  ['Widgets', /^widget-/],
]

export function reviewIndex({ stamp, date, title }) {
  const groupOf = name => GROUPS.find(([, re]) => re.test(name))?.[0] ?? 'Components'
  const groups = ['Components', ...GROUPS.map(([t]) => t)].map(t => ({
    title: t,
    pages: SPECS.filter(name => groupOf(name) === t).map(title),
  }))
  const index = [
    ['h1', 'Atom63 DS — Review projection'],
    [
      'note',
      `atom63-design-system @ ${stamp}, ${date}. A picture of packages/design, not a source: code stays the one source (ADR 0010).`,
    ],
    ['h2', 'What a component page shows, left to right'],
    [
      'p',
      `Rendered: the real component in the browser, from the Storybook visual baselines (${RENDERED.length} of ${SPECS.length} components). Look here first.`,
    ],
    [
      'p',
      `Spec: intent, anatomy, states, behaviour, outcomes, motion and contract (${SPECS.length}).`,
    ],
    [
      'p',
      `Golden cells: every variant and state in 10 looks (5 themes, light and dark, brand blue), as editable layers bound to the token variables (${SHEETS.length}). Components without a drawn layout yet show each part as a labelled box.`,
    ],
    ['h2', 'To change something'],
    ['p', 'Draw it on the Handoff page; its guide says how. Or comment on a tile or a spec row.'],
    ['h2', 'Pages'],
  ]
  const guide = [
    ['h1', 'Handoff'],
    ['p', 'Draw changes on this page. No script writes here, so a redraw never touches your work.'],
    ['h2', 'How'],
    [
      'p',
      '1. On a component page, copy the tile or the whole board you want to change and paste it here. Keep the layer names: they say which variant, state and theme it is.',
    ],
    [
      'p',
      '2. Change the copy. Pick colours, radii and gaps from the variables where one fits; a raw value is fine and is read as “this needs a new token”.',
    ],
    [
      'p',
      '3. Put a text next to it for what a picture cannot say: “all sizes”, “dark only”, “only this theme”, or the motion you want.',
    ],
    ['p', '4. For something new, draw it freely here and name the frame after the component.'],
    ['p', '5. Tell Claude in the project that it is ready, for all of it or by frame name.'],
    ['h2', 'If you edit a generated board in place'],
    [
      'p',
      'That works too: the next redraw notices the edited tiles and moves the board here instead of removing it. A copy is easier to compare.',
    ],
  ]
  return { index, guide, groups }
}
