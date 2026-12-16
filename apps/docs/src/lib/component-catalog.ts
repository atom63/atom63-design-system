export type ComponentPreviewProfile = 'canvas' | 'compact' | 'standard'
import { getComponentMaturity } from './component-contract'

export type ComponentStatus = 'preview' | 'stable'

/**
 * One line of guidance per contract value, keyed by the value. The docs pages,
 * and the agent index read these lines from here.
 */
export type ComponentAxisGuidance = {
  size?: Readonly<Record<string, string>>
  state?: Readonly<Record<string, string>>
  variant?: Readonly<Record<string, string>>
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

type ComponentDefinition = Pick<
  ComponentCatalogItem,
  | 'additionalValueExports'
  | 'axisGuidance'
  | 'guidance'
  | 'relatedSlugs'
  | 'summary'
  | 'usage'
  | 'usageExports'
> &
  Partial<Pick<ComponentCatalogItem, 'importPath'>>

const componentDefinitions: Record<string, ComponentDefinition> = {
  accordion: {
    relatedSlugs: ['collapsible', 'tabs'],
    summary: 'Accordion coordinates a set of disclosure sections with shared keyboard behavior.',
    usage:
      'Use it when several related sections may be collapsed; use Collapsible for one disclosure.',
    usageExports: ['Accordion', 'AccordionItem', 'AccordionTrigger', 'AccordionContent'],
  },
  alert: {
    relatedSlugs: ['feedback-state', 'toaster', 'alert-dialog'],
    summary:
      'Alert presents persistent inline feedback with optional icon, action, and description.',
    usage:
      'Keep it in the page when the message should remain available after the triggering event.',
    usageExports: ['Alert', 'AlertTitle', 'AlertDescription'],
  },
  'alert-dialog': {
    relatedSlugs: ['dialog', 'sheet', 'drawer'],
    summary: 'Alert Dialog interrupts a flow to confirm a consequential decision.',
    usage: 'Reserve it for decisions that need explicit acknowledgement, not routine information.',
    usageExports: ['AlertDialog', 'AlertDialogTrigger', 'AlertDialogContent', 'AlertDialogAction'],
  },
  amount: {
    relatedSlugs: ['badge', 'text-ticker'],
    summary:
      'Amount draws a money amount in a display text role, with the fraction smaller and raised, as banking and pricing screens draw a balance.',
    usage:
      'Use Amount for a balance, a price or the amount being sent: the hero number of a screen. It formats the value for the locale with Intl.NumberFormat and reads as one label. Body-size amounts in rows stay plain text with tabular-nums.',
    usageExports: ['Amount'],
  },
  'animated-check': {
    relatedSlugs: ['spinner', 'progress', 'feedback-state'],
    summary: 'Animated Check is a decorative completion mark with a reduced-motion fallback.',
    usage:
      'Pair it with visible status text; the glyph is intentionally hidden from assistive technology.',
    usageExports: ['AnimatedCheck'],
  },
  'app-view': {
    importPath: '@atom63/ui-react/layout',
    relatedSlugs: ['sidebar', 'tabs'],
    summary:
      'A full-window app frame: a top bar, an icon rail, a side panel, the scrolling main region, a details aside and docked bars, for a window or a phone screen.',
    usage:
      'Wrap a product view that has no site header or footer; pass layout="phone" for a phone app screen. A window takes chrome="flush" for columns to its edges, panelWidth for the side panel (18rem by default), and overlay for a control floating over the main region. For a multi-pane app, add rail (an icon column before the panel), aside (a thread or details pane after the main region, from lg up) and topBarSpan="main" (the top bar starts after the panel, which runs full height).',
    usageExports: ['AppView'],
  },
  'art-plate': {
    relatedSlugs: ['card', 'frame', 'progressive-blur'],
    summary:
      'Art Plate shows a full-bleed picture that owns its crop and keeps a safe area for headline and product UI.',
    usage:
      'Use Art Plate for a landing hero, a section band or a portfolio cover where the picture leads and content sits in a calm region of it.',
    usageExports: ['ArtPlate'],
  },
  autocomplete: {
    relatedSlugs: ['input', 'command', 'select'],
    summary: 'Autocomplete combines text entry with a filtered, keyboard-navigable collection.',
    usage:
      'Use it when typing should filter available values; use Select when scanning the list is enough.',
    usageExports: ['Autocomplete', 'AutocompleteInput', 'AutocompletePopup', 'AutocompleteItem'],
  },
  avatar: {
    relatedSlugs: ['badge', 'item'],
    summary: 'Avatar composes an image, fallback, badge, and grouped identity presentation.',
    usage:
      'Provide meaningful image alternative text and a stable fallback for failed or missing media.',
    usageExports: ['Avatar', 'AvatarImage', 'AvatarFallback'],
  },
  badge: {
    relatedSlugs: ['avatar', 'kbd', 'alert'],
    summary: 'Badge carries compact status or classification metadata beside primary content.',
    usage:
      'Keep badges short and non-interactive unless the surrounding semantic element owns the action.',
    usageExports: ['Badge'],
  },
  breadcrumb: {
    relatedSlugs: ['pagination', 'navigation-menu', 'sidebar-nav-tree'],
    summary: 'Breadcrumb exposes the current page within a navigable hierarchy.',
    usage: 'Mark the final item as the current page and collapse only intermediate levels.',
    usageExports: [
      'Breadcrumb',
      'BreadcrumbList',
      'BreadcrumbItem',
      'BreadcrumbLink',
      'BreadcrumbPage',
    ],
  },
  button: {
    axisGuidance: {
      variant: {
        primary:
          "The one primary action per view, when the product's main action is in its brand colour.",
        default:
          'Neutral solid: high emphasis without the brand colour (a white play button on dark, a black Pay button).',
        secondary: 'Muted neutral action for supporting tasks.',
        raised:
          'Light fill, soft shadow, no border; with shape="round", the floating button over a map or a light photo.',
        outline: 'Lower-emphasis alternative (Duplicate).',
        dashed: 'Add or filter affordance drawn as a dashed pill (+ Status).',
        ghost:
          'Lowest emphasis; toolbars and dismissals, with tone="muted" for quiet secondary actions.',
        link: 'Inline action styled as text; navigation should use a real link.',
        destructive: 'Only when the outcome destroys data.',
        'destructive-outline': 'Quieter destructive action, beside a safe default.',
        overlay: 'Forced contrast over media and imagery; the floating button over dark media.',
        glass: 'Compatibility alias of overlay; new work uses overlay.',
      },
      size: {
        xs: 'Dense UI.',
        sm: 'Compact rows and toolbars.',
        md: 'Default.',
        lg: 'Prominent calls to action.',
        xl: 'Hero and marketing surfaces.',
      },
      state: {
        rest: 'Resting appearance.',
        hover: 'Pointer over an enabled button.',
        pressed: 'While pressed, or held with data-pressed.',
        'focus-visible': 'Keyboard focus only; drawn as an outline.',
        disabled:
          'A neutral grey fill and muted label; ghost, link, overlay and glass fade only the label.',
        loading: 'Label keeps its width; the spinner overlays it.',
      },
    },
    relatedSlugs: ['button-group', 'toggle', 'copy-button'],
    summary: 'Button is the shared action primitive and defaults to safe non-submit behavior.',
    usage:
      'Use it for an in-place action such as submitting, saving, confirming or changing state; use a link when the outcome is navigation. Choose emphasis from the action hierarchy rather than making every action primary, and give icon-only buttons an accessible name. Draw secondary actions in toolbars, rows and card headers as variant="ghost" with tone="muted". shape="round" makes icon buttons circles (a play button) and labelled buttons pills.',
    usageExports: ['Button'],
  },
  'button-group': {
    relatedSlugs: ['button', 'toggle-group', 'segmented-control'],
    summary:
      'Button Group welds adjacent controls into one visual run without changing their semantics.',
    usage:
      'Use Toggle Group or Segmented Control when the group itself represents persistent selection.',
    usageExports: ['ButtonGroup', 'ButtonGroupText', 'ButtonGroupSeparator'],
  },
  calendar: {
    importPath: '@atom63/ui-react/calendar',
    relatedSlugs: ['input', 'select', 'popover'],
    summary:
      'Calendar provides themed single, range, and multi-date selection through React DayPicker.',
    usage:
      'Keep the selected value available outside the calendar when it is used in a form or popover.',
    usageExports: ['Calendar'],
  },
  card: {
    relatedSlugs: ['item', 'frame', 'preview-card'],
    summary: 'Card composes media, metadata, actions, and content into a reusable surface.',
    usage:
      'Put CardTitle and CardDescription inside CardContent. Unlike shadcn, CardHeader is a single row for a CardLabel and a CardAction, so a title placed there is squeezed and truncated. Do not make the whole card clickable when it also contains independent interactive controls. Pin an action over media with CardMediaOverlayTopEnd and CardMediaOverlayIconButton, a real overlay Button that needs an aria-label.',
    usageExports: ['Card', 'CardHeader', 'CardTitle', 'CardContent'],
  },
  carousel: {
    relatedSlugs: ['scrollable-list', 'scroll-area', 'button'],
    summary: 'Carousel coordinates an Embla viewport, slides, controls, and shared carousel state.',
    usage:
      'Use stable slide labels and keep essential content reachable without relying on drag alone. For a full-screen photo viewer use `MediaLightbox` from `@atom63/ui-react/media`; do not put a Carousel inside a fixed overlay, which has no scroll lock and no `touch-action` and lets the page drift vertically under a swipe.',
    usageExports: [
      'Carousel',
      'CarouselContent',
      'CarouselItem',
      'CarouselPrevious',
      'CarouselNext',
    ],
  },
  chart: {
    importPath: '@atom63/ui-react/chart',
    axisGuidance: {
      size: {
        md: 'A 240px plot with five y-axis ticks, for a chart that leads a section.',
        sm: 'A 160px plot with three ticks, for a compact card.',
      },
      state: {
        current:
          'A category picked by the pointer or the arrow keys; the tooltip shows its values.',
        rest: 'No category picked; only the marks, axes and legend show.',
      },
    },
    relatedSlugs: ['table', 'progress', 'card'],
    summary:
      'Chart draws a small line, area or bar chart (grouped or stacked) of a few series over a categorical axis, with a tooltip, a legend and a data table for screen readers.',
    usage:
      'Pass a `label`, the `categories` and up to five `series`; set `type` to line, area or bar and `layout="stacked"` to stack bars or areas. Series take --a63-chart-1 to 5 in order, which keep apart from the brand on every brand; give a series `color` to pin it. The plot is one tab stop: arrow keys, Home and End pick a category and show its tooltip; on a touchscreen a tap picks one and the reading stays until a tap outside. With no categories or series the plot shows `labels.empty`; while data loads, show a Skeleton the size of the plot and set aria-busy on the region. Every chart carries a data table of the same numbers, visually hidden unless `table="toggle"` adds a button that shows it. For big or live data, zooming, scatter or pie charts, or values below zero (they draw at zero, while the tooltip and table show the real value), use a charting library; when the exact numbers matter more than the shape, use a Table.',
    usageExports: ['Chart'],
  },
  'chat-approval': {
    relatedSlugs: ['chat-steps', 'chat-message', 'alert'],
    summary:
      'Asks the person to allow or deny one action an assistant wants to take, then shows their answer in its place.',
    usage:
      "Render one inside the assistant reply for each tool call in `approval-requested` (@atom63/agent). Allow and Deny only call `onAllow` and `onDeny`: record the answer with `runtime.respondToApproval` and pass the new `status` back, and the result takes the buttons' place. Say what will change in the children: the files, the recipient, the amount.",
    usageExports: ['ChatApproval'],
  },
  'chat-attachment': {
    relatedSlugs: ['chat-composer', 'chat-message', 'file-dropzone'],
    summary:
      'Shows one file sent with a message: an image as a thumbnail, any other file as its name and type.',
    usage:
      "Wrap chips in ChatAttachments. In a composer, give each a remove button (`onRemove`) and `busy` while it uploads; in a sent turn, pass them as ChatMessage's `attachments`, which draws them above the bubble on the turn's side. Map a `file` part from @atom63/agent to one chip.",
    usageExports: ['ChatAttachments', 'ChatAttachment'],
  },
  'chat-composer': {
    relatedSlugs: ['textarea', 'input', 'button'],
    summary:
      'ChatComposer is the message field of an assistant chat: by default one pill row with the attach slot, a growing textarea, the actions and a solid send button that turns into stop while a reply streams.',
    usage:
      'Place it at the bottom of a chat surface, the same width as the transcript; Enter sends and Shift+Enter adds a line; on a touchscreen Enter adds a line and the send button sends (set submitOnEnter to choose). The footnote holds the AI disclaimer. Keep the default inline layout (it grows into a block when the text wraps); use layout="stacked" when several actions need their own row. Pass onVoice for a voice button while the field is empty. Pass the last user message as recallValue so Up arrow brings it back to edit; Escape stops a streaming reply.',
    usageExports: ['ChatComposer'],
  },
  'chat-conversation': {
    relatedSlugs: ['chat-message', 'chat-composer', 'scroll-area'],
    summary:
      'ChatConversation is the scrolling viewport of an assistant chat: it follows the newest turn as replies stream in and offers a jump-to-latest button once the reader scrolls up.',
    usage:
      'Put a named ChatMessageList inside it, between the header and the ChatComposer, in a flex column that gives it the remaining height. It owns scrolling: it keeps the reader at the newest turn and stops following once they scroll back to read. For a scroll container of your own, use useChatAutoScroll.',
    usageExports: ['ChatConversation', 'useChatAutoScroll'],
  },
  'chat-message': {
    relatedSlugs: ['avatar', 'copy-button', 'card'],
    summary:
      "ChatMessage shows one turn of a conversation: the user's message in a tinted bubble on the trailing side, the assistant's as plain text or a bubble.",
    usage:
      'Render each turn of an assistant conversation inside a list about 48rem wide; put copy and feedback buttons in its actions slot. Render markdown replies at the full column width: the narrow MDX variant caps prose at 36rem.',
    usageExports: ['ChatMessageList', 'ChatMessage'],
  },
  'chat-sources': {
    relatedSlugs: ['chat-steps', 'chat-message', 'destination-link'],
    summary:
      'Lists the sources an assistant reply drew on, folded under one trigger that counts them.',
    usage:
      'Put it under the reply, next to ChatSteps, closed by default with a label that counts the sources. Map each `source` part from @atom63/agent to a ChatSource: a page by `href` (its host shows under the title), a document with no `href` as text with your own `description`.',
    usageExports: ['ChatSources', 'ChatSource'],
  },
  'chat-steps': {
    relatedSlugs: ['collapsible', 'accordion', 'spinner'],
    summary:
      'ChatSteps lists the tool calls and thinking steps behind an assistant reply in a collapsible group, each with a status icon.',
    usage:
      "Put it above the assistant's answer; keep it collapsed once the reply is done and open while steps are running.",
    usageExports: ['ChatSteps', 'ChatStep'],
  },
  'chat-suggestions': {
    relatedSlugs: ['chat-composer', 'chat-message', 'button'],
    summary:
      'ChatSuggestions offers a few prompts the reader can send with one press, usually in an empty conversation above the ChatComposer.',
    usage:
      "Show three or four short prompts while the conversation is empty and hide them once it starts; each press sends its prompt as the reader's message.",
    usageExports: ['ChatSuggestions'],
  },
  'chat-typing-indicator': {
    relatedSlugs: ['spinner', 'skeleton'],
    summary:
      'ChatTypingIndicator shows three pulsing dots while an assistant is preparing its reply, and announces it politely.',
    usage:
      "Show it in place of the assistant's message until the first text arrives, then replace it with the ChatMessage.",
    usageExports: ['ChatTypingIndicator'],
  },
  checkbox: {
    relatedSlugs: ['switch', 'radio', 'field'],
    summary:
      'Checkbox captures an independent checked, unchecked, or indeterminate choice, alone or in a checkbox group.',
    usage:
      'Associate every checkbox with a persistent label and explain indeterminate state in context. Group related boxes in CheckboxGroup with a group label; a parent box checks or clears them all.',
    usageExports: ['Checkbox', 'CheckboxGroup'],
  },
  collapsible: {
    relatedSlugs: ['accordion', 'connected-panel'],
    summary:
      'Collapsible controls one trigger and one region while preserving disclosure semantics.',
    usage:
      'Use it for a single optional region; use Accordion when several disclosures form a set.',
    usageExports: ['Collapsible', 'CollapsibleTrigger', 'CollapsibleContent'],
  },
  combobox: {
    relatedSlugs: ['autocomplete', 'select', 'badge'],
    summary: 'Combobox picks one or several values from a list that typing filters.',
    usage:
      'Use it when the list is too long to scan and the value must be one of its items; use Autocomplete when free text is allowed and Select when scanning is enough.',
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
    relatedSlugs: ['autocomplete', 'dialog', 'kbd'],
    summary:
      'Command provides a searchable command collection that can render inline or in a dialog.',
    usage:
      'Group actions by intent, expose empty results, and keep shortcuts supplementary to labels.',
    usageExports: ['Command', 'CommandInput', 'CommandPanel', 'CommandList', 'CommandItem'],
  },
  'connected-panel': {
    relatedSlugs: ['collapsible', 'popover', 'button'],
    summary: 'Connected Panel expands a trigger and its content as one continuous inline surface.',
    usage:
      'Use it when spatial continuity matters; use Popover when content should float independently.',
    usageExports: ['ConnectedPanel', 'ConnectedPanelTrigger', 'ConnectedPanelContent'],
  },
  'context-menu': {
    relatedSlugs: ['dropdown-menu', 'menubar'],
    summary:
      'Context Menu exposes supplemental actions from right-click or long-press interaction.',
    usage:
      'Never make it the only path to an action; provide a visible keyboard- and touch-reachable route.',
    usageExports: ['ContextMenu', 'ContextMenuTrigger', 'ContextMenuContent', 'ContextMenuItem'],
  },
  'copy-button': {
    relatedSlugs: ['button', 'toaster', 'tooltip'],
    summary: 'Copy Button owns clipboard feedback and the temporary copied state for one value.',
    usage: 'Mount one Toaster at the app root so copy outcomes are rendered as well as announced.',
    usageExports: ['CopyButton'],
  },
  'date-picker': {
    importPath: '@atom63/ui-react/calendar',
    relatedSlugs: ['calendar', 'select', 'popover'],
    summary: 'Date Picker shows a chosen date, or a range, in a field that opens a calendar.',
    usage:
      'Use it when people pick a date near a reference point and seeing the month helps; type into an Input when the date is known exactly, such as a birthday.',
    usageExports: ['DatePicker'],
  },
  'destination-link': {
    relatedSlugs: ['breadcrumb', 'navigation-menu', 'button'],
    summary: 'Destination Link distinguishes internal navigation from safe external navigation.',
    usage:
      'Pass the app router link through render for internal routes and preserve visible destination cues. It draws no underline by default, for cards, titles and icon links; set variant="inline" for a text link in prose.',
    usageExports: ['DestinationLink', 'DestinationIndicator'],
  },
  dialog: {
    relatedSlugs: ['alert-dialog', 'sheet', 'drawer'],
    summary: 'Dialog provides modal task structure, focus management, and responsive placement.',
    usage:
      'Give every dialog a title and a deliberate close path; use Alert Dialog for confirmation. The built-in close button is named "Close" in English; pass a localized name as closeProps={{ \'aria-label\': … }}.',
    usageExports: ['Dialog', 'DialogTrigger', 'DialogContent'],
  },
  drawer: {
    relatedSlugs: ['sheet', 'dialog'],
    summary: 'Drawer presents modal content from a viewport edge with drag-aware behavior.',
    usage:
      'Use it for a temporary edge surface, not as a replacement for persistent page navigation. A top or bottom drawer stops --a63-drawer-gutter (6rem) short of the opposite edge; pass gutter to change it for one drawer. When the app keeps a dock or bar on screen above its overlays, set --a63-overlay-inset-bottom on :root and drawers, sheets and dialogs leave room for it.',
    usageExports: ['Drawer', 'DrawerTrigger', 'DrawerContent'],
  },
  'dropdown-menu': {
    relatedSlugs: ['context-menu', 'menubar', 'button'],
    summary: 'Dropdown Menu presents a button-triggered set of compact actions and choices.',
    usage:
      'Write action labels as commands and use checkbox or radio items only for persistent choices.',
    usageExports: [
      'DropdownMenu',
      'DropdownMenuTrigger',
      'DropdownMenuContent',
      'DropdownMenuItem',
    ],
  },
  empty: {
    relatedSlugs: ['feedback-state', 'alert', 'button'],
    summary: 'Empty provides composable structure for empty collections and unavailable content.',
    usage:
      'Use Empty to lay out your own empty or error message from parts (media, title, description, actions, EmptyErrorDetail); it announces nothing. Use FeedbackState instead when a data region switches between loading, empty, error or no results: it ships the copy and icons and announces each change. Explain why content is absent and offer an action only when there is a useful next step.',
    usageExports: ['Empty', 'EmptyHeader', 'EmptyTitle', 'EmptyDescription', 'EmptyContent'],
  },
  'feedback-state': {
    relatedSlugs: ['empty', 'alert', 'toaster'],
    summary: 'Feedback State packages common empty, error, and no-results messages with actions.',
    usage:
      'Use FeedbackState for the state of a data region (a table, a list, a widget): set state to loading, empty, error, not-found, no-results, offline or stale, and it supplies the icon and copy and announces each change (an error as an alert). For a one-off empty message you compose yourself, use Empty; for a whole page, the empty-state block. Keep the root mounted while the region loads. With state error and an Error, the friendly description stays and error.message shows as a smaller detail line under it. To localize, pass labels.titles and labels.descriptions (per kind) and labels.noResults.',
    usageExports: ['FeedbackState'],
  },
  field: {
    relatedSlugs: ['form', 'input', 'label'],
    summary:
      'Field composes labels, descriptions, errors, and controls into consistent form structure.',
    usage:
      'Keep the control id and ARIA relationships explicit; layout does not replace semantic wiring.',
    usageExports: ['Field', 'FieldLabel', 'FieldDescription', 'FieldError'],
  },
  'file-dropzone': {
    relatedSlugs: ['input', 'field', 'button'],
    summary:
      'File Dropzone takes files dropped onto it or chosen from the system picker, with a title, a hint about accepted files and a dragging state.',
    usage:
      'Use it where a person adds a photo, a document or several files; it filters drops by accept, reports accepted and rejected files, and keeps the native file input so keyboard and screen readers pick files the usual way. Pass orientation horizontal for a compact row in a form or side panel.',
    usageExports: ['FileDropzone'],
  },
  form: {
    relatedSlugs: ['field', 'input', 'button'],
    summary:
      'Form connects React Hook Form state to shared labels, controls, descriptions, and messages.',
    usage: 'Use it when React Hook Form owns validation; use Field for framework-neutral layout.',
    usageExports: ['Form', 'FormField', 'FormItem', 'FormControl', 'FormMessage'],
  },
  frame: {
    relatedSlugs: ['card', 'connected-panel'],
    summary:
      'Frame composes header, panel, description, and footer regions into a chrome-aware surface.',
    usage:
      'Use it for application chrome with distinct regions; use Card for content-first composition.',
    usageExports: ['Frame', 'FrameHeader', 'FrameTitle', 'FramePanel'],
  },
  'hover-card': {
    relatedSlugs: ['preview-card', 'tooltip', 'popover'],
    summary: 'Hover Card reveals contextual preview content from a hover- or focusable trigger.',
    usage:
      'Keep essential information outside the card because hover is not available in every input mode.',
    usageExports: ['HoverCard', 'HoverCardTrigger', 'HoverCardContent'],
  },
  input: {
    relatedSlugs: ['field', 'textarea', 'autocomplete'],
    summary: 'Input provides the shared single-line field and composable Input Group anatomy.',
    usage:
      'Pair it with a persistent label and use Input Group for addons instead of absolute positioning.',
    usageExports: ['Input', 'InputGroup', 'InputGroupAddon', 'InputGroupInput'],
  },
  'input-otp': {
    relatedSlugs: ['input', 'field'],
    summary: 'Input OTP composes accessible one-time-code slots over the input-otp primitive.',
    usage:
      'Label the complete code field and let the slot group express presentation, not separate inputs.',
    usageExports: ['InputOTP', 'InputOTPGroup', 'InputOTPSlot', 'InputOTPSeparator'],
  },
  item: {
    relatedSlugs: ['card', 'separator', 'avatar'],
    summary:
      'Item provides structured row regions for media, content, actions, and supporting detail.',
    usage:
      'Keep the row hierarchy predictable and avoid nesting unrelated actions inside a row-level link. For a dense list (an inbox, a message list), pass size="sm" (12px block padding) or size="xs" (8px); the default is 16px. Put rows in an ItemGroup: it is a list, so a screen reader hears the count.',
    usageExports: ['Item', 'ItemContent', 'ItemTitle', 'ItemActions'],
  },
  kbd: {
    relatedSlugs: ['command', 'tooltip'],
    summary: 'Kbd presents keyboard input notation without implying an interactive control.',
    usage:
      'Render the same shortcut the product actually handles and keep it supplemental to an action label.',
    usageExports: ['Kbd', 'KbdGroup'],
  },
  label: {
    relatedSlugs: ['field', 'input', 'checkbox'],
    summary: 'Label provides the styled native labeling primitive for form controls.',
    usage: 'Connect htmlFor to the control id; placeholder text is not a label.',
    usageExports: ['Label'],
  },
  'layered-scene': {
    relatedSlugs: ['art-plate', 'frame', 'card'],
    summary:
      'Layered Scene stacks a plate, a stage of product UI and an inert foreground cut-out so the interface sits inside the picture.',
    usage:
      'Use Layered Scene for a landing or portfolio hero where live product UI floats on an ArtPlate and a cut-out of the scene passes in front of it.',
    usageExports: [
      'LayeredScene',
      'LayeredScenePlate',
      'LayeredSceneContent',
      'LayeredSceneStage',
      'LayeredSceneForeground',
    ],
  },
  'load-more-trigger': {
    relatedSlugs: ['scrollable-list', 'spinner', 'progress'],
    summary: 'Load More Trigger is an observable sentinel row for incremental collection loading.',
    usage:
      'Attach fetching to the forwarded ref and announce loading without turning the sentinel into a button.',
    usageExports: ['LoadMoreTrigger'],
  },
  marquee: {
    relatedSlugs: ['text-ticker', 'scroll-area'],
    summary:
      'Marquee loops arbitrary content horizontally or vertically with pause and direction controls.',
    usage:
      'Use it only for non-essential repeated content and preserve the reduced-motion behavior. It pauses on hover and focus and renders a pause toggle (WCAG 2.2.2); if you pass `paused`, the toggle is not rendered and you provide the control.',
    usageExports: ['Marquee'],
  },
  'media-tile': {
    relatedSlugs: ['toggle', 'card', 'panel-setting-button'],
    summary:
      "Media Tile is a pressable picture with a caption: a preset's thumbnail, a poster in a contact sheet or a colour swatch, with a pressed state for the chosen one.",
    usage:
      'Use it where people pick by looking, such as presets, variations or palettes; use Toggle Group for choices that read as words and Card for a tile that opens a page.',
    usageExports: ['MediaTile'],
  },
  menubar: {
    relatedSlugs: ['dropdown-menu', 'navigation-menu'],
    summary: 'Menubar coordinates persistent desktop-style menus and their keyboard relationships.',
    usage:
      'Use it for application commands, not ordinary site navigation or a row of unrelated buttons.',
    usageExports: ['Menubar', 'MenubarMenu', 'MenubarTrigger', 'MenubarContent', 'MenubarItem'],
  },
  message: {
    relatedSlugs: ['chat-message', 'avatar'],
    summary:
      "Message shows one message in a thread between people: a bubble on its sender's side, joined to the messages around it, with its time and delivery status. For an AI assistant, use ChatMessage.",
    usage:
      'Wrap the thread in MessageList (a named log region). Pass direction (incoming or outgoing), position in the run of one sender (single, first, middle, last), time and, for your own messages, status. Use MessageEvent for calls and dates, Avatar ring for stories, and ChatMessage instead for an AI assistant.',
    usageExports: ['Message', 'MessageList', 'MessageEvent'],
  },
  meter: {
    relatedSlugs: ['progress', 'slider', 'stat'],
    summary:
      'Meter shows a measured amount within a known range, such as storage used or a quota, as a filled track.',
    usage:
      'Use Meter for a quantity that sits at a level, not one that advances to done; give it a label and let the value text say the amount in the unit people read.',
    usageExports: ['Meter', 'MeterLabel', 'MeterValue', 'MeterTrack', 'MeterIndicator'],
  },
  'navigation-menu': {
    relatedSlugs: ['menubar', 'breadcrumb', 'dropdown-menu'],
    summary: 'Navigation Menu composes site links with optional positioned navigation panels.',
    usage:
      'Keep link semantics intact and avoid putting command-style actions in the navigation hierarchy.',
    usageExports: [
      'NavigationMenu',
      'NavigationMenuList',
      'NavigationMenuItem',
      'NavigationMenuTrigger',
      'NavigationMenuContent',
    ],
  },
  'number-field': {
    relatedSlugs: ['input', 'slider', 'field'],
    summary:
      'Number Field is a numeric input with step buttons, keyboard and wheel stepping, clamping and locale formatting.',
    usage:
      'Use it for a bounded number a person types or nudges, such as a seed, a count or a size; use Slider when the position in a range matters more than the exact value.',
    usageExports: ['NumberField'],
  },
  'page-title': {
    relatedSlugs: ['tab-bar', 'app-view', 'breadcrumb'],
    summary:
      "A phone screen's large title with an optional back link, a meta line and trailing actions; it collapses into a compact sticky bar once the large title scrolls away.",
    usage:
      'Use it as the first child of a phone page, in place of a hand-made h1, so the title, back link and actions sit in one bar.',
    usageExports: ['PageTitle', 'PageTitleBack'],
  },
  pagination: {
    relatedSlugs: ['breadcrumb', 'button'],
    summary:
      'Pagination provides a navigation landmark and consistent previous, next, and page links.',
    usage:
      'Give every page link a real href and mark the current page with isActive, so navigation works without client state. Window long ranges: show the first and last page, one or two pages either side of the current one, and PaginationEllipsis for the gaps. On the first page pass disabled to Previous, on the last to Next: the control stays in place, faded and out of the tab order. Pass children to replace the Previous, Next and More pages text; translated Previous and Next children also name the links, so no English aria-label is left. The chevrons mirror under dir="rtl".',
    usageExports: ['Pagination', 'PaginationContent', 'PaginationItem', 'PaginationLink'],
  },
  'panel-setting-button': {
    relatedSlugs: ['toggle', 'segmented-control', 'button'],
    summary:
      'Panel Setting Button is an icon-and-label pressed control for visual settings choices.',
    usage: 'Use active state for a persistent choice and pass decorative icons with aria-hidden.',
    usageExports: ['PanelSettingButton'],
  },
  popover: {
    relatedSlugs: ['tooltip', 'hover-card', 'dialog'],
    summary: 'Popover anchors non-modal interactive content to a trigger or custom anchor.',
    usage:
      'Use it when focus may remain in the surrounding page; use Dialog when the task must be modal. PopoverContent takes side (top, right, bottom, left, inline-start, inline-end; default bottom), align (default center), sideOffset (default 4), alignOffset, collisionPadding and portalContainer. It positions against its trigger, or against a PopoverAnchor placed inside the same Popover, or against an element passed as anchor.',
    usageExports: ['Popover', 'PopoverTrigger', 'PopoverContent'],
  },
  'portal-container': {
    relatedSlugs: ['popover', 'dialog', 'tooltip'],
    summary: 'Portal Container supplies a shared mount target to package overlays.',
    usage:
      'Use it to keep overlays inside an application or window boundary; it does not manage focus.',
    usageExports: ['PortalContainerProvider', 'usePortalContainer'],
  },
  'preview-card': {
    relatedSlugs: ['hover-card', 'card', 'popover'],
    summary:
      'Preview Card presents a rich linked-resource preview from a hover- or focusable trigger.',
    usage:
      'Treat it as enhancement and keep the destination understandable without opening the preview.',
    usageExports: ['PreviewCard', 'PreviewCardTrigger', 'PreviewCardPopup'],
  },
  progress: {
    relatedSlugs: ['spinner', 'skeleton', 'load-more-trigger'],
    summary: 'Progress composes labelled determinate or indeterminate task progress.',
    usage:
      'Provide a value only when progress is measurable and keep the accessible label current.',
    usageExports: ['Progress', 'ProgressTrack', 'ProgressIndicator'],
  },
  'progressive-blur': {
    relatedSlugs: ['skeleton', 'scroll-area', 'marquee'],
    summary:
      'Progressive Blur ramps stacked backdrop blur across a band so text can sit over imagery.',
    usage:
      'Pair it with a scrim — blur removes detail but does not darken — and clip the parent with clip-path rather than overflow hidden.',
    usageExports: ['ProgressiveBlur'],
  },
  'property-row': {
    relatedSlugs: ['field', 'slider', 'number-field'],
    summary:
      'Property Row lays out one setting in an inspector: its label, the current value, actions such as reset or keyframe, and the control.',
    usage:
      "Use it for each parameter in an editor's inspector or settings panel, around a Slider, Select, Switch or Number Field; use Field for a form field with a description and an error.",
    usageExports: ['PropertyRow'],
  },
  prose: {
    relatedSlugs: ['message', 'card', 'table'],
    summary:
      "Prose sets plain HTML from Markdown or a CMS (headings, paragraphs, lists, quotes, code, tables and images) in the system's reading type.",
    usage:
      'Wrap rendered Markdown that does not go through MDX, such as react-markdown output or stored HTML, instead of styling its elements one by one; use @atom63/mdx for MDX documents. Pass size sm for a panel or window, md for an article and lg for a long read.',
    usageExports: ['Prose'],
  },
  radio: {
    relatedSlugs: ['checkbox', 'segmented-control', 'select'],
    summary: 'Radio provides single-choice items and a coordinated radio group.',
    usage: 'Use a group label and reserve radio choices for options that can be compared at once.',
    usageExports: ['Radio', 'RadioGroup', 'RadioGroupItem'],
  },
  rating: {
    relatedSlugs: ['radio', 'badge'],
    summary: 'Rating shows a score out of five stars, or collects one as a radio group.',
    usage:
      'Give a read-only rating its value in words; use the input form inside a form with a visible label.',
    usageExports: ['Rating'],
  },
  resizable: {
    relatedSlugs: ['separator', 'sidebar'],
    summary: 'Resizable composes keyboard-operable panel groups, panels, and drag handles.',
    usage:
      'Give each panel usable minimums and make the handle visible when resizing is not otherwise obvious.',
    usageExports: ['ResizablePanelGroup', 'ResizablePanel', 'ResizableHandle'],
  },
  'scroll-area': {
    relatedSlugs: ['scrollable-list', 'carousel'],
    summary: 'Scroll Area supplies themed scrollbars while preserving native scrolling behavior.',
    usage:
      'Constrain its viewport explicitly and avoid hiding overflow that users still need to reach.',
    usageExports: ['ScrollArea', 'ScrollBar'],
  },
  'scrollable-list': {
    relatedSlugs: ['scroll-area', 'load-more-trigger', 'carousel'],
    summary:
      'Scrollable List adds edge masks and optional controls to overflowing row or column content.',
    usage:
      'Keep native scrolling available and use controls as an additional path, not the only one.',
    usageExports: ['ScrollableList'],
  },
  'segmented-control': {
    relatedSlugs: ['toggle-group', 'tabs', 'radio'],
    summary:
      'Segmented Control presents one active value on a shared track with a moving indicator.',
    usage:
      'Use it for a small set of peer choices and keep labels short enough to survive narrow widths.',
    usageExports: ['SegmentedControl'],
  },
  select: {
    relatedSlugs: ['autocomplete', 'radio', 'dropdown-menu'],
    summary: 'Select constrains a field to values from a keyboard-navigable popup collection.',
    usage: 'Use Autocomplete when typing should filter values; label Select like any other field.',
    usageExports: ['Select', 'SelectTrigger', 'SelectValue', 'SelectPopup', 'SelectItem'],
  },
  'search-field': {
    relatedSlugs: ['input', 'autocomplete', 'command'],
    summary:
      'Search Field provides a clearable search input with shared keyboard and form behavior.',
    usage:
      'Use it for text filtering and search queries; use Autocomplete when results also select a value.',
    usageExports: ['SearchField'],
  },
  separator: {
    relatedSlugs: ['item', 'button-group', 'resizable'],
    summary: 'Separator draws visual or semantic division in horizontal and vertical layouts.',
    usage:
      'Mark purely decorative rules accordingly and do not use a separator as a substitute for spacing.',
    usageExports: ['Separator'],
  },
  sheet: {
    relatedSlugs: ['dialog', 'drawer', 'alert-dialog'],
    summary:
      'Sheet presents modal content from a chosen viewport side using dialog focus behavior.',
    usage:
      'Use it for a side-oriented modal task; use Drawer when drag interaction is part of the experience. side="inline-start" and side="inline-end" follow the text direction (a navigation sheet opens from the reading start in right-to-left pages too); left and right stay physical screen edges. The built-in close button is named "Close" in English; pass a localized name as closeProps={{ \'aria-label\': … }}.',
    usageExports: ['Sheet', 'SheetTrigger', 'SheetContent'],
  },
  sidebar: {
    relatedSlugs: ['sidebar-nav-tree', 'navigation-menu', 'resizable'],
    summary:
      'Sidebar provides responsive application-shell structure, state, rail, menus, and inset content.',
    usage:
      'Mount it through Sidebar Provider and keep responsive visibility aligned to the md breakpoint. For navigation with folding groups and expandable sections, compose Sidebar Nav Tree (SidebarNavGroup collapsible) inside it. For a dark sidebar on a light app (a mail or chat client), wrap the Sidebar in <UIProvider mode="dark"> and point PortalContainerProvider at an element in that scope so the mobile Sheet inherits the same tokens. A component you pass as `render` (or with the deprecated asChild) must spread the props it receives onto the element it renders and forward its ref.',
    usageExports: [
      'SidebarProvider',
      'Sidebar',
      'SidebarContent',
      'SidebarMenu',
      'SidebarMenuButton',
    ],
  },
  'sidebar-nav-tree': {
    relatedSlugs: ['sidebar', 'breadcrumb', 'collapsible'],
    summary:
      'Sidebar Nav Tree composes labelled navigation groups that can fold, links, sublists, and collapsible sections with icons.',
    usage:
      'Preserve link semantics and expose the current route independently from expanded branch state. Give SidebarNavLinkItem href and icon (or a router link as render) instead of a child element; a link component you pass as the child or as render must spread the props it receives onto the element it renders and forward its ref.',
    usageExports: ['SidebarNavGroup', 'SidebarNavLinkItem', 'SidebarNavCollapsibleItem'],
  },
  skeleton: {
    relatedSlugs: ['spinner', 'progress', 'empty'],
    summary: 'Skeleton reserves content geometry while a known layout is loading.',
    usage:
      'Match the expected content shape, set aria-busy="true" on the region being loaded (the skeleton itself is decorative) and remove it with the skeletons. Do not use skeletons for errors or genuinely empty results.',
    usageExports: ['Skeleton'],
  },
  slider: {
    relatedSlugs: ['progress', 'input'],
    summary: 'Slider captures a scalar or range value with pointer and keyboard interaction.',
    usage:
      'Provide an accessible label and show the current value when the surrounding context does not.',
    usageExports: ['Slider', 'SliderValue'],
  },
  spinner: {
    relatedSlugs: ['progress', 'skeleton', 'load-more-trigger'],
    summary: 'Spinner announces an indeterminate loading state and stops motion when requested.',
    usage: 'Use it for an unknown wait; use Progress when completion can be measured.',
    usageExports: ['Spinner'],
  },
  spot: {
    relatedSlugs: ['empty', 'art-plate', 'item'],
    summary:
      'Spot draws a small geometric illustration from the category palette for onboarding, empty and first-run screens.',
    usage:
      'Use Spot where a screen needs a friendly picture but has no artwork: an onboarding step, an empty state or a feature intro.',
    usageExports: ['Spot'],
  },
  stat: {
    relatedSlugs: ['card', 'amount', 'chart', 'badge'],
    summary:
      'Stat is a key figure on a dashboard: a label, a value in a large tabular figure, and an optional change against an earlier period.',
    usage:
      'Put one Stat in each Card of a KPI row. Give the change a direction for its arrow and a tone for its colour separately, since a rising cost is bad news; write the sign into its text so it does not rely on the arrow or the colour.',
    usageExports: ['Stat'],
  },
  steps: {
    relatedSlugs: ['progress', 'chat-steps', 'tabs'],
    summary:
      'Steps shows where a task stands in a short, fixed sequence: which steps are done, which one is current and which are still to do.',
    usage:
      "Put segments under a list row's title and the labelled variant in a project header. Keep the labels to a word or two so five fit a phone. Use Progress for a continuous amount and Tabs for steps the user moves between.",
    usageExports: ['Steps'],
  },
  switch: {
    relatedSlugs: ['checkbox', 'toggle', 'field'],
    summary: 'Switch changes one setting between immediate on and off states.',
    usage: 'Label the setting rather than the state, and use Checkbox when submission is deferred.',
    usageExports: ['Switch'],
  },
  'tab-bar': {
    relatedSlugs: ['app-view', 'tabs', 'navigation-menu'],
    summary:
      'Tab Bar is the bottom navigation of a phone app: four or five destinations, each an icon over a label, with the current one marked.',
    usage:
      'Pass it to the AppView tabBar slot on a phone screen. Give each destination an href, an icon and a label, and mark the current one; render links through your router with renderLink.',
    usageExports: ['TabBar'],
  },
  table: {
    relatedSlugs: ['pagination', 'scroll-area'],
    summary: 'Table provides semantic table regions with shared typography, spacing, and states.',
    usage:
      'Keep header relationships intact and add horizontal containment for genuinely wide data. For a dense table (admin, payments, issues), pass size="sm": rows are 33px, and a row checkbox or a 24px row menu (size="icon-xs") keeps its hit area without making the row taller. Mark a selected row with TableRow selected; cells stay on one line unless TableCell wrap lets long text break. Give a column of numbers or money align="end" on its TableHead and TableCells: it ends the column at the inline end in tabular figures. Name an overflowing table with a TableCaption or aria-label, which also names its scroll region.',
    usageExports: ['Table', 'TableHeader', 'TableBody', 'TableRow', 'TableHead', 'TableCell'],
  },
  tabs: {
    relatedSlugs: ['segmented-control', 'collapsible', 'navigation-menu'],
    summary: 'Tabs coordinate one active panel, its tab list, keyboard behavior, and indicator.',
    usage:
      'Use tabs for peer panels in one task; use navigation links when the destination has its own URL.',
    usageExports: ['Tabs', 'TabsList', 'TabsTab', 'TabsPanel'],
  },
  'text-ticker': {
    relatedSlugs: ['marquee', 'tooltip'],
    summary: 'Text Ticker truncates text and can reveal overflow with a measured marquee.',
    usage: 'Keep the full text accessible elsewhere and avoid autoplay for essential reading.',
    usageExports: ['TextTicker'],
  },
  textarea: {
    relatedSlugs: ['input', 'field'],
    summary:
      'Textarea provides the shared multiline field with size, invalid, disabled, and unstyled states.',
    usage:
      'Pair it with a label and set a useful minimum height without preventing content growth.',
    usageExports: ['Textarea'],
  },
  toaster: {
    additionalValueExports: ['toast'],
    axisGuidance: {
      variant: {
        default: 'A card on the overlay surface, the icon before the message.',
        inverse:
          'A compact pill in the inverse colours, the icon after the message (a status with a spinner).',
      },
    },
    guidance: [
      'A toast is announced politely and never takes focus, so it cannot carry anything the user must act on: use Alert Dialog for a decision and an inline Alert for an error that blocks the task.',
      'A toast closes itself after a few seconds; give one with an action duration: Infinity (or a longer duration) so a keyboard or screen-reader user can reach the action.',
    ],
    relatedSlugs: ['alert', 'feedback-state', 'copy-button'],
    summary:
      'Toaster is the app-level host for transient messages raised through the exported toast API.',
    usage:
      'Mount one host near the app root and keep messages concise, actionable, and non-essential. Raise a toast with toast(message) for the default tone, or toast.info, toast.success, toast.warning, toast.error and toast.loading for the contract tones; toast.promise moves one toast from loading to success or error. Pass { description } for a second line and { action: { label, onClick } } for one action; set closeButton on the Toaster to give every toast a close button. The English labels are props: containerAriaLabel names the region, toastOptions.closeButtonAriaLabel the close button, and statusLabels the visually hidden status word ("Error:", "Success:") each toned toast starts with, so a screen reader hears the tone the coloured icon shows. Inside a nested theme region, point PortalContainerProvider at an element in that scope so the toast inherits its tokens and direction; otherwise it falls back to body. For a short status in a dark pill, as macOS and iOS draw it, use <Toaster variant="inverse" position="bottom-center" /> with toast.loading(…).',
    usageExports: ['Toaster', 'toast'],
  },
  toggle: {
    relatedSlugs: ['toggle-group', 'button', 'checkbox'],
    summary: 'Toggle is a pressed control for one independently persistent option.',
    usage: 'Expose pressed state with a clear label; use Button for one-shot actions.',
    usageExports: ['Toggle'],
  },
  'toggle-group': {
    axisGuidance: {
      variant: {
        segmented: 'One welded bar for a mode switch (Left / Center / Right).',
        pills:
          'Separate filled capsules, the selected one solid, for a prominent filter row (Playlists / Artists / Albums).',
        ghost:
          'Plain text items, only the selected one softly filled, for quiet filters in a toolbar (All / Read / Unread).',
      },
    },
    relatedSlugs: ['toggle', 'segmented-control', 'button-group'],
    summary: 'Toggle Group coordinates single or multiple pressed controls on a shared track.',
    usage: 'Choose single or multiple selection deliberately and label icon-only items.',
    usageExports: ['ToggleGroup', 'ToggleGroupItem', 'ToggleGroupSeparator'],
  },
  toolbar: {
    relatedSlugs: ['button', 'button-group', 'toggle-group'],
    summary:
      'Toolbar groups the actions and controls that act on one view or selection into a single row with arrow-key focus.',
    usage:
      "Put the view's secondary actions in a Toolbar as muted ghost buttons, group related ones, separate the groups, and keep the main action outside it at full contrast.",
    usageExports: ['Toolbar', 'ToolbarGroup', 'ToolbarButton', 'ToolbarSeparator'],
  },
  tooltip: {
    relatedSlugs: ['popover', 'hover-card', 'kbd'],
    summary: 'Tooltip supplies brief supplementary text for a hover- or focusable trigger.',
    usage:
      'Do not put interactive or essential content in a tooltip; keep the trigger independently labelled.',
    usageExports: ['TooltipProvider', 'Tooltip', 'TooltipTrigger', 'TooltipContent'],
  },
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

  return {
    ...definition,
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
