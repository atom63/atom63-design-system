# 2026-12-24: Consumer apps on the Aqua and shadcn-baseline beta

The apps moved to the beta published on 2026-12-24 (#971): `styles` beta.46, `ui-react` beta.62,
`ui-foundation` beta.41, `design` beta.9, `mdx` beta.50, `widgets` beta.25, `cli` beta.37 and
`eslint-plugin` beta.22. It brings the shadcn-based Modern and the redrawn Aqua to the apps.

## Outcome

| Repo | Pull request |
| --- | --- |
| atom63-vite (atom63.io, OS63, Storybook) | atom63-vite#689 |
| atom63-tools | atom63-tools#156 |
| atom63-creative (board) | atom63-creative#431 |
| harness (review sites' index) | harness#124 |
| this repo | #986, found during the upgrade |

atom63-learn is paused and stays on its earlier beta.

## What changed in the apps

- **Default font `sans` to `theme`.** Both atom63-vite apps also migrate a stored `sans` once, because
  every returning visitor has it stored. A changed default alone would not have reached them.
- **`@atom63/styles/fonts/go`** is imported by atom63.io, OS63 and Storybook, where Aqua is offered. Tools offers only
  Modern and does not need it.
- **`CardFooter variant="bare"`** was not needed: no app uses the design system's `CardFooter`.

## Gotchas

- **Local style on a Button hides a theme.** atom63.io's header buttons carried `bg-muted shadow-none rounded-full`.
  Modern looked right, but in Aqua the gel was gone and the buttons nearly vanished on the page. They now use
  `shape="round"`. Look for `shadow-none` and a local fill on Buttons when a theme is redrawn.
- **Small round buttons were rounded squares** (`icon-sm` and smaller, `sm`, `xs`) since #975 gave those sizes a
  radius of their own after the round rule. The visual baselines had recorded it as an intended change. #986 fixes the
  order and adds a test for every size.
- **`--a63-overlay-radius` is internal now**, so reading it in an app fails lint. The command dialog clips to the popup
  instead.
- **Generated token snapshots move.** Tools' artwork palette comes from the tokens, so its page colour went from
  #F9F9F9 to #FFFFFF with the theme.
- **Changesets in atom63-vite:** `@atom63/os63` is on the ignore list, and a changeset that mixes it with other
  packages fails the pre-push hook.

- **An inset shadow starts inside the border.** Retro's filled buttons had a border in their own fill colour, so the
  bevel sat 2px in and a round button showed crescents. #993 takes the border off, as Aqua does. ButtonGroup's quiet
  members read the same width and lost their outline with it (in Aqua since its redraw); they now take the control width.
  When a theme changes `--a63-action-control-border-width`, look at ButtonGroup. Outline and disabled buttons keep a
  border, so a second pull request gave them the hard drop without the bevel (`--a63-control-shadow-flat`).

## Second beta, the same day

`styles` beta.47 and `ui-react` beta.63 (#986, #989) reached the apps through atom63-vite#690, atom63-tools#161,
atom63-creative#434 and harness#133.

## Open

- #993 and the outline fix after it reach the apps with the next beta.
- PanelSettingButton, the visual choice and the swatch controls ask for the full control shadow and draw a border too, so
  in Retro they still show both edges.
- Lucida Grande in Aqua has not been checked on a real Mac.
