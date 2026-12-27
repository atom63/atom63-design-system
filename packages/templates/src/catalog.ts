/*
 * Every template's metadata, pages first. The docs gallery and (later) the
 * agent index read this list; check:templates fails when a template is
 * missing from it.
 */
import { template as appView } from './pages/app-view/app-view'
import { template as collectionsPage } from './pages/collections-page/collections-page'
import { template as chatPage } from './pages/chat-page/chat-page'
import { template as dashboardPage } from './pages/dashboard-page/dashboard-page'
import { template as listPage } from './pages/list-page/list-page'
import { template as mediaReviewPage } from './pages/media-review-page/media-review-page'
import { template as mediaWallPage } from './pages/media-wall-page/media-wall-page'
import { template as onboardingPage } from './pages/onboarding-page/onboarding-page'
import { template as readingPage } from './pages/reading-page/reading-page'
import { template as settingsPage } from './pages/settings-page/settings-page'
import { template as signInPage } from './pages/sign-in-page/sign-in-page'
import { template as activityList } from './blocks/activity-list/activity-list'
import { template as appShell } from './blocks/app-shell/app-shell'
import { template as askElsewhere } from './blocks/ask-elsewhere/ask-elsewhere'
import { template as authCard } from './blocks/auth-card/auth-card'
import { template as chatPanel } from './blocks/chat-panel/chat-panel'
import { template as dataTableSection } from './blocks/data-table-section/data-table-section'
import { template as detailPanel } from './blocks/detail-panel/detail-panel'
import { template as emptyState } from './blocks/empty-state/empty-state'
import { template as filterBar } from './blocks/filter-bar/filter-bar'
import { template as filterChips } from './blocks/filter-chips/filter-chips'
import { template as gettingStartedChecklist } from './blocks/getting-started-checklist/getting-started-checklist'
import { template as mediaDecision } from './blocks/media-decision/media-decision'
import { template as pageHeader } from './blocks/page-header/page-header'
import { template as promptCard } from './blocks/prompt-card/prompt-card'
import { template as settingsSection } from './blocks/settings-section/settings-section'
import { template as statRow } from './blocks/stat-row/stat-row'
import { template as tabBar } from './blocks/tab-bar/tab-bar'

export interface TemplateEntry {
  category: string
  description: string
  id: string
  kind: 'block' | 'page'
  readiness: 'draft' | 'ready'
  /** The Storybook story id of the template's Desktop story. */
  storyId: string
  tags: readonly string[]
  title: string
}

const storyId = (kind: 'block' | 'page', title: string) =>
  `templates-${kind === 'page' ? 'pages' : 'blocks'}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}--desktop`

export const templateCatalog: readonly TemplateEntry[] = [
  appView,
  chatPage,
  collectionsPage,
  dashboardPage,
  listPage,
  mediaReviewPage,
  mediaWallPage,
  onboardingPage,
  readingPage,
  settingsPage,
  signInPage,
  activityList,
  appShell,
  askElsewhere,
  authCard,
  chatPanel,
  dataTableSection,
  detailPanel,
  emptyState,
  filterBar,
  filterChips,
  gettingStartedChecklist,
  mediaDecision,
  pageHeader,
  promptCard,
  settingsSection,
  statRow,
  tabBar,
].map(entry => ({ ...entry, storyId: storyId(entry.kind, entry.title) }))
