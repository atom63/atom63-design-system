import {
  InformCornerFlyout,
  InformDialog,
  InformFlyoutStack,
  InformSpotlight,
} from '@atom63/ui-react/inform/surfaces'
import { MdxPageSkeleton } from '@atom63/mdx/blocks'
import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteSeparator,
  AutocompleteStatus,
  Button,
  Combobox,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator,
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogContent,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectContent,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Item,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from '@atom63/ui-react'
import { AppView, ReaderLayout } from '@atom63/ui-react/layout'
import { MediaLightbox, type MediaLightboxItem, VideoDialog } from '@atom63/ui-react/media'
import { AppearanceMenu } from '@atom63/ui-react/theme'
import { type ReactNode, useEffect, useRef } from 'react'
import { PICTURE, PICTURE_MUTED } from './kit'
import { useLocalPersonalization } from './panels'

/** A component that takes the whole screen, so each theme draws it in a frame of its own. */
export type ThemeScreen = {
  covers: readonly string[]
  id: string
  label: string
  Screen: () => ReactNode
}

const GALLERY: MediaLightboxItem[] = [
  { alt: 'Hills at dusk', id: 'dusk', src: PICTURE, title: 'Dusk' },
  { alt: 'Hills in grey', id: 'grey', src: PICTURE_MUTED, title: 'Grey' },
]

const PAGES = ['Invoices', 'Customers', 'Settings']

function AppearanceMenuScreen() {
  return (
    <AppearanceMenu
      autoBrand={false}
      controller={useLocalPersonalization()}
      open
      showTrigger={false}
    />
  )
}

/* A context menu opens on a right click only, so the screen sends itself one. */
function ContextMenuScreen() {
  const target = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = target.current
    if (!element) return
    const { left, top } = element.getBoundingClientRect()
    element.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: left + 16, clientY: top + 16 })
    )
  }, [])
  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <div
          className="m-6 rounded-md border border-dashed border-border p-inset text-sm text-muted-foreground"
          ref={target}
        >
          Right-click here
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          Copy
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem disabled>Paste</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Email</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>View</ContextMenuLabel>
          <ContextMenuCheckboxItem defaultChecked>Show grid</ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuRadioGroup defaultValue="list">
          <ContextMenuRadioItem value="grid">Grid</ContextMenuRadioItem>
          <ContextMenuRadioItem value="list">List</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

/* Its controls hide when the pointer rests; here they are what there is to look at. */
function MediaLightboxScreen() {
  useEffect(() => {
    const stir = window.setInterval(() => {
      window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' }))
    }, 1000)
    return () => window.clearInterval(stir)
  }, [])
  return (
    <MediaLightbox
      index={0}
      items={GALLERY}
      onIndexChange={() => {}}
      onOpenChange={() => {}}
      open
      thumbnails
    />
  )
}

const CITIES = [
  { cities: ['Lisbon', 'London'], region: 'Europe' },
  { cities: ['Los Angeles'], region: 'Americas' },
]
const ALL_CITIES = CITIES.flatMap(group => group.cities)

/* An open list hides the rest of its page from assistive technology, so it needs its own. */
function AutocompleteScreen() {
  return (
    <div className="p-section">
      <Autocomplete defaultValue="L" items={ALL_CITIES} open>
        <AutocompleteInput aria-label="City" showClear showTrigger />
        <AutocompletePopup>
          <AutocompleteStatus>3 cities</AutocompleteStatus>
          <AutocompleteList>
            {CITIES.map((group, index) => (
              <AutocompleteGroup key={group.region}>
                {index > 0 ? <AutocompleteSeparator /> : null}
                <AutocompleteGroupLabel>{group.region}</AutocompleteGroupLabel>
                {group.cities.map(city => (
                  <AutocompleteItem key={city} value={city}>
                    {city}
                  </AutocompleteItem>
                ))}
              </AutocompleteGroup>
            ))}
          </AutocompleteList>
        </AutocompletePopup>
      </Autocomplete>
    </div>
  )
}

function EmptyListScreen() {
  return (
    <div className="p-section">
      <Autocomplete defaultValue="Zz" items={ALL_CITIES} open>
        <AutocompleteInput aria-label="City" />
        <AutocompletePopup>
          <AutocompleteEmpty>No city found.</AutocompleteEmpty>
        </AutocompletePopup>
      </Autocomplete>
    </div>
  )
}

