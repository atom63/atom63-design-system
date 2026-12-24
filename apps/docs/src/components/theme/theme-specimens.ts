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
  { id: 'panels', load: () => import('./specimens/panels'), title: 'Panels' },
  { id: 'media', load: () => import('./specimens/media'), title: 'Media' },
  { id: 'mdx', load: () => import('./specimens/mdx'), title: 'MDX' },
  { id: 'widgets', load: () => import('./specimens/widgets'), title: 'Widgets' },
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
