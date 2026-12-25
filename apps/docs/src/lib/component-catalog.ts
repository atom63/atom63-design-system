export type ComponentPreviewProfile = 'canvas' | 'compact' | 'standard'
import componentUsage from '../../../../packages/design/generated/component-usage.json'
import { getComponentMaturity } from './component-contract'

export type ComponentStatus = 'preview' | 'stable'

/**
 * One line of guidance per contract value, keyed by the value: the `usage.axes` of the
 * component's spec in packages/design. The docs pages and the agent index read them here.
 */
export type ComponentAxisGuidance = {
  size?: Readonly<Record<string, string>>
  state?: Readonly<Record<string, string>>
  variant?: Readonly<Record<string, string>>
}

/** A spec's `usage` block, as packages/design/generated/component-usage.json carries it. */
type ComponentUsage = {
  axes?: ComponentAxisGuidance
  guidance?: readonly string[]
  related: readonly string[]
  summary: string
  when: string
}

export type ComponentCatalogItem = {
  additionalValueExports?: readonly string[]
  axisGuidance?: ComponentAxisGuidance
  category: string
  /** Lines that replace the group's general guidance for this component. */
  guidance?: readonly string[]
  importPath:
    | '@atom63/ui-react'
    | '@atom63/ui-react/calendar'
    | '@atom63/ui-react/chart'
    | '@atom63/ui-react/layout'
  previewProfile: ComponentPreviewProfile
  relatedSlugs: readonly string[]
  slug: string
  status: ComponentStatus
  storyExport: string
  summary: string
  usage: string
  usageExports: readonly string[]
}

export type ComponentCatalogGroup = {
  description: string
  id: string
  items: readonly ComponentCatalogItem[]
  title: string
}

/**
 * What the docs site adds to a component's usage guidance: the React exports a usage snippet
 * imports and the entry point they come from. The guidance itself (summary, when to use it, axis
 * lines, related components) is design, so it lives in the component's spec in packages/design.
 */
type ComponentDefinition = Pick<ComponentCatalogItem, 'additionalValueExports' | 'usageExports'> &
  Partial<Pick<ComponentCatalogItem, 'importPath'>>

