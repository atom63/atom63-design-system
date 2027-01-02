# A hairline down the macOS window sidebar, and icons without a reset (2027-01-02)

YZ, on a picture of an OS63 window in dark mode, at the seam between sidebar and page: 「这个中间的竖的要一个borderline吗」.

## Outcome

- #1155: the sidebar of a macOS window has a hairline at its end, in the colour of the toolbar's, which used to stop dead at it.
- The same pull request centres icons on a page without a CSS reset (reported from a mock that used `ui-react` beta.82): the
  glyphs of window buttons, menu indicators, and the Combobox and Autocomplete arrows sat up to 5px low, because an inline
  `svg` stands on the text baseline. `no-reset.browser.test.tsx` holds them.
- Both wait for the next beta.

## Gotchas

- Apple's macOS 27 kit has no line there in either mode. Its two greys are further apart than ours, so this is our own choice.
- Storybook and the docs both load a reset, so no visual test can see an icon that leans on one. Set `display: block` on a
  glyph in the component's own CSS.

## Open

- OS63 shows the hairline once it takes the next beta.
