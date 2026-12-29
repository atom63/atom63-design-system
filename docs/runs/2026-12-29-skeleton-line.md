# Skeleton: a line of type, an ink tone and a still form (2026-12-29)

YZ shared a post about SkelEcho, an agent skill that writes skeletons ([yix2614/skelecho](https://github.com/yix2614/skelecho)).
The agent read its source without running it, recommended borrowing its rules rather than installing it, and found
three gaps here. It went ahead on YZ's standing word of 2026-12-13, 「自己自发loop去做」; YZ had not yet answered on
these three.

## Outcome

- `shape="line"`: as tall as the line of type it stands in, so the words that replace it move nothing. Three `Item`
  rows sized by hand (14 and 12px bars) were 194px tall against 230.75px loaded; with `line` both are 230.75px.
- `tone="ink"`: the fill and the light come from the text colour of a coloured face.
- `animated={false}`: no light, for a board of many placeholders.
- Guidance in the spec: what to merge, what to leave out, what to keep apart, and widths for text of unknown length
  (title about 60%, last line about 40%). The widths are SkelEcho's; the rest is the agent's reading of it.

## Gotchas

- `text` keeps its meaning (the caller sizes it). Giving it a line's height would have moved every caller that sets one.
- The bar of a `line` is drawn with `clip-path`, not padding or a margin: margins collapse between two lines, and
  padding squares the corners and lets the light out of the bar.
- A `line` renders a `span`, because it goes inside a paragraph.
- A story in `ui-react` must not import `storybook/test`: the package has no `storybook` dependency, so Vite's dependency
  scan fails and whole story suites fail to load, far from the story. Measure in a `*.browser.test.tsx` instead.

## Open

- After the next beta: the widget skeletons in atom63/os63 and atom63-vite drop their `eslint-disable` overrides for
  `tone="ink"` and `animated={false}`. Their tint is 15% today, the token gives 12%.