const componentDefinitions: Record<string, ComponentDefinition> = {
  accordion: {
    usageExports: ['Accordion', 'AccordionItem', 'AccordionTrigger', 'AccordionContent'],
  },
  alert: { usageExports: ['Alert', 'AlertTitle', 'AlertDescription'] },
  'alert-dialog': {
    usageExports: ['AlertDialog', 'AlertDialogTrigger', 'AlertDialogContent', 'AlertDialogAction'],
  },
  amount: { usageExports: ['Amount'] },
  'animated-check': { usageExports: ['AnimatedCheck'] },
  'app-view': { importPath: '@atom63/ui-react/layout', usageExports: ['AppView'] },
  'art-plate': { usageExports: ['ArtPlate'] },
  autocomplete: {
    usageExports: ['Autocomplete', 'AutocompleteInput', 'AutocompletePopup', 'AutocompleteItem'],
  },
  avatar: { usageExports: ['Avatar', 'AvatarImage', 'AvatarFallback'] },
  badge: { usageExports: ['Badge'] },
  breadcrumb: {
    usageExports: [
      'Breadcrumb',
      'BreadcrumbList',
      'BreadcrumbItem',
      'BreadcrumbLink',
      'BreadcrumbPage',
    ],
  },
  button: { usageExports: ['Button'] },
  'button-group': { usageExports: ['ButtonGroup', 'ButtonGroupText', 'ButtonGroupSeparator'] },
  calendar: { importPath: '@atom63/ui-react/calendar', usageExports: ['Calendar'] },
  card: { usageExports: ['Card', 'CardHeader', 'CardTitle', 'CardContent'] },
  carousel: {
    usageExports: [
      'Carousel',
      'CarouselContent',
      'CarouselItem',
      'CarouselPrevious',
      'CarouselNext',
    ],
  },
  chart: { importPath: '@atom63/ui-react/chart', usageExports: ['Chart'] },
  'chat-approval': { usageExports: ['ChatApproval'] },
  'chat-attachment': { usageExports: ['ChatAttachments', 'ChatAttachment'] },
  'chat-composer': { usageExports: ['ChatComposer'] },
  'chat-conversation': { usageExports: ['ChatConversation', 'useChatAutoScroll'] },
  'chat-message': { usageExports: ['ChatMessageList', 'ChatMessage'] },
  'chat-sources': { usageExports: ['ChatSources', 'ChatSource'] },
  'chat-steps': { usageExports: ['ChatSteps', 'ChatStep'] },
  'chat-suggestions': { usageExports: ['ChatSuggestions'] },
  'chat-typing-indicator': { usageExports: ['ChatTypingIndicator'] },
  checkbox: { usageExports: ['Checkbox', 'CheckboxGroup'] },
  collapsible: { usageExports: ['Collapsible', 'CollapsibleTrigger', 'CollapsibleContent'] },
  combobox: {
    usageExports: [
      'Combobox',
      'ComboboxInput',
      'ComboboxChips',
      'ComboboxChip',
      'ComboboxChipsInput',
      'ComboboxPopup',
      'ComboboxList',
      'ComboboxItem',
    ],
  },
  command: {
    usageExports: ['Command', 'CommandInput', 'CommandPanel', 'CommandList', 'CommandItem'],
  },
  'connected-panel': {
    usageExports: ['ConnectedPanel', 'ConnectedPanelTrigger', 'ConnectedPanelContent'],
  },
  'context-menu': {
    usageExports: ['ContextMenu', 'ContextMenuTrigger', 'ContextMenuContent', 'ContextMenuItem'],
  },
  'copy-button': { usageExports: ['CopyButton'] },
  'date-picker': { importPath: '@atom63/ui-react/calendar', usageExports: ['DatePicker'] },
  'destination-link': { usageExports: ['DestinationLink', 'DestinationIndicator'] },
  dialog: { usageExports: ['Dialog', 'DialogTrigger', 'DialogContent'] },
  drawer: { usageExports: ['Drawer', 'DrawerTrigger', 'DrawerContent'] },
  'dropdown-menu': {
    usageExports: [
      'DropdownMenu',
      'DropdownMenuTrigger',
      'DropdownMenuContent',
      'DropdownMenuItem',
    ],
  },
  empty: {
    usageExports: ['Empty', 'EmptyHeader', 'EmptyTitle', 'EmptyDescription', 'EmptyContent'],
  },
  'feedback-state': { usageExports: ['FeedbackState'] },
  field: { usageExports: ['Field', 'FieldLabel', 'FieldDescription', 'FieldError'] },
  'file-dropzone': { usageExports: ['FileDropzone'] },
  form: { usageExports: ['Form', 'FormField', 'FormItem', 'FormControl', 'FormMessage'] },
  frame: { usageExports: ['Frame', 'FrameHeader', 'FrameTitle', 'FramePanel'] },
  'hover-card': { usageExports: ['HoverCard', 'HoverCardTrigger', 'HoverCardContent'] },
  input: { usageExports: ['Input', 'InputGroup', 'InputGroupAddon', 'InputGroupInput'] },
  'input-otp': { usageExports: ['InputOTP', 'InputOTPGroup', 'InputOTPSlot', 'InputOTPSeparator'] },
  item: { usageExports: ['Item', 'ItemContent', 'ItemTitle', 'ItemActions'] },
  kbd: { usageExports: ['Kbd', 'KbdGroup'] },
  label: { usageExports: ['Label'] },
  'layered-scene': {
    usageExports: [
      'LayeredScene',
      'LayeredScenePlate',
      'LayeredSceneContent',
      'LayeredSceneStage',
      'LayeredSceneForeground',
    ],
  },
  'load-more-trigger': { usageExports: ['LoadMoreTrigger'] },
  'loading-region': { usageExports: ['LoadingRegion'] },
  marquee: { usageExports: ['Marquee'] },
  'media-tile': { usageExports: ['MediaTile'] },
  menubar: {
    usageExports: ['Menubar', 'MenubarMenu', 'MenubarTrigger', 'MenubarContent', 'MenubarItem'],
  },
  message: { usageExports: ['Message', 'MessageList', 'MessageEvent'] },
  meter: { usageExports: ['Meter', 'MeterLabel', 'MeterValue', 'MeterTrack', 'MeterIndicator'] },
  'navigation-menu': {
    usageExports: [
      'NavigationMenu',
      'NavigationMenuList',
      'NavigationMenuItem',
      'NavigationMenuTrigger',
      'NavigationMenuContent',
    ],
  },
  'number-field': { usageExports: ['NumberField'] },
  'page-title': { usageExports: ['PageTitle', 'PageTitleBack'] },
  pagination: {
    usageExports: ['Pagination', 'PaginationContent', 'PaginationItem', 'PaginationLink'],
  },
  'panel-setting-button': { usageExports: ['PanelSettingButton'] },
  popover: { usageExports: ['Popover', 'PopoverTrigger', 'PopoverContent'] },
  'portal-container': { usageExports: ['PortalContainerProvider', 'usePortalContainer'] },
  'preview-card': { usageExports: ['PreviewCard', 'PreviewCardTrigger', 'PreviewCardPopup'] },
  progress: { usageExports: ['Progress', 'ProgressTrack', 'ProgressIndicator'] },
  'progressive-blur': { usageExports: ['ProgressiveBlur'] },
  'property-row': { usageExports: ['PropertyRow'] },
  prose: { usageExports: ['Prose'] },
  radio: { usageExports: ['Radio', 'RadioGroup', 'RadioGroupItem'] },
  rating: { usageExports: ['Rating'] },
  resizable: { usageExports: ['ResizablePanelGroup', 'ResizablePanel', 'ResizableHandle'] },
  'scroll-area': { usageExports: ['ScrollArea', 'ScrollBar'] },
  'scrollable-list': { usageExports: ['ScrollableList'] },
  'search-field': { usageExports: ['SearchField'] },
  'segmented-control': { usageExports: ['SegmentedControl'] },
  select: { usageExports: ['Select', 'SelectTrigger', 'SelectValue', 'SelectPopup', 'SelectItem'] },
  separator: { usageExports: ['Separator'] },
  sheet: { usageExports: ['Sheet', 'SheetTrigger', 'SheetContent'] },
  sidebar: {
    usageExports: [
      'SidebarProvider',
      'Sidebar',
      'SidebarContent',
      'SidebarMenu',
      'SidebarMenuButton',
    ],
  },
  'sidebar-nav-tree': {
    usageExports: ['SidebarNavGroup', 'SidebarNavLinkItem', 'SidebarNavCollapsibleItem'],
  },
  skeleton: { usageExports: ['Skeleton'] },
  slider: { usageExports: ['Slider', 'SliderValue'] },
  spinner: { usageExports: ['Spinner'] },
  spot: { usageExports: ['Spot'] },
  stat: { usageExports: ['Stat'] },
  steps: { usageExports: ['Steps'] },
  switch: { usageExports: ['Switch'] },
  'tab-bar': { usageExports: ['TabBar'] },
  table: {
    usageExports: ['Table', 'TableHeader', 'TableBody', 'TableRow', 'TableHead', 'TableCell'],
  },
  tabs: { usageExports: ['Tabs', 'TabsList', 'TabsTab', 'TabsPanel'] },
  'text-ticker': { usageExports: ['TextTicker'] },
  textarea: { usageExports: ['Textarea'] },
  toaster: { additionalValueExports: ['toast'], usageExports: ['Toaster', 'toast'] },
  toggle: { usageExports: ['Toggle'] },
  'toggle-group': { usageExports: ['ToggleGroup', 'ToggleGroupItem', 'ToggleGroupSeparator'] },
  toolbar: {
    usageExports: ['Toolbar', 'ToolbarGroup', 'ToolbarButton', 'ToolbarLink', 'ToolbarSeparator'],
  },
  tooltip: { usageExports: ['TooltipProvider', 'Tooltip', 'TooltipTrigger', 'TooltipContent'] },
}

