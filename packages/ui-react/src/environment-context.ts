'use client'

import { defaultUIEnvironment, type UIEnvironment } from '@atom63/ui-foundation'
import * as React from 'react'

/** What `UIProvider` and the personalization controller tell the components inside them. */
export const UIEnvironmentContext = React.createContext<UIEnvironment>(defaultUIEnvironment)
