import {
  Sidebar,
  SidebarContent,
  SidebarNavCollapsibleItem,
  SidebarNavGroup,
  SidebarNavLinkItem,
  SidebarNavSubLinkItem,
  SidebarNavSubList,
  SidebarProvider,
} from '@atom63/ui-react'
import { Plane, Sun } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const noop = () => {}

function Tree({
  current,
  open = false,
  section = true,
}: {
  current?: boolean
  open?: boolean
  section?: boolean
}) {
  return (
    <SidebarProvider className="min-h-0 max-w-56" keyboardShortcut={false}>
      <Sidebar className="w-full" collapsible="none" variant="plain">
        <SidebarContent>
          <SidebarNavGroup label="Handbook">
            <SidebarNavLinkItem href="#first-week" icon={<Sun aria-hidden />} isActive={current}>
              First week
            </SidebarNavLinkItem>
            {section ? (
              <SidebarNavCollapsibleItem
                label="Travel"
                link={
                  <a href="#travel">
                    <Plane aria-hidden />
                    <span>Travel</span>
                  </a>
                }
                onOpenChange={noop}
                open={open}
              >
                <SidebarNavSubList>
                  <SidebarNavSubLinkItem>
                    <a href="#booking">Booking</a>
                  </SidebarNavSubLinkItem>
                  <SidebarNavSubLinkItem>
                    <a href="#expenses">Expenses</a>
                  </SidebarNavSubLinkItem>
                </SidebarNavSubList>
              </SidebarNavCollapsibleItem>
            ) : null}
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Tree open />,
  base: <Tree />,
  parts: { icon: '.a63-SidebarNavTree-item > svg' },
  states: {
    collapsed: <Tree />,
    current: <Tree current />,
    expanded: <Tree open />,
    rest: <Tree section={false} />,
  },
}