const canvasPreviewComponents = new Set([
  'calendar',
  'carousel',
  'command',
  'navigation-menu',
  'resizable',
  'scroll-area',
  'scrollable-list',
  'sidebar',
  'sidebar-nav-tree',
  'table',
])

const standardPreviewComponents = new Set([
  'accordion',
  'alert-dialog',
  'autocomplete',
  'card',
  'connected-panel',
  'context-menu',
  'dialog',
  'drawer',
  'dropdown-menu',
  'empty',
  'feedback-state',
  'form',
  'input-otp',
  'item',
  'menubar',
  'popover',
  'preview-card',
  'select',
  'sheet',
  'toaster',
])

const storyExportOverrides: Record<string, string> = {
  command: 'Inline',
  'destination-link': 'Internal',
  'load-more-trigger': 'States',
  meter: 'Levels',
  progress: 'WithLabelAndValue',
  resizable: 'Horizontal',
  sidebar: 'DocsPreview',
  toolbar: 'WithMainAction',
  skeleton: 'CardPlaceholder',
}

function component(slug: string, category: string): ComponentCatalogItem {
  const definition = componentDefinitions[slug]
  if (!definition) {
    throw new Error(`Missing component catalog definition: ${slug}`)
  }
  // Every catalog component has a contract that declares its maturity; none defaults to stable.
  const status = getComponentMaturity(slug)
  if (!status) {
    throw new Error(
      `${slug} has no contract maturity: add packages/ui-foundation/contracts/components/${slug}.json`
    )
  }

  const usage = (componentUsage as Record<string, ComponentUsage | undefined>)[slug]
  if (!usage) {
    throw new Error(
      `${slug} has no usage guidance: add a \`usage\` block to packages/design/components/${slug}/component.json`
    )
  }

  return {
    ...definition,
    ...(usage.axes ? { axisGuidance: usage.axes } : {}),
    ...(usage.guidance ? { guidance: usage.guidance } : {}),
    relatedSlugs: usage.related,
    summary: usage.summary,
    usage: usage.when,
    category,
    importPath: definition.importPath ?? '@atom63/ui-react',
    previewProfile: canvasPreviewComponents.has(slug)
      ? 'canvas'
      : standardPreviewComponents.has(slug)
        ? 'standard'
        : 'compact',
    slug,
    status,
    storyExport: storyExportOverrides[slug] ?? 'Playground',
  }
}

