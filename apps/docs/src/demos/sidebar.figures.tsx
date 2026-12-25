import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuRow,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from '@atom63/ui-react'
import { CalendarDays, CircleUser, Ellipsis, Inbox, Map, Plus, Receipt } from 'lucide-react'
import { type CSSProperties, type ReactNode, useSyncExternalStore } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const WIDE = '(min-width: 768px)'

function useWide() {
  return useSyncExternalStore(
    notify => {
      const query = window.matchMedia(WIDE)
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  )
}

/** The transform keeps the fixed column inside the window. */
function AppWindow({
  children,
  className,
  open = true,
  width,
}: {
  children: ReactNode
  className: string
  open?: boolean
  width: string
}) {
  return (
    <div
      className={[
        'w-full transform-gpu overflow-hidden rounded-lg border border-border',
        className,
      ].join(' ')}
    >
      <SidebarProvider
        className="h-full min-h-0"
        keyboardShortcut={false}
        open={open}
        style={{ '--sidebar-width': width } as CSSProperties}
      >
        {children}
      </SidebarProvider>
    </div>
  )
}

function Rows({ children }: { children?: ReactNode }) {
  return (
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel render={<button type="button" />}>Studio</SidebarGroupLabel>
        <SidebarMenu>
          {children}
          <SidebarMenuItem>
            <SidebarMenuButton>
              <Map aria-hidden />
              <span>Locations</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  )
}

type RowProps = { active?: boolean; disabled?: boolean; menuOpen?: boolean }

function Column({ active, disabled, menuOpen }: RowProps) {
  return (
    <AppWindow className="h-30" width="9.5rem">
      <Sidebar collapsible="none">
        <Rows>
          <SidebarMenuItem>
            <SidebarMenuButton
              data-open={menuOpen ? '' : undefined}
              disabled={disabled}
              isActive={active}
            >
              <CalendarDays aria-hidden />
              <span>Calendar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </Rows>
      </Sidebar>
      <SidebarInset role="group" />
    </AppWindow>
  )
}

function Parts() {
  // Under the md breakpoint the column is a closed sheet, so a phone draws it as one that stays.
  const wide = useWide()
  return (
    <AppWindow className="h-104" width="15rem">
      <Sidebar className="h-full" collapsible={wide ? 'icon' : 'none'}>
        <SidebarHeader>
          <SidebarInput aria-label="Search" placeholder="Search" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Studio</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add a list">
              <Plus aria-hidden />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <Inbox aria-hidden />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>4</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Map aria-hidden />
                    <span>Locations</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#river">River bank</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#studio">Studio two</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Receipt aria-hidden />
                    <span>Invoices</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction aria-label="More for Invoices">
                    <Ellipsis aria-hidden />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuRow>
                <CircleUser aria-hidden />
                <span>Mina Park</span>
              </SidebarMenuRow>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset role="group">
        <div className="p-item">
          <SidebarTrigger />
        </div>
      </SidebarInset>
    </AppWindow>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Parts />,
  base: <Column />,
  parts: {
    // One sidebar is drawn at a time: these belong to an inset one, a phone and one that stays.
    'inset-plate': null,
    provider: '.a63-Sidebar-wrapper',
    sheet: null,
    static: null,
    trigger: '.a63-Sidebar-trigger',
  },
  states: {
    collapsed: (
      <AppWindow className="h-30" open={false} width="9.5rem">
        <Sidebar className="h-full" collapsible="icon">
          <Rows>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <CalendarDays aria-hidden />
                <span>Calendar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </Rows>
        </Sidebar>
        <SidebarInset role="group" />
      </AppWindow>
    ),
    current: <Column active />,
    disabled: <Column disabled />,
    open: <Column menuOpen />,
  },
}
