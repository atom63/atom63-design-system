/**
 * The rules an agent follows when it builds UI with Atom63. `atom63 rules`
 * prints them, and the AGENTS.md snippet is generated from the same table.
 * Every rule says how it is enforced, or why it is not:
 * - `check`: the `check:craft` rule (or rules) that enforces it;
 * - `checkedBy`: another check that enforces it, as a sentence;
 * - `unchecked`: why no check can enforce it mechanically.
 * `check:agents-md` fails on a rule with none of them.
 */
export const rules = [
  {
    id: 'query-first',
    rule: 'Query the design system before writing UI: start a screen from the closest page template, then search for components, read their contracts, and start from story examples.',
    why: 'The templates, catalog, contracts and examples are the reviewed answers; guessing reinvents them with drift.',
    unchecked: 'it is a way of working, not a property of the code it produces.',
  },
  {
    id: 'compose-before-create',
    rule: 'Compose existing components before writing new ones. Add a component to the system with `pnpm ds:new`, not by copying another.',
    why: 'A new component must be wired into contracts, recipes, docs and tests; the scaffold does that, a copy does not.',
    unchecked:
      'whether a new component was needed is a judgement; the vibe case studies report the share of elements taken from the system as a diagnostic.',
  },
  {
    id: 'contract-values',
    rule: "Pass only the axis values a component's contract lists (sizes, variants, orientations), and rely on its defaults.",
    why: 'Recipes, the SwiftUI renderer and the Figma variables are built for exactly those values.',
    unchecked:
      "each component's TypeScript props accept only the contract's values, so a type check rejects any other literal and no lint is needed.",
  },
  {
    id: 'tokens-only',
    rule: 'Take every color, space, radius, shadow and duration from `--a63-*` tokens, and look a name up with `atom63 token` before using it. No literal colors and no Tailwind palette utilities. Paint text with `--a63-text-*` tokens and backgrounds with fill tokens, not the other way round. Outside the design-system components, read and set only public tokens (`atom63 token` says which).',
    why: 'Tokens follow the theme, brand, mode and density; literals break all four, and a token name that does not exist resolves to nothing. Public tokens are the stable surface; internal ones are implementation details that can change in any release.',
    check: ['raw-color', 'unknown-token', 'token-role', 'internal-token', 'internal-primitive'],
  },
  {
    id: 'accent-sparingly',
    rule: 'Use the accent for one or two cues per view; the main action may be neutral. Give a view at most one `variant="primary"` Button. Selection is neutral by default; set `tone="accent"` on a selection, Slider or Progress only when it is one of those cues. Where the product draws its main action or its links in its brand colour, keep `variant="primary"` and `variant="link"`: sparing means one or two cues, not none.',
    why: 'An accent on every control points at nothing. Button `default` is a high-emphasis neutral solid; `primary` is for a main action in the brand colour. Taking the accent off a product whose main action is brand-coloured loses the cue the product relies on.',
    checkedBy:
      'The vibe measures warn at more than one primary Button per file, and a case study with that warning is invalid.',
  },
  {
    id: 'quiet-secondary-actions',
    rule: 'Draw secondary actions in toolbars, list rows and card headers as `variant="ghost"` Buttons with `tone="muted"`, icon-only at `icon-sm` or `icon-xs` in dense rows. Keep the main action at full contrast.',
    why: 'Muted ghost actions rest in the secondary text colour, with no box, and go to full contrast on hover, focus and press, so a row of actions stays calm and still answers the pointer.',
    checkedBy:
      'The vibe measures warn at a `variant="ghost"` Button with no `tone`; whether an action is secondary stays a judgement.',
  },
  {
    id: 'one-boundary',
    rule: "One boundary per element: border, fill or shadow, not two. Don't nest outlined containers.",
    why: 'Each extra edge is another line to read past. Card `filled` and `elevated` and Button `raised` give a fill or a shadow without the border.',
    unchecked:
      'borders, fills and shadows add up across components and their parents at render time, so the source does not show the stack; it is left to review.',
  },
  {
    id: 'on-media-colors',
    rule: 'Controls drawn over photos or video use the `--a63-on-media-*` and `--a63-media-*` tokens.',
    why: 'Theme colors are meaningless on an unknown picture; these hold contrast on any image.',
    unchecked:
      'whether a control sits over a picture is a layout fact the source does not show; it is left to review.',
  },
  {
    id: 'content-colors',
    rule: 'Draw content that carries its own colours (illustrations, game pieces, map series, story rings, category marks) with the `--a63-category-{hue}` palette: 17 hues and 5 neutrals, each with `-subtle` and `-subtle-foreground`, as utilities such as `bg-category-green` and `text-category-green-subtle-foreground`. Chart series take `--a63-chart-1` to `--a63-chart-5`, which keep apart from the brand; the `Chart` component reads them for you. For another shade, mix two tokens with `color-mix(in oklch, var(--a63-category-green) 75%, var(--a63-text-primary))`, never a colour keyword or value.',
    why: 'The palette follows the theme and the mode, so content stays legible in dark mode. A literal colour, or a keyword such as `black` inside `color-mix()`, fails `raw-color` and makes a vibe case invalid.',
    check: ['raw-color'],
  },
  {
    id: 'logical-directions',
    rule: 'Use logical properties and utilities (`margin-inline-start`, `ps-4`, `text-start`, `border-s`), not left and right.',
    why: 'Layouts must mirror in right-to-left languages.',
    check: 'physical-properties',
  },
  {
    id: 'fluid-layout',
    rule: 'Lay out a component by the width it is given, not by the viewport: switch its columns, direction or visibility with container queries (`@container` on the component, `@md:` and `@xl:` inside), and keep `sm:` / `md:` / `lg:` for page shells. Give every grid a column template at the base (`grid-cols-1` is `minmax(0, 1fr)`), so its content cannot widen it.',
    why: 'A component sits in a column beside a sidebar or a rail as often as across the page; at a 768px viewport that column can be 410px wide, and a viewport breakpoint splits it anyway and squeezes its text. A grid with no template sizes its implicit column to its content, so a large image or a long word widens the page; WebKit, which every iPhone browser uses, does this even for an image with `max-width: 100%`. The Storybook craft test renders every story at phone width and fails one that scrolls the page sideways.',
    check: 'grid-columns',
  },
  {
    id: 'focus-visible',
    rule: 'Draw focus rings on `:focus-visible` (`focus-visible:` in Tailwind), never on `:focus`.',
    why: 'A pointer press should not leave a keyboard focus ring behind.',
    check: 'focus-visible',
  },
  {
    id: 'focus-ring-outline',
    rule: 'Draw focus rings as an `outline` (`focus-visible:outline-*` in Tailwind), not a `box-shadow` or `ring-*`. Inset it with a negative `outline-offset` where a parent clips it.',
    why: "A component's own box-shadow replaces a shadow ring, and forced-colors mode drops shadows.",
    check: 'focus-ring-outline',
  },
  {
    id: 'theme-agnostic',
    rule: 'Never branch on light or dark mode in component code; let tokens and `UIProvider` resolve the mode.',
    why: 'Themes and brands change the palette too; a mode check covers one axis of four.',
    check: 'mode-branch',
  },
  {
    id: 'as-child-spreads-props',
    rule: 'A component you pass with `asChild` (or as `render`) must spread the props it receives onto the element it renders and forward its ref.',
    why: 'The part merges its class, data attributes and ref into that element; a wrapper that drops them renders unstyled.',
    unchecked:
      'the component passed is your own code, and whether it spreads the props it receives shows only when it renders.',
  },
  {
    id: 'two-way-transitions',
    rule: 'When one view hands over to another (a command list and a chat, a list and its detail, two tab panels), give every element that leaves an exit and every element that arrives an entry, in both directions. Exits are short and do not stagger; entries fade or rise in, groups may stagger; the exit and the entry overlap so the container is never empty. Under reduced motion the swap is instant.',
    why: 'A hard cut on one side of a transition reads as a glitch, and the way back is as visible as the way there; designing only the forward trip leaves half the transition broken. An empty container between views reads as a load.',
    unchecked:
      'which elements leave and arrive is a render-time fact the source does not show; it is left to review, with recorded frames of both directions.',
  },
  {
    id: 'accessible-by-default',
    rule: 'Keep the native semantics components render (buttons, links, labels, dialogs) and give every icon-only control an accessible name.',
    why: 'Assistive technology reads the roles, states and names those elements carry.',
    checkedBy: 'Every story runs axe in CI; code that removes semantics fails it.',
  },
  {
    id: 'optical-spacing',
    rule: "Space a layout from one hierarchy, the closer two things belong the smaller the step: `--a63-spacing-tight` 4, `-item` 8, `-group` 16, `-section` 24 and `-inset` 16 (`gap-item`, `p-inset` in Tailwind). Set it in two passes. First the numbers: every gap and padding is a whole step. Then the eye: measure the rendered ink ink to ink (`atom63 spacing <screenshot.png>`), and where a box carries whitespace around its ink (half-leading, an icon's padding, a control's hit area) offset it by whole 4px steps until the ink lands on the step within 2px. The result is still a whole step, never an odd value.",
    why: 'People see ink, not boxes: two text rows set 16px apart read 24px apart once their half-leading is counted, so box values alone break the hierarchy. Offsets in whole steps keep the values on the scale, so they follow density and stay legible in review.',
    unchecked:
      'optical spacing is a fact of rendered pixels the source does not show; `atom63 spacing` measures a screenshot for review.',
  },
]
