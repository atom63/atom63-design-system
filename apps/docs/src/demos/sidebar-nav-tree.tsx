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
import { HeartPulse, Plane, Sun } from 'lucide-react'
import { useState } from 'react'

export default function SidebarNavTreeDemo() {
  const [travelOpen, setTravelOpen] = useState(true)
  const [healthOpen, setHealthOpen] = useState(false)

  return (
    <div className="w-full max-w-64 overflow-hidden rounded-xl border border-border">
      <SidebarProvider className="min-h-0" keyboardShortcut={false}>
        <Sidebar className="w-full" collapsible="none">
          <SidebarContent>
            <SidebarNavGroup label="Handbook">
              <SidebarNavLinkItem href="#first-week" icon={<Sun aria-hidden />}>
                Your first week
              </SidebarNavLinkItem>
              <SidebarNavCollapsibleItem
                icon={<Plane aria-hidden />}
                label="Travel"
                onOpenChange={setTravelOpen}
                open={travelOpen}
              >
                <SidebarNavSubList>
                  <SidebarNavSubLinkItem>
                    <a href="#booking">Booking a trip</a>
                  </SidebarNavSubLinkItem>
                  <SidebarNavSubLinkItem isActive>
                    <a href="#expenses">Expenses</a>
                  </SidebarNavSubLinkItem>
                  <SidebarNavSubLinkItem>
                    <a href="#visas">Visas</a>
                  </SidebarNavSubLinkItem>
                </SidebarNavSubList>
              </SidebarNavCollapsibleItem>
              <SidebarNavCollapsibleItem
                icon={<HeartPulse aria-hidden />}
                label="Health"
                onOpenChange={setHealthOpen}
                open={healthOpen}
              >
                <SidebarNavSubList>
                  <SidebarNavSubLinkItem>
                    <a href="#sick-days">Sick days</a>
                  </SidebarNavSubLinkItem>
                </SidebarNavSubList>
              </SidebarNavCollapsibleItem>
            </SidebarNavGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  )
}