function components(category: string, slugs: readonly string[]) {
  return slugs.map(slug => component(slug, category))
}

export const componentCatalogGroups = [
  {
    description: 'Actions and links that perform work or move to a destination.',
    id: 'actions',
    items: components('actions', [
      'button',
      'button-group',
      'copy-button',
      'destination-link',
      'toolbar',
    ]),
    title: 'Actions',
  },
  {
    description: 'Input, selection, validation, and structured form composition.',
    id: 'forms-and-selection',
    items: components('forms-and-selection', [
      'autocomplete',
      'calendar',
      'chat-composer',
      'checkbox',
      'combobox',
      'date-picker',
      'field',
      'file-dropzone',
      'form',
      'input',
      'input-otp',
      'label',
      'media-tile',
      'number-field',
      'panel-setting-button',
      'property-row',
      'radio',
      'rating',
      'search-field',
      'segmented-control',
      'select',
      'slider',
      'switch',
      'textarea',
      'toggle',
      'toggle-group',
    ]),
    title: 'Forms and selection',
  },
  {
    description: 'Wayfinding, commands, menus, and movement between views.',
    id: 'navigation',
    items: components('navigation', [
      'breadcrumb',
      'command',
      'context-menu',
      'dropdown-menu',
      'menubar',
      'navigation-menu',
      'page-title',
      'pagination',
      'sidebar',
      'sidebar-nav-tree',
      'tab-bar',
      'tabs',
    ]),
    title: 'Navigation',
  },
  {
    description: 'Layered surfaces that manage focus, context, and temporary detail.',
    id: 'overlays',
    items: components('overlays', [
      'alert-dialog',
      'dialog',
      'drawer',
      'hover-card',
      'popover',
      'portal-container',
      'preview-card',
      'sheet',
      'tooltip',
    ]),
    title: 'Overlays',
  },
  {
    description: 'Structures for grouping, presenting, and scrolling through content.',
    id: 'content-and-surfaces',
    items: components('content-and-surfaces', [
      'accordion',
      'alert',
      'amount',
      'app-view',
      'art-plate',
      'avatar',
      'badge',
      'card',
      'carousel',
      'chart',
      'chat-approval',
      'chat-attachment',
      'chat-conversation',
      'chat-message',
      'chat-sources',
      'chat-steps',
      'chat-suggestions',
      'collapsible',
      'connected-panel',
      'empty',
      'feedback-state',
      'frame',
      'item',
      'layered-scene',
      'message',
      'prose',
      'scroll-area',
      'scrollable-list',
      'separator',
      'spot',
      'stat',
      'table',
    ]),
    title: 'Content and surfaces',
  },
  {
    description: 'Progress, motion, loading, keyboard notation, and layout helpers.',
    id: 'feedback-and-utilities',
    items: components('feedback-and-utilities', [
      'animated-check',
      'chat-typing-indicator',
      'kbd',
      'load-more-trigger',
      'loading-region',
      'marquee',
      'meter',
      'progress',
      'progressive-blur',
      'resizable',
      'skeleton',
      'spinner',
      'steps',
      'text-ticker',
      'toaster',
    ]),
    title: 'Feedback and utilities',
  },
] as const satisfies readonly ComponentCatalogGroup[]

export const componentCatalogItems = componentCatalogGroups.flatMap(group => group.items)

export function componentDocSlug(slug: string): string {
  return `component-${slug}`
}

/** A component's page: `button` -> `/components/button`. */
export function componentDocPath(slug: string): string {
  return `/components/${slug}`
}

export function componentSlugFromDocSlug(docSlug: string): string | null {
  if (!docSlug.startsWith('component-')) {
    return null
  }

  const componentSlug = docSlug.slice('component-'.length)
  return componentCatalogItems.some(item => item.slug === componentSlug) ? componentSlug : null
}

export function componentCatalogGroupForSlug(slug: string): ComponentCatalogGroup | undefined {
  return componentCatalogGroups.find(group => group.items.some(item => item.slug === slug))
}

const componentLabelOverrides: Record<string, string> = {
  'input-otp': 'Input OTP',
  kbd: 'Kbd',
}

export function componentLabel(slug: string): string {
  const override = componentLabelOverrides[slug]
  if (override) {
    return override
  }

  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
