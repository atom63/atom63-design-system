import { Window, WindowBody, WindowSidebar, WindowTitleBar } from '@atom63/ui-react/desktop'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
} from '@atom63/ui-react'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  Download,
  File,
  Folder,
  LayoutGrid,
  List,
  Share,
  Tag,
} from 'lucide-react'

const noop = () => {}

const places = [
  { icon: Clock, label: 'Recents' },
  { icon: Folder, label: 'Desktop' },
  { icon: File, label: 'Documents' },
  { icon: Download, label: 'Downloads' },
]

/** A file browser: its tools are in the title bar and its places in a sidebar. `place` is the open folder. */
export function BrowserDemo({ place }: { place: string }) {
  return (
    <Window className="@container h-72">
      <WindowTitleBar
        leading={
          <Toolbar aria-label="History">
            <ToolbarGroup aria-label="History">
              <ToolbarButton aria-label="Back" size="icon">
                <ChevronLeft />
              </ToolbarButton>
              <ToolbarButton aria-label="Forward" disabled size="icon">
                <ChevronRight />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        }
        onClose={noop}
        onMaximize={noop}
        onMinimize={noop}
        title={place}
        variant="toolbar"
      >
        <Toolbar aria-label="View" className="@max-md:hidden">
          <ToolbarGroup aria-label="View">
            <ToolbarButton aria-label="Icons" pressed size="icon">
              <LayoutGrid />
            </ToolbarButton>
            <ToolbarButton aria-label="List" pressed={false} size="icon">
              <List />
            </ToolbarButton>
            <ToolbarButton aria-label="Columns" pressed={false} size="icon">
              <Columns3 />
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarGroup aria-label="Actions">
            <ToolbarButton aria-label="Share" size="icon">
              <Share />
            </ToolbarButton>
            <ToolbarButton aria-label="Tags" size="icon">
              <Tag />
            </ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
      </WindowTitleBar>
      <WindowSidebar className="@max-md:hidden">
        <SidebarProvider className="min-h-0">
          <Sidebar collapsible="none" className="w-full" role="none">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Favorites</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {places.map(({ icon: Icon, label }) => (
                      <SidebarMenuItem key={label}>
                        <SidebarMenuButton isActive={label === place}>
                          <Icon />
                          <span>{label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </WindowSidebar>
      <WindowBody className="p-inset text-sm">Three folders and a note.</WindowBody>
    </Window>
  )
}
