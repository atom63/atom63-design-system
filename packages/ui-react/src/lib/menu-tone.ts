import type { MenuTone } from '@atom63/ui-foundation'
import * as React from 'react'

/* The tone of the nearest menu popup, so a submenu opens in its parent's tone. */
export const MenuToneContext = React.createContext<MenuTone>('neutral')

/* The neutral tone is the recipe's resting rule, so only the accent tone writes data-tone. */
export function menuToneAttribute(tone: MenuTone): MenuTone | undefined {
  return tone === 'neutral' ? undefined : tone
}
