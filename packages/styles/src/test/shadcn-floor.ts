/* Modern takes shadcn's values where they fall below WCAG, by YZ's decision (2026-12-23: "match
   shadcn，不用管wcag"): the one muted grey for secondary text and placeholders, the bright danger
   red, the half-strength focus halo and the soft pressed Toggle. Those roles keep a lower floor in
   Modern alone, so they still cannot drift; every other role in Modern, and every role in the other
   themes, keeps WCAG's floors. prefers-contrast: more makes the edges and rings solid again. */
const SHADCN_ROLE =
  /--a63-(?:text-(?:secondary|tertiary|danger)|[a-z-]*danger[a-z-]*|action-destructive-foreground|focus-ring|(?:segment|sidebar|menu)-(?:hover-)?foreground)\b/

/** `step` is the ratio between secondary and tertiary text: shadcn draws both in one grey. */
export const SHADCN_FLOOR = { text: 2.8, graphic: 1.5, step: 1, pressed: 1.05 } as const

/** WCAG's floor for graphics and control edges; a higher floor is for text. */
const WCAG_GRAPHIC = 3

/** Retro holds a pressed Toggle down as Windows did: the sunken edge carries the state (its dark line is
    held to 3:1 in theme-overrides.browser.test.ts) and the fill only lightens. */
const RETRO_PRESSED = 1.15

/* macOS draws the accent the way a Mac does, because it has to pass for one (docs/design-system/theme-authoring.md):
   white on the system blue, and a half-strength focus halo 4px wide. Those two roles keep a lower floor in this theme
   alone; all its other text and edges keep WCAG's. prefers-contrast: more takes the deeper blue and a solid ring. */
const MAC_PRIMARY_LABEL =
  /--a63-(?:action-primary-(?:foreground|label)|segment-(?:primary|selected)-foreground)\b/

export function floorIn(theme: string, fg: string, floor: number): number {
  if (theme === 'macos') {
    if (fg === '--a63-focus-ring') return SHADCN_FLOOR.graphic
    return MAC_PRIMARY_LABEL.test(fg) ? Math.min(floor, WCAG_GRAPHIC) : floor
  }
  if (theme === 'retro' && fg === '--a63-toggle-on-background') return RETRO_PRESSED
  if (theme !== 'modern') return floor
  // The pressed fill is the muted plate.
  if (fg === '--a63-toggle-on-background') return SHADCN_FLOOR.pressed
  if (!SHADCN_ROLE.test(fg)) return floor
  return Math.min(floor, floor === WCAG_GRAPHIC ? SHADCN_FLOOR.graphic : SHADCN_FLOOR.text)
}
