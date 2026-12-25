// Where a row's action sits, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'

import {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from './sidebar'

describe('SidebarMenuAction', () => {
  it.each(['sm', 'md', 'lg'] as const)(
    'stays centred on its %s row while the sub-list is open',
    size => {
      const { getByRole } = render(
        <SidebarProvider>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size={size}>Trips</SidebarMenuButton>
              <SidebarMenuAction aria-label="Add a trip">+</SidebarMenuAction>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton href="#kyoto">Kyoto</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarProvider>
      )
      const centre = (name: string) => {
        const box = getByRole('button', { name }).getBoundingClientRect()
        return box.top + box.height / 2
      }
      expect(centre('Add a trip')).toBeCloseTo(centre('Trips'), 0)
    }
  )
})