function ComboboxScreen() {
  return (
    <div className="p-section">
      <Combobox defaultValue="London" items={ALL_CITIES} open>
        <ComboboxInput aria-label="Office" />
        <ComboboxPopup>
          <ComboboxEmpty>No office found.</ComboboxEmpty>
          <ComboboxList>
            {CITIES.map((group, index) => (
              <ComboboxGroup key={group.region}>
                {index > 0 ? <ComboboxSeparator /> : null}
                <ComboboxGroupLabel>{group.region}</ComboboxGroupLabel>
                {group.cities.map(city => (
                  <ComboboxItem key={city} value={city}>
                    {city}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ))}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </div>
  )
}

function SelectScreen() {
  return (
    <div className="p-section">
      <Select
        defaultValue="London"
        items={ALL_CITIES.map(city => ({ label: city, value: city }))}
        open
      >
        <SelectTrigger aria-label="Branch">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CITIES.map((group, index) => (
            <SelectGroup key={group.region}>
              {index > 0 ? <SelectSeparator /> : null}
              <SelectGroupLabel>{group.region}</SelectGroupLabel>
              {group.cities.map(city => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function SubmenuScreen() {
  return (
    <div className="p-item">
      <DropdownMenu open>
        <DropdownMenuTrigger render={<Button variant="outline">Share</Button>} />
        <DropdownMenuContent align="start">
          <DropdownMenuSub open>
            <DropdownMenuSubTrigger>Send to</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Email</DropdownMenuItem>
              <DropdownMenuItem>Messages</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Access</DropdownMenuLabel>
            <DropdownMenuRadioGroup defaultValue="view">
              <DropdownMenuRadioItem value="view">View</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="edit">Edit</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function MenubarScreen() {
  return (
    <div className="p-item">
      <Menubar>
        <MenubarMenu open>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Reload
              <MenubarShortcut>⌘R</MenubarShortcut>
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Zoom</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Zoom in</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel>Layout</MenubarLabel>
              <MenubarCheckboxItem defaultChecked>Show sidebar</MenubarCheckboxItem>
            </MenubarGroup>
            <MenubarRadioGroup defaultValue="grid">
              <MenubarRadioItem value="grid">Grid</MenubarRadioItem>
              <MenubarRadioItem value="list">List</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Help</MenubarTrigger>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}

function ReaderScreen() {
  return (
    <ReaderLayout aside={<p className="m-0 text-sm text-muted-foreground">On this page</p>}>
      <p className="m-0 text-sm">The reading column, with room for a rail beside it.</p>
    </ReaderLayout>
  )
}

function AppViewScreen() {
  return (
    <AppView
      bottomBar={
        <div className="flex items-center gap-item">
          <span className="min-w-0 flex-1 text-sm">Quiet hours</span>
          <Button size="sm">Play</Button>
        </div>
      }
      layout="phone"
      topBar={<strong className="text-sm">Library</strong>}
    >
      <ItemGroup>
        {['Morning rotation', 'Quiet hours', 'Late drive'].map(title => (
          <Item key={title} size="xs">
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </AppView>
  )
}

export const themeScreens: readonly ThemeScreen[] = [
  {
    covers: ['command'],
    id: 'command-palette',
    label: 'Command palette',
    Screen: () => (
      <CommandDialog open>
        <CommandDialogPopup>
          <Command items={PAGES}>
            <CommandInput placeholder="Go to…" />
            <CommandPanel>
              <CommandList>
                {(page: string) => (
                  <CommandItem key={page} value={page}>
                    {page}
                  </CommandItem>
                )}
              </CommandList>
            </CommandPanel>
          </Command>
        </CommandDialogPopup>
      </CommandDialog>
    ),
  },
  {
    covers: ['dialog'],
    id: 'dialog',
    label: 'Dialog on a phone',
    Screen: () => (
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Give this project a new name.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    covers: ['drawer'],
    id: 'drawer',
    label: 'Drawer over its scrim',
    Screen: () => (
      <Drawer open>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Share album</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    ),
  },
  {
    covers: ['autocomplete'],
    id: 'autocomplete',
    label: 'Autocomplete',
    Screen: AutocompleteScreen,
  },
  {
    covers: ['autocomplete'],
    id: 'autocomplete-empty',
    label: 'Autocomplete, nothing found',
    Screen: EmptyListScreen,
  },
  { covers: [], id: 'combobox', label: 'Combobox', Screen: ComboboxScreen },
  { covers: ['select'], id: 'select', label: 'Select', Screen: SelectScreen },
  { covers: ['dropdown-menu'], id: 'submenu', label: 'Submenu', Screen: SubmenuScreen },
  { covers: ['app-view'], id: 'app-view', label: 'App view', Screen: AppViewScreen },
  { covers: [], id: 'reader', label: 'Reader layout', Screen: ReaderScreen },
  { covers: ['menubar'], id: 'menubar', label: 'Open menubar', Screen: MenubarScreen },
  {
    covers: ['context-menu'],
    id: 'context-menu',
    label: 'Context menu',
    Screen: ContextMenuScreen,
  },
  {
    covers: ['appearance-menu'],
    id: 'appearance-menu',
    label: 'Appearance menu',
    Screen: AppearanceMenuScreen,
  },
  {
    covers: ['inform-dialog'],
    id: 'inform-dialog',
    label: 'Inform dialog',
    Screen: () => (
      <InformDialog
        actions={[{ id: 'ok', label: 'Got it', onSelect: () => {}, variant: 'primary' }]}
        body="This interface is still changing."
        media={<img alt="" src={PICTURE} />}
        open
        title="Before you continue"
      />
    ),
  },
  {
    covers: ['inform-spotlight'],
    id: 'inform-spotlight',
    label: 'Inform spotlight',
    Screen: () => (
      <div className="flex justify-center p-section">
        <Button id="spotlight-target" variant="outline">
          Search
        </Button>
        <InformSpotlight
          anchor="#spotlight-target"
          body="Press ⌘K anywhere to jump between pages."
          open
          title="Command menu"
        />
      </div>
    ),
  },
  {
    covers: ['inform-corner-flyout'],
    id: 'flyout-stack',
    label: 'Flyout stack',
    Screen: () => (
      <InformFlyoutStack>
        <InformCornerFlyout body="Three new photos." open title="Album updated" />
        <InformCornerFlyout body="How the OS63 windows work." open title="New case study" />
      </InformFlyoutStack>
    ),
  },
  {
    covers: ['mdx-page-skeleton'],
    id: 'mdx-page-skeleton',
    label: 'MDX page skeleton',
    Screen: () => <MdxPageSkeleton variant="lesson" />,
  },
  {
    covers: ['media-lightbox'],
    id: 'media-lightbox',
    label: 'Media lightbox',
    Screen: MediaLightboxScreen,
  },
  {
    covers: ['video-dialog'],
    id: 'video-dialog',
    label: 'Video dialog',
    Screen: () => (
      <VideoDialog
        isOpen
        onOpenChange={() => {}}
        title="Product tour"
        trigger={<Button>Watch the tour</Button>}
      />
    ),
  },
]
