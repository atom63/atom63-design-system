import type { ThemeSpecimenGroup } from './specimens/kit'

export type { ThemeSpecimenGroup } from './specimens/kit'

export type ThemeSpecimenSet = {
  id: string
  /** A set loads when it is opened: together they draw over 150 components in each theme. */
  load: () => Promise<{ default: readonly ThemeSpecimenGroup[] }>
  title: string
}

/** What the review page draws, one set at a time, in the order of its tabs. */
export const themeSpecimenSets: readonly ThemeSpecimenSet[] = [
  { id: 'components', load: () => import('./specimens/components'), title: 'Components' },
  { id: 'parts', load: () => import('./specimens/parts'), title: 'Parts' },
  { id: 'panels', load: () => import('./specimens/panels'), title: 'Panels' },
  { id: 'media', load: () => import('./specimens/media'), title: 'Media' },
  { id: 'mdx', load: () => import('./specimens/mdx'), title: 'MDX' },
  { id: 'widgets', load: () => import('./specimens/widgets'), title: 'Widgets' },
  { id: 'desktop', load: () => import('./specimens/desktop'), title: 'Desktop' },
  { id: 'inform', load: () => import('./specimens/inform'), title: 'Inform' },
  { id: 'screens', load: () => import('./specimens/screen-frames'), title: 'Full screen' },
]

/**
 * Components the page can't draw, each with its reason. Only one that paints nothing belongs
 * here: "looks like another component" is how a broken one goes unseen.
 */
export const themeSpecimenOmissions: Readonly<Record<string, string>> = {
  'portal-container': 'Draws nothing: it says where overlays mount.',
  'ui-provider': 'Draws nothing: every pane of the page is one.',
}

/**
 * Exported components no row draws, each with its reason: it paints nothing, or it comes with no
 * look for a theme to change. `theme-exports.test.tsx` holds the packages to this list.
 */
export const themeExportOmissions: Readonly<Record<string, string>> = {
  AlertDialogCreateHandle: 'Not a component: it makes a handle that opens a dialog from code.',
  ArticleMDXContentProvider: 'Paints nothing: it maps MDX elements to components.',
  Atom63Theme: 'Paints nothing: it sets the theme, as every pane of the page does.',
  AutocompleteCollection: 'Paints nothing: it repeats an item.',
  AutocompleteRow: 'No look of its own: it groups the cells of a grid list.',
  AutocompleteValue: 'Paints nothing: it hands the text to its child.',
  CommandCreateHandle: 'Not a component: it makes a handle that opens a dialog from code.',
  DocsMDXContentProvider: 'Paints nothing: it maps MDX elements to components.',
  DropdownMenuPortal: 'Paints nothing: it says where the menu mounts.',
  InformOutlet: 'Paints nothing itself: it picks which of the drawn surfaces shows.',
  InformProvider: 'Paints nothing: it holds the messages.',
  LightboxCaption: 'No look of its own: a headless part the app styles.',
  LightboxCounter: 'No look of its own: a headless part the app styles.',
  MenubarPortal: 'Paints nothing: it says where the menu mounts.',
  PopoverAnchor: 'Paints nothing: it marks where a popover points.',
  TooltipCreateHandle: 'Not a component: it makes a handle that opens a tooltip from code.',
  TooltipProvider: 'Paints nothing: it shares the delay of its tooltips.',
  VideoManagerProvider: 'Paints nothing: it lets one video play at a time.',
  WidgetLinkProvider: 'Paints nothing: it says how widgets draw a link.',
  WidgetSurfaceSizeProvider: 'Paints nothing: it passes a size down.',
}
