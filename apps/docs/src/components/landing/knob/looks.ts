import { THEME_OPTIONS, type ThemeId } from '@atom63/ui-react/theme'

/** The looks in the order the knob turns through them. */
export const LOOKS = THEME_OPTIONS

/** Every look the knob is modelled in: all of them. A new theme fails the type check until it has a material. */
export type KnobLook = ThemeId

/** What each look's knob is made of, as the line under it says. */
export const KNOB_MATERIALS: Record<KnobLook, string> = {
  aqua: 'Blue gel',
  macos: 'Knurled aluminium',
  modern: 'Moulded plastic',
  retro: 'Seven greys and a blue',
  terminal: 'Plain text',
  windows: 'Blasted aluminium',
}

/** The knob turns this far from one look to the next, from `KNOB_START` for the first. Degrees, clockwise. */
export const KNOB_STEP = 30
export const KNOB_START = -60
export const knobAngle = (index: number): number => KNOB_START + index * KNOB_STEP

/** The pictures shown until the model is drawn, made by `scripts/landing-posters.mjs`. */
export const knobPoster = (look: KnobLook): string => `/landing/knob-${look}.webp`
export const switchPoster = (look: KnobLook, on: boolean): string =>
  `/landing/switch-${look}-${on ? 'on' : 'off'}.webp`
