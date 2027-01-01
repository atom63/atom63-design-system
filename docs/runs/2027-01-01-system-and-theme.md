# The system and the theme as two choices (2027-01-01)

YZ remembered that the system and the theme are two axes (「我记得我们讨论过，theme和os是两个axis，」). OS63 had them apart. The
shared panel, and so atom63.io, still listed macOS and Windows as themes beside Modern and Aqua, which reads as picking a
system.

## Outcome

- #1136, on npm the same day in `@atom63/ui-react` beta.80 and `@atom63/design` beta.26 (#1138). The state
  takes `theme: 'system'` (the look of the chosen system) and `os: 'auto'` (the visitor's computer). Both are resolved before `data-a63-theme` and `data-a63-os` are stamped, so no
  CSS changed.
- The panel offers `THEME_CHOICES`: Match system, Modern, Aqua, Retro, Terminal. `THEME_OPTIONS` still lists every look, for a
  catalog. The System section, where an app shows it, stands before Theme.
- A saved `macos` or `windows` look keeps working. Where it is the other system's, the panel shows it as one more card until
  another theme is picked.
- atom63.io: atom63-vite #769. A first visit there is still Modern.
- OS63: os63 #57 takes its theme list from `THEME_CHOICES`. Nothing changed on screen.

## YZ's decisions

- 「对，这个要统一」, to the proposal now in `DECISIONS.md`. Earlier, 2026-12-29: 「theme和system我理解应该是两个不同的axis」 and
  「windows可以是modern也可以是terminal」.

## What broke, and gotchas

- Importing one constant from the `@atom63/ui-foundation` barrel into the theme core took the theme startup from under 3 kB to
  7.8 kB, because the barrel carries the platform data. `check:ui-react-size` caught it. `check:static`
  does not run it, `check:local` does: run it after a change to `src/theme/core`.
- "Match system" is the first theme name of two words. It wraps at the Large type scale, and the label's line height of 1 set
  the lines 12px apart. The optical check on the theme review page caught that in Terminal.
- An app's older default has to be told from a choice: every app had `os: 'macos'` saved without anyone picking it. The stored
  state carries `osVersion`, as `version` does for the radius.
- The server cannot know the visitor's computer, so a reader of the system under hydration uses `useSystem`.
- The docs test "Full screen, dark" once failed to find the Inform spotlight in four themes, on a commit that did not touch
  it, and passed on the next run with no change to the code. Not explained. Look at `useAnchorRect` if it comes back.

## Open

- The other apps stay on beta.79. review-kit and the creative board do not draw the panel, and tools offers only mode and type
  size. tips and swipefile's review app were not checked.
- The appearance menu's shortcut reads `Cmd+,` on Windows too.
- On a 320px phone at the Large type scale, Terminal cuts the radius names Subtle and Normal. It did before this work.
