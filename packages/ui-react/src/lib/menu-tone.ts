import { type MenuTone, type MenuToneAlias, menuToneAliases } from '@atom63/ui-foundation'
import * as React from 'react'

/** A menu popup's highlight tone: `neutral` (default) or `accent`. `primary` is the earlier name of `accent`. */
type MenuToneProp = MenuTone | MenuToneAlias

/* The tone of the nearest menu popup, so a submenu opens in its parent's tone. */
export const MenuToneContext = React.createContext<MenuTone>('neutral')

export function resolveMenuTone(tone: MenuToneProp | undefined, inherited: MenuTone): MenuTone {
  if (tone === undefined) return inherited
  return tone in menuToneAliases ? menuToneAliases[tone as MenuToneAlias] : (tone as MenuTone)
}

/* The neutral tone is the recipe's resting rule, so only the accent tone writes data-tone. */
export function menuToneAttribute(tone: MenuTone): MenuTone | undefined {
  return tone === 'neutral' ? undefined : tone
}
