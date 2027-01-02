/** What the homepage says is in `@atom63/ui-react`. A test holds each to an export of the named entry. */
export interface PackagePart {
  label: string
  export: string
  /** The slug of the docs page that shows it. */
  page: string
}

const part = (
  label: string,
  name = label.replaceAll(/ (\w)/g, (_, letter: string) => letter.toUpperCase()),
  page = `component-${label.toLowerCase().replaceAll(' ', '-')}`
): PackagePart => ({ export: name, label, page })

const DESKTOP = 'pattern-desktop'

export const PACKAGE_PARTS: readonly { name: string; parts: readonly PackagePart[] }[] = [
  {
    name: 'Controls',
    parts: [
      part('Button'),
      part('Checkbox'),
      part('Combobox'),
      part('Input'),
      part('Number field'),
      part('Radio group', 'RadioGroup', 'component-radio'),
      part('Rating'),
      part('Segmented control'),
      part('Select'),
      part('Slider'),
      part('Switch'),
      part('Textarea'),
    ],
  },
  {
    name: 'Overlays',
    parts: [
      part('Alert dialog'),
      part('Command'),
      part('Context menu'),
      part('Dialog'),
      part('Drawer'),
      part('Dropdown menu'),
      part('Hover card'),
      part('Popover'),
      part('Sheet'),
      part('Tooltip'),
    ],
  },
  {
    name: 'Desktop',
    parts: [
      part('App menu bar', 'AppMenubar', DESKTOP),
      part('App shortcuts', 'useAppShortcuts', DESKTOP),
      part('List selection', 'useListSelection', DESKTOP),
      part('Selection box', 'SelectionBox', DESKTOP),
      part('Window', 'Window', DESKTOP),
      part('Window sidebar', 'WindowSidebar', DESKTOP),
    ],
  },
  {
    name: 'Data',
    parts: [
      part('Calendar'),
      part('Chart'),
      part('Meter'),
      part('Pagination'),
      part('Progress'),
      part('Stat'),
      part('Steps'),
      part('Table'),
    ],
  },
  {
    name: 'Media',
    parts: [
      part('Carousel'),
      part('Lightbox', 'MediaLightbox', 'pattern-lightbox'),
      part('Marquee'),
      part('Media frame'),
      part('Media tile'),
    ],
  },
]
