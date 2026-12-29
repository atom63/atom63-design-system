# Windows 11 as a theme (2026-12-29)

OS63 wears two systems, and its Windows side still wore Modern. YZ approved the Windows 11 look as the next step of OS63's
roadmap on 2026-12-28. The values below are the agent's choice, shown to YZ with screenshots.

## Outcome

- **The `windows` theme**: a soft grey window ground with lighter cards on it, buttons with a firmer line at the foot,
  fields that stand on one strong line, near-opaque acrylic menus, 4px controls in 8px windows, a 2px focus rectangle,
  the reader's own Segoe UI Variable and a 40 by 20px switch. Retro stays Windows 95 and 98.
- **It meets every contrast floor with no exception of its own**, over all 84,624 combinations of theme, mode, brand,
  palette and tint. macOS needed two lower floors and Modern several.
- **Ten optional hooks** for things only one theme had a reason to change (the changeset names them). The other themes
  draw as before.

## Where the values come from

- Corners: Microsoft Learn, "Geometry in Windows 11" (8px windows, flyouts and dialogs; 4px controls in the page and
  tooltips; square when snapped or maximized). It says nothing of cards. Ours take 8px: the first
  round had 4px, and a picture or a quote inside then had a rounder corner than the card. The runtime craft check found it.
- Colours: WinUI's published resource values as the agent knows them, not measured on a PC. The red of text is a shade
  below WinUI's `#c42b1c`, which falls under 4.5:1 on a tinted ground.
- Nothing of Microsoft's is in the repository. The face is asked of the reader's machine by name.

## Gotchas

- The hand-viewed screenshots looked right while the contrast walk still found real faults: a red button whose hover was
  a pale wash under white text, segments with no foreground of their own, an outline button that did not answer the
  pointer in dark mode. Run `contrast-invariants` before looking, not after.
- A token a theme sets in one mode only is wrong inside a nested scope of the other mode. Set both.
- A token that one theme scope makes depend on another token has to be declared again on `[data-a63-theme]`
  (`14-control-weight-readers` in `environment.resolver.json`), or a nested theme keeps the outer value.
  `scope.property.browser.test.ts` finds these.
- The wallpaper plate picks its text against the least favourable fill of all themes. Windows' dark cards are lighter than
  that, so it has a bound of its own in `THEME_SURFACES_APART`.
- Adding a theme moves the fingerprints of every pinned contrast row, because they are made of context indices. Only the
  counts say whether something got worse. The whole domain takes about six minutes (`VITE_CONTRAST_DOMAIN=full`).

## Open

- Not compared with a real Windows 11 PC, and Segoe UI Variable was never rendered: the screenshots show the fallback face.
- Mica and acrylic are flat grounds and a blur; the wallpaper does not tint them yet.
- The square corner of a snapped or maximized window is for the window manager (OS63) to set.
- OS63 takes the theme after the next beta: taskbar, Start, Explorer and Settings are its work.
