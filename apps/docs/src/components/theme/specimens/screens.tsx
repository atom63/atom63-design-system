import {
  InformCornerFlyout,
  InformDialog,
  InformFlyoutStack,
  InformSpotlight,
} from '@atom63/inform/surfaces'
import { MdxPageSkeleton } from '@atom63/mdx/blocks'
import {
  Autocomplete,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  Button,
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from '@atom63/ui-react'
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

const CITIES = ['Lisbon', 'London', 'Los Angeles']

/* An open list hides the rest of its page from assistive technology, so it needs its own. */
function AutocompleteScreen() {
  return (
    <div className="p-section">
      <Autocomplete defaultValue="L" items={CITIES} open>
        <AutocompleteInput aria-label="City" showClear />
        <AutocompletePopup>
          <AutocompleteList>
            {(city: string) => (
              <AutocompleteItem key={city} value={city}>
                {city}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompletePopup>
      </Autocomplete>
    </div>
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
        <DialogPopup>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Give this project a new name.</DialogDescription>
          </DialogHeader>
        </DialogPopup>
      </Dialog>
    ),
  },
  {
    covers: ['autocomplete'],
    id: 'autocomplete',
    label: 'Autocomplete',
    Screen: AutocompleteScreen,
  },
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
