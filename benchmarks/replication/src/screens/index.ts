import type { ComponentType } from 'react'

import { DesktopDashboard } from './desktop-dashboard'
import { DesktopInbox } from './desktop-inbox'
import { PhoneChat } from './phone-chat'
import { PhoneOnboarding } from './phone-onboarding'
import { PhoneSettings } from './phone-settings'

/* One entry per references/<id>.json; the scorer checks that the two lists match. */
export const screens: { Component: ComponentType; id: string }[] = [
  { Component: PhoneSettings, id: 'phone-settings' },
  { Component: PhoneChat, id: 'phone-chat' },
  { Component: PhoneOnboarding, id: 'phone-onboarding' },
  { Component: DesktopDashboard, id: 'desktop-dashboard' },
  { Component: DesktopInbox, id: 'desktop-inbox' },
]
