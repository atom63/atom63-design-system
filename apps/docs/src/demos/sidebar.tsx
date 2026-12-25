import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@atom63/ui-react'
import { CalendarDays, Inbox, Map, Receipt, Settings } from 'lucide-react'

export default function SidebarDemo() {
  return (
    // The transform keeps the fixed column inside this window.
    <div className="h-80 w-full max-w-2xl transform-gpu overflow-hidden rounded-xl border border-border bg-background">
      <SidebarProvider className="h-full min-h-0" keyboardShortcut={false}>
        <Sidebar className="h-full" collapsible="icon">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Studio</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Inbox">
                      <Inbox aria-hidden />
                      <span>Inbox</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>4</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Calendar">
                      <CalendarDays aria-hidden />
                      <span>Calendar</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Locations">
                      <Map aria-hidden />
                      <span>Locations</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Invoices">
                      <Receipt aria-hidden />
                      <span>Invoices</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings">
                  <Settings aria-hidden />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset role="group">
          <div className="flex items-center gap-item p-item text-sm font-medium">
            <SidebarTrigger />
            Calendar
          </div>
          <div className="grid grid-cols-1 gap-tight px-inset text-sm text-muted-foreground">
            <p className="m-0">Tuesday, portraits with Mina</p>
            <p className="m-0">Thursday, river location scout</p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
