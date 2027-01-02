# atom63.io under Match system (2027-01-02)

With the system and the theme apart, atom63.io could show the macOS and Windows looks, and YZ saw its header in the macOS one:
「atom63 上match system之后需要review，1比如出现了这种slop」. The whole site was looked at in both looks, light and dark, at desktop
and phone width.

## Outcome

- Here: the macOS and Windows quiet fills step off the page, the chosen segmented card is lighter than its tray in macOS dark, and
  the macOS Command field fits a phone.
- YZ, on the pictures: 「icon size要优化吗」. The macOS look drew its controls at three quarters of the web's height and kept the web's
  glyphs in icon-only ones, 18px in a 24px button. They are 14px now, as is the
  icon beside a label, so the two match. A window toolbar keeps 18px: its glyphs are sized for the capsule, not the button.
- atom63.io (atom63-vite, a pull request of its own): the header has one pill and two quiet icons, its shortcut is plain text
  instead of a key cap in a pill, and the home page's own cards take the widget radius of the theme.
- Released on YZ's card tap 「发 beta，atom63.io 上线」: #1140, then #1147 (`ui-react` beta.81, `styles` beta.63, `design` beta.27).
  atom63.io takes it in atom63-vite #771.

## What broke, and gotchas

- macOS draws the page, a panel and a control in one grey, so `--a63-surface-muted` is the only thing that shows a chip with no
  border. At `#252525` on `#1e1e1e` it did not. `ground.browser.test.ts` now holds both system looks to a least step.
- `#2a2a2a` is as light as that fill can go: one step more and the input border falls under 3:1 on it, and raising the tertiary
  text to match closes its step to the secondary text. Both are in `contrast-invariants.browser.test.ts`, which takes minutes.
- A fill past `THEME_SURFACES` needs its bound in `scripts/design-system/lib/plate-palette.mjs`, or the wallpaper plate picks its
  text against the wrong grey.
- Screenshots at 2x on a phone width draw no backdrop blur in headless Chromium, so a glass palette looks see-through. Take them
  at 1x. Icons from a blocked network leave an empty slot that reads as a wrong indent.
- A theme's icon sizes reach the window toolbar too. The unit checks stay green when they shrink there; only the recorded
  baselines show it, so read them before merging.
- Two checks failed once in the release's full CI and passed on one rerun, both because a busy runner was slower than a fixed
  wait. The lightbox review story pressed a page that was still sliding in (WebKit); it now waits for the page to stop. The
  theme review's "Full screen" set loads a frame per row and theme, about a minute of work against a limit of 60 seconds; the
  limit is 150 now.

## Open

- The header change shows in Modern too, which is what a first visitor sees.
