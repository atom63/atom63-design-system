/*
 * Templates are starting points to copy into a product (`atom63 copy`, the
 * shadcn registry, or the app kind of @atom63/create), not components to
 * import. The docs gallery reads the catalog from here.
 */
export {
  ActivityList,
  type ActivityItem,
  type ActivityListProps,
} from './blocks/activity-list/activity-list'
export {
  AppShell,
  type AppShellLabels,
  type AppShellLinkProps,
  type AppShellNavItem,
  type AppShellProps,
} from './blocks/app-shell/app-shell'
export {
  AskElsewhere,
  type AskElsewhereProps,
  type Assistant,
} from './blocks/ask-elsewhere/ask-elsewhere'
export { AuthCard, type AuthCardProps } from './blocks/auth-card/auth-card'
export {
  ChatPanel,
  type ChatPanelMessage,
  type ChatPanelProps,
  type ChatPanelStep,
  ChatThread,
  type ChatThreadProps,
} from './blocks/chat-panel/chat-panel'
export {
  DataTableSection,
  type DataTableColumn,
  type DataTableEmpty,
  type DataTableSectionProps,
} from './blocks/data-table-section/data-table-section'
export {
  DetailPanel,
  type DetailField,
  type DetailPanelProps,
} from './blocks/detail-panel/detail-panel'
export { EmptyState, type EmptyStateProps } from './blocks/empty-state/empty-state'
export {
  FilterBar,
  type FilterBarOption,
  type FilterBarProps,
} from './blocks/filter-bar/filter-bar'
export {
  type FilterChip,
  FilterChips,
  type FilterChipsProps,
} from './blocks/filter-chips/filter-chips'
export {
  GettingStartedChecklist,
  type ChecklistStep,
  type GettingStartedChecklistProps,
} from './blocks/getting-started-checklist/getting-started-checklist'
export {
  type MediaCandidate,
  MediaDecision,
  type MediaDecisionLabels,
  type MediaDecisionProps,
} from './blocks/media-decision/media-decision'
export { PageHeader, type PageHeaderProps } from './blocks/page-header/page-header'
export { PromptCard, type PromptCardProps } from './blocks/prompt-card/prompt-card'
export {
  SettingsRow,
  type SettingsRowIds,
  type SettingsRowProps,
  SettingsSection,
  SettingsSwitchRow,
  type SettingsSectionProps,
  type SettingsSwitchRowProps,
} from './blocks/settings-section/settings-section'
export { StatRow, type Stat, type StatRowProps } from './blocks/stat-row/stat-row'
export {
  TabBar,
  type TabBarItem,
  type TabBarLinkProps,
  type TabBarProps,
} from './blocks/tab-bar/tab-bar'
export { AppViewPage } from './pages/app-view/app-view'
export {
  type ChatConversation,
  ChatPage,
  type ChatPageLinkProps,
  type ChatPageProps,
} from './pages/chat-page/chat-page'
export {
  type Collection,
  type CollectionProject,
  CollectionsPage,
  type CollectionsPageProps,
} from './pages/collections-page/collections-page'
export {
  DashboardContent,
  type DashboardContentProps,
  DashboardPage,
  type DashboardPageProps,
  type DashboardState,
} from './pages/dashboard-page/dashboard-page'
export { ListContent, ListPage, type ListPageProps } from './pages/list-page/list-page'
export {
  MediaReviewPage,
  type MediaReviewPageProps,
  type ReviewDecision,
  type ReviewOutcome,
} from './pages/media-review-page/media-review-page'
export {
  MediaWallPage,
  type MediaWallPageProps,
  type WallDay,
  type WallPicture,
} from './pages/media-wall-page/media-wall-page'
export { OnboardingContent, OnboardingPage } from './pages/onboarding-page/onboarding-page'
export {
  ReadingPage,
  type ReadingPageProps,
  type ReadingSection,
} from './pages/reading-page/reading-page'
export {
  SettingsContent,
  type SettingsContentProps,
  SettingsPage,
} from './pages/settings-page/settings-page'
export { SignInPage, type SignInPageProps } from './pages/sign-in-page/sign-in-page'
export { templateCatalog, type TemplateEntry } from './catalog'
