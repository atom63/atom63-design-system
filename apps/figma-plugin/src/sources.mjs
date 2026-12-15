/**
 * Every DTCG source the CSS build reads, in the build order, read from where it is written
 * (packages/design/tokens; the keys are the paths of the copies @atom63/styles builds from), bundled at build time so the script needs no network. A test checks this list
 * against the files on disk.
 */
import s0 from '../../../packages/design/tokens/brand-action.resolver.json' with { type: 'json' }
import s1 from '../../../packages/design/tokens/brand-ramp.resolver.json' with { type: 'json' }
import s2 from '../../../packages/design/tokens/elevation.resolver.json' with { type: 'json' }
import s3 from '../../../packages/design/tokens/font.resolver.json' with { type: 'json' }
import s4 from '../../../packages/design/tokens/foundation/effects.resolver.json' with { type: 'json' }
import s5 from '../../../packages/design/tokens/foundation/fonts.tokens.json' with { type: 'json' }
import s6 from '../../../packages/design/tokens/foundation/motion.tokens.json' with { type: 'json' }
import s7 from '../../../packages/design/tokens/foundation/palette.tokens.json' with { type: 'json' }
import s8 from '../../../packages/design/tokens/foundation/primitives.tokens.json' with { type: 'json' }
import s9 from '../../../packages/design/tokens/foundation/radius.tokens.json' with { type: 'json' }
import s10 from '../../../packages/design/tokens/foundation/typography.resolver.json' with { type: 'json' }
import s11 from '../../../packages/design/tokens/layer.tokens.json' with { type: 'json' }
import s12 from '../../../packages/design/tokens/motion.resolver.json' with { type: 'json' }
import s12b from '../../../packages/design/tokens/panel.resolver.json' with { type: 'json' }
import s13 from '../../../packages/design/tokens/radius.resolver.json' with { type: 'json' }
import s14 from '../../../packages/design/tokens/semantics.resolver.json' with { type: 'json' }
import s15 from '../../../packages/design/tokens/space.tokens.json' with { type: 'json' }
import s16 from '../../../packages/design/tokens/surface.resolver.json' with { type: 'json' }
import themeScope from '../../../packages/design/tokens/theme-scope.resolver.json' with { type: 'json' }
import s17 from '../../../packages/design/tokens/type-roles.resolver.json' with { type: 'json' }
import s18 from '../../../packages/design/tokens/type-scale.resolver.json' with { type: 'json' }
import s19 from '../../../packages/design/tokens/contracts/action.tokens.json' with { type: 'json' }
import s20 from '../../../packages/design/tokens/contracts/badge.resolver.json' with { type: 'json' }
import s21 from '../../../packages/design/tokens/contracts/choice.tokens.json' with { type: 'json' }
import s22 from '../../../packages/design/tokens/contracts/control.tokens.json' with { type: 'json' }
import s23 from '../../../packages/design/tokens/contracts/environment.resolver.json' with { type: 'json' }
import s24 from '../../../packages/design/tokens/contracts/field.tokens.json' with { type: 'json' }
import s25 from '../../../packages/design/tokens/contracts/marker.tokens.json' with { type: 'json' }
import s26 from '../../../packages/design/tokens/contracts/menu.resolver.json' with { type: 'json' }
import s27 from '../../../packages/design/tokens/contracts/overlay.tokens.json' with { type: 'json' }
import s28 from '../../../packages/design/tokens/contracts/segment.tokens.json' with { type: 'json' }
import s29 from '../../../packages/design/tokens/contracts/selection.tokens.json' with { type: 'json' }
import s30 from '../../../packages/design/tokens/contracts/skeleton.resolver.json' with { type: 'json' }
import s31 from '../../../packages/design/tokens/contracts/surface.tokens.json' with { type: 'json' }
import s32 from '../../../packages/design/tokens/contracts/toggle.resolver.json' with { type: 'json' }
import s33 from '../../../packages/design/tokens/contracts/track.tokens.json' with { type: 'json' }
import s34 from '../../../packages/design/tokens/contracts/trigger.tokens.json' with { type: 'json' }
import s35 from '../../../packages/design/tokens/contracts/widget.resolver.json' with { type: 'json' }
import s36 from '../../../packages/design/tokens/themes/aqua.resolver.json' with { type: 'json' }
import s37 from '../../../packages/design/tokens/themes/modern.resolver.json' with { type: 'json' }
import s38 from '../../../packages/design/tokens/themes/retro.resolver.json' with { type: 'json' }
import s39 from '../../../packages/design/tokens/themes/terminal.resolver.json' with { type: 'json' }

export const sources = [
  ['tokens/brand-action.resolver.json', s0],
  ['tokens/brand-ramp.resolver.json', s1],
  ['tokens/elevation.resolver.json', s2],
  ['tokens/font.resolver.json', s3],
  ['tokens/foundation/effects.resolver.json', s4],
  ['tokens/foundation/fonts.tokens.json', s5],
  ['tokens/foundation/motion.tokens.json', s6],
  ['tokens/foundation/palette.tokens.json', s7],
  ['tokens/foundation/primitives.tokens.json', s8],
  ['tokens/foundation/radius.tokens.json', s9],
  ['tokens/foundation/typography.resolver.json', s10],
  ['tokens/layer.tokens.json', s11],
  ['tokens/motion.resolver.json', s12],
  ['tokens/panel.resolver.json', s12b],
  ['tokens/radius.resolver.json', s13],
  ['tokens/semantics.resolver.json', s14],
  ['tokens/space.tokens.json', s15],
  ['tokens/surface.resolver.json', s16],
  ['tokens/theme-scope.resolver.json', themeScope],
  ['tokens/type-roles.resolver.json', s17],
  ['tokens/type-scale.resolver.json', s18],
  ['contracts/action.tokens.json', s19],
  ['contracts/badge.resolver.json', s20],
  ['contracts/choice.tokens.json', s21],
  ['contracts/control.tokens.json', s22],
  ['contracts/environment.resolver.json', s23],
  ['contracts/field.tokens.json', s24],
  ['contracts/marker.tokens.json', s25],
  ['contracts/menu.resolver.json', s26],
  ['contracts/overlay.tokens.json', s27],
  ['contracts/segment.tokens.json', s28],
  ['contracts/selection.tokens.json', s29],
  ['contracts/skeleton.resolver.json', s30],
  ['contracts/surface.tokens.json', s31],
  ['contracts/toggle.resolver.json', s32],
  ['contracts/track.tokens.json', s33],
  ['contracts/trigger.tokens.json', s34],
  ['contracts/widget.resolver.json', s35],
  ['themes/aqua.resolver.json', s36],
  ['themes/modern.resolver.json', s37],
  ['themes/retro.resolver.json', s38],
  ['themes/terminal.resolver.json', s39],
]
