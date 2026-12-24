import { AuthCard, SettingsSection, SettingsSwitchRow, StatRow } from '@atom63/templates'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertIcon,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  ButtonGroup,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  ChatApproval,
  ChatAttachment,
  ChatAttachments,
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  ChatSource,
  ChatSources,
  ChatStep,
  ChatSteps,
  ChatSuggestions,
  ChatTypingIndicator,
  Checkbox,
  Combobox,
  ComboboxInput,
  Command,
  CommandCollection,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandShortcut,
  CopyButton,
  DestinationLink,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FileDropzone,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Kbd,
  KbdGroup,
  Label,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  Message,
  MessageList,
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  NumberField,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  PortalContainerProvider,
  Progress,
  Prose,
  Radio,
  RadioGroup,
  Rating,
  SearchField,
  SegmentedControl,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Steps,
  Switch,
  TabBar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTab,
  Textarea,
  Toaster,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
  toast,
} from '@atom63/ui-react'
import { Calendar, DatePicker } from '@atom63/ui-react/calendar'
import { Chart } from '@atom63/ui-react/chart'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bookmark,
  Ellipsis,
  House,
  Inbox,
  Info,
  Plus,
  Search,
  Trash2,
  User,
} from 'lucide-react'
import { type CSSProperties, Fragment, type ReactNode, useEffect, useId, useState } from 'react'

/** One labelled row of a theme pane: a component, or a few that belong together. */
export type ThemeSpecimen = {
  /** The catalog slugs the row shows, read by the coverage test. */
  covers: readonly string[]
  label: string
  Specimen: () => ReactNode
}

export type ThemeSpecimenGroup = {
  id: string
  specimens: readonly ThemeSpecimen[]
  title: string
}

function Wrap({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-item">{children}</div>
}

function Stack({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-group">{children}</div>
}

/*
 * A box that holds one open overlay. The transform makes it the containing block of the popup's
 * fixed backdrop and viewport, so the overlay lays out inside the pane, in the pane's theme. The
 * clip margin leaves room for the popup's shadow (a length: Chrome drops a calc() there).
 */
function OverlayStage({ children, height }: { children: ReactNode; height: number }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <div
      className="relative [transform:translateZ(0)] overflow-clip [overflow-clip-margin:1rem]"
      ref={setContainer}
      style={{ '--a63-viewport-height': `${height}px`, blockSize: height } as CSSProperties}
    >
      {container ? (
        <PortalContainerProvider container={container}>{children}</PortalContainerProvider>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ Actions */

// Rows are set, not left to wrap, so a button is in the same place in every theme.
function ButtonSpecimen() {
  return (
    <div className="grid grid-cols-1 gap-item">
      <Wrap>
        <Button variant="primary">Primary</Button>
        <Button>Default</Button>
        <Button variant="link">Link</Button>
      </Wrap>
      <Wrap>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
      </Wrap>
      <Wrap>
        <Button variant="raised">Raised</Button>
        <Button variant="destructive">Delete</Button>
      </Wrap>
    </div>
  )
}

function ButtonStateSpecimen() {
  return (
    <div className="grid grid-cols-1 gap-item">
      <Wrap>
        <Button size="sm" variant="outline">
          Small
        </Button>
        <Button size="lg" variant="outline">
          Large
        </Button>
        <Button aria-label="Add" size="icon" variant="outline">
          <Plus aria-hidden />
        </Button>
      </Wrap>
      <Wrap>
        <Button data-pressed="" variant="outline">
          Pressed
        </Button>
        <Button loading variant="primary">
          Saving
        </Button>
      </Wrap>
      <Wrap>
        <Button disabled variant="outline">
          Disabled
        </Button>
        <Button disabled variant="primary">
          Disabled
        </Button>
      </Wrap>
    </div>
  )
}

function GroupedActionsSpecimen() {
  return (
    <Stack>
      <ButtonGroup>
        <Button variant="outline">Day</Button>
        <Button variant="outline">Week</Button>
        <Button variant="outline">Month</Button>
      </ButtonGroup>
      <Toolbar aria-label="Document">
        <ToolbarButton size="sm">Duplicate</ToolbarButton>
        <ToolbarButton size="sm">Move</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton aria-label="More actions" size="icon-sm">
          <Ellipsis aria-hidden />
        </ToolbarButton>
      </Toolbar>
    </Stack>
  )
}

function ToggleSpecimen() {
  return (
    <Wrap>
      <Toggle defaultPressed>On</Toggle>
      <Toggle>Off</Toggle>
      <ToggleGroup aria-label="Alignment" defaultValue={['left']}>
        <ToggleGroupItem aria-label="Left" value="left">
          <AlignLeft aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Center" value="center">
          <AlignCenter aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Right" value="right">
          <AlignRight aria-hidden />
        </ToggleGroupItem>
      </ToggleGroup>
      <CopyButton aria-label="Copy the install command" value="npm i @atom63/ui-react" />
    </Wrap>
  )
}

/* ------------------------------------------------------------------- Fields */

function FieldSpecimen() {
  const id = useId()
  return (
    <Stack>
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
        <Input defaultValue="Ada Park" id={`${id}-name`} />
        <FieldDescription>Shown on every invoice.</FieldDescription>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
        <Input aria-invalid defaultValue="ada@" id={`${id}-email`} />
        <FieldError>Enter a full email address.</FieldError>
      </Field>
      <Input aria-label="Workspace" defaultValue="Disabled" disabled />
      <Textarea aria-label="Note" placeholder="Add a note" rows={2} />
    </Stack>
  )
}

const CURRENCIES = [
  { label: 'US dollar', value: 'usd' },
  { label: 'Euro', value: 'eur' },
]

function PickerSpecimen() {
  return (
    <Stack>
      <SearchField aria-label="Search projects" placeholder="Search projects" />
      <Select defaultValue="usd" items={CURRENCIES}>
        <SelectTrigger aria-label="Currency">
          <SelectValue />
        </SelectTrigger>
        <SelectPopup>
          {CURRENCIES.map(item => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
      <Combobox defaultValue="Lisbon" items={['Lisbon', 'Tokyo']}>
        <ComboboxInput aria-label="City" showClear />
      </Combobox>
      <DatePicker aria-label="Due date" defaultValue={new Date(2026, 11, 15)} locale="en-US" />
      <NumberField aria-label="Seats" defaultValue={12} min={0} />
    </Stack>
  )
}

function CodeSpecimen() {
  const [code, setCode] = useState('284')
  return (
    <InputOTP aria-label="One-time code" maxLength={6} onChange={setCode} value={code}>
      <InputOTPGroup>
        {Array.from({ length: 6 }, (_, index) => (
          <InputOTPSlot index={index} key={index} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}

function DropzoneSpecimen() {
  return (
    <FileDropzone
      accept="image/png"
      description="PNG, up to 20 MB"
      label="Drop a photo or choose one"
      onFilesChange={() => {}}
    />
  )
}

/* ---------------------------------------------------------------- Selection */

function ChoiceSpecimen() {
  const id = useId()
  return (
    <Stack>
      <Wrap>
        <Checkbox aria-label="Off" />
        <Checkbox aria-label="On" defaultChecked />
        <Checkbox aria-label="Mixed" indeterminate />
        <Checkbox aria-label="On, disabled" defaultChecked disabled />
        <Checkbox aria-invalid aria-label="Invalid" />
      </Wrap>
      <RadioGroup aria-label="View" className="flex flex-wrap gap-group" defaultValue="grid">
        {['grid', 'list'].map(value => (
          <div className="flex items-center gap-item" key={value}>
            <Radio id={`${id}-${value}`} value={value} />
            <Label className="capitalize" htmlFor={`${id}-${value}`}>
              {value}
            </Label>
          </div>
        ))}
      </RadioGroup>
      <Wrap>
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Off" />
        <Switch aria-label="On, disabled" defaultChecked disabled />
      </Wrap>
    </Stack>
  )
}

function RangeSpecimen() {
  const [rating, setRating] = useState(3)
  return (
    <Stack>
      <SegmentedControl
        aria-label="Appearance"
        defaultValue="dark"
        items={[
          { label: 'Light', value: 'light' },
          { label: 'Dark', value: 'dark' },
          { label: 'Auto', value: 'auto' },
        ]}
      />
      <Slider aria-label="Volume" defaultValue={40} />
      <Rating label="Rate this recipe" onValueChange={setRating} value={rating} />
    </Stack>
  )
}

function CalendarSpecimen() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 15))
  return (
    <Calendar
      defaultMonth={new Date(2026, 11, 1)}
      mode="single"
      onSelect={setDate}
      selected={date}
      today={new Date(2026, 11, 24)}
    />
  )
}

/* --------------------------------------------------------------- Navigation */

function TabsSpecimen() {
  return (
    <Stack>
      {(['default', 'underline', 'attached'] as const).map(variant => (
        <Tabs defaultValue="overview" key={variant}>
          <TabsList aria-label={`Project, ${variant}`} variant={variant}>
            <TabsTab value="overview">Overview</TabsTab>
            <TabsTab value="activity">Activity</TabsTab>
            <TabsTab value="files">Files</TabsTab>
          </TabsList>
        </Tabs>
      ))}
    </Stack>
  )
}

const TAB_BAR_ITEMS = [
  { href: '#home', icon: <House aria-hidden />, label: 'Home', current: true },
  { href: '#search', icon: <Search aria-hidden />, label: 'Search' },
  { href: '#profile', icon: <User aria-hidden />, label: 'Profile' },
]

function WayfindingSpecimen() {
  return (
    <Stack>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Projects</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#previous" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-1" isActive>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-2">2</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#next" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Menubar>
        {['File', 'Edit', 'View'].map(name => (
          <MenubarMenu key={name}>
            <MenubarTrigger>{name}</MenubarTrigger>
          </MenubarMenu>
        ))}
      </Menubar>
    </Stack>
  )
}

/* ----------------------------------------------------------------- Overlays */

function MenuSpecimen() {
  return (
    <OverlayStage height={244}>
      <DropdownMenu modal={false} open>
        <DropdownMenuTrigger render={<Button variant="outline">Options</Button>} />
        <DropdownMenuContent align="start" collisionAvoidance={{ side: 'none' }}>
          <DropdownMenuLabel>Project</DropdownMenuLabel>
          <DropdownMenuItem data-highlighted="">
            Copy
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuItem disabled>Move</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem defaultChecked>Show grid</DropdownMenuCheckboxItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </OverlayStage>
  )
}

function DialogSpecimen() {
  return (
    <OverlayStage height={300}>
      <Dialog modal={false} open>
        <DialogPopup initialFocus={false} mobilePlacement="center">
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Give this project a new name.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost">Cancel</Button>} />
            <DialogClose render={<Button variant="primary">Save</Button>} />
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </OverlayStage>
  )
}

function AlertDialogSpecimen() {
  return (
    <OverlayStage height={300}>
      <Dialog modal={false} open>
        <AlertDialogPopup initialFocus={false} variant="error">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this project?</AlertDialogTitle>
            <AlertDialogDescription>All of its files go with it.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </Dialog>
    </OverlayStage>
  )
}

function PopoverSpecimen() {
  return (
    <OverlayStage height={160}>
      <Popover modal={false} open>
        <PopoverTrigger render={<Button variant="outline">Share</Button>} />
        <PopoverContent
          align="start"
          collisionAvoidance={{ side: 'none' }}
          initialFocus={false}
          side="bottom"
        >
          <PopoverHeader>
            <PopoverTitle>Share link</PopoverTitle>
            <PopoverDescription>Anyone with the link can view.</PopoverDescription>
          </PopoverHeader>
          <PopoverClose render={<Button size="sm">Done</Button>} />
        </PopoverContent>
      </Popover>
    </OverlayStage>
  )
}

function TooltipSpecimen() {
  return (
    <OverlayStage height={80}>
      <Tooltip open>
        <TooltipTrigger render={<Button variant="outline">Details</Button>} />
        <TooltipPopup align="start" side="bottom">
          Opens the project
        </TooltipPopup>
      </Tooltip>
    </OverlayStage>
  )
}

function RaiseToasts({ toasterId }: { toasterId: string }) {
  useEffect(() => {
    const options = (id: string) => ({ duration: Infinity, id: `${toasterId}-${id}`, toasterId })
    toast('Moved to Trash', {
      ...options('plain'),
      action: { label: 'Undo', onClick: () => {} },
    })
    toast.success('Invoice sent', options('success'))
    toast.error('Could not save', options('error'))
    return () => {
      for (const id of ['plain', 'success', 'error']) toast.dismiss(`${toasterId}-${id}`)
    }
  }, [toasterId])
  return null
}

function ToastSpecimen() {
  const id = useId()
  return (
    <OverlayStage height={220}>
      <Toaster
        // A toast takes every touch for its swipe; here it must let the page scroll.
        className="[&_[data-sonner-toast]]:touch-pan-y!"
        containerAriaLabel={`Example notifications ${id}`}
        expand
        id={id}
        position="bottom-center"
        // Sonner's width is a fixed 356px, wider than a pane.
        style={{ '--width': 'calc(100% - 2 * var(--a63-spacing-item))' } as CSSProperties}
      />
      <RaiseToasts toasterId={id} />
    </OverlayStage>
  )
}

const COMMAND_GROUPS = [
  {
    id: 'pages',
    label: 'Pages',
    items: [
      { id: 'home', label: 'Home', shortcut: 'G H', value: 'home' },
      { id: 'projects', label: 'Projects', shortcut: 'G P', value: 'projects' },
      { id: 'settings', label: 'Settings', shortcut: 'G S', value: 'settings' },
    ],
  },
]
type CommandGroupData = (typeof COMMAND_GROUPS)[number]
type CommandEntry = CommandGroupData['items'][number]

function CommandSpecimen() {
  return (
    <Command itemToStringValue={item => (item as CommandEntry).value} items={COMMAND_GROUPS}>
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- turns the default autofocus off */}
      <CommandInput autoFocus={false} placeholder="Search…" />
      <CommandPanel>
        <CommandList>
          {(group: CommandGroupData) => (
            <Fragment key={group.id}>
              <CommandGroup items={group.items}>
                <CommandGroupLabel>{group.label}</CommandGroupLabel>
                <CommandCollection>
                  {(item: CommandEntry) => (
                    <CommandItem key={item.id} value={item}>
                      <span className="min-w-0 flex-1">{item.label}</span>
                      <CommandShortcut>{item.shortcut}</CommandShortcut>
                    </CommandItem>
                  )}
                </CommandCollection>
              </CommandGroup>
            </Fragment>
          )}
        </CommandList>
      </CommandPanel>
    </Command>
  )
}

/* ----------------------------------------------------------------- Surfaces */

function CardSpecimen() {
  return (
    <Stack>
      {(['default', 'filled', 'elevated'] as const).map(variant => (
        <Card key={variant} variant={variant}>
          <CardHeader>
            <CardTitle className="capitalize">{variant}</CardTitle>
            <CardDescription>Edited 2 hours ago</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </Stack>
  )
}

function FrameSpecimen() {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>Appearance</FrameTitle>
        <FrameDescription>Tune the look of the site.</FrameDescription>
      </FrameHeader>
      <FramePanel>Panel content sits inside the tray.</FramePanel>
    </Frame>
  )
}

function ItemSpecimen() {
  return (
    <Stack>
      <ItemGroup>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <Bookmark aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Starred project</ItemTitle>
            <ItemDescription>Edited by you</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="secondary">
              Open
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
      <Separator />
      <Accordion collapsible defaultValue="a" type="single">
        <AccordionItem value="a">
          <AccordionTrigger>Is it themed?</AccordionTrigger>
          <AccordionContent>Yes, from the same tokens.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>Yes.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Stack>
  )
}

function TableSpecimen() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          ['1042', 'Paid', '$250.00'],
          ['1043', 'Sent', '$150.00'],
          ['1044', 'Draft', '$350.00'],
        ].map(([invoice, status, total]) => (
          <TableRow key={invoice} selected={invoice === '1043'}>
            <TableCell>{invoice}</TableCell>
            <TableCell>{status}</TableCell>
            <TableCell>{total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ChartSpecimen() {
  return (
    // The docs prose gives every figure a margin; the caption above already spaces this one.
    <Chart
      categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
      categoryLabel="Day"
      className="m-0!"
      label="Screens built per day"
      series={[
        { label: 'Agent runs', values: [42, 58, 51, 67, 74] },
        { label: 'Human edits', values: [21, 25, 30, 28, 32] },
      ]}
      size="sm"
      type="bar"
    />
  )
}

function ProseSpecimen() {
  return (
    <Prose size="sm">
      <h3>Reading text</h3>
      <p>
        A <a href="#prose">link</a> stays in the text colour, and <code>code</code> sits on a chip.
      </p>
    </Prose>
  )
}

/* ------------------------------------------------------------------- Status */

function BadgeSpecimen() {
  return (
    <Stack>
      <Wrap>
        {(['default', 'primary', 'secondary', 'outline', 'muted', 'destructive'] as const).map(
          variant => (
            <Badge className="capitalize" key={variant} variant={variant}>
              {variant}
            </Badge>
          )
        )}
      </Wrap>
      <Wrap>
        {(['info', 'success', 'warning', 'error'] as const).map(variant => (
          <Badge className="capitalize" key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </Wrap>
      <Wrap>
        <Avatar>
          <AvatarFallback>AP</AvatarFallback>
        </Avatar>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        <DestinationLink href="#atom63" kind="internal" variant="inline">
          Text link
        </DestinationLink>
      </Wrap>
    </Stack>
  )
}

function AlertSpecimen() {
  return (
    <Stack>
      {(['default', 'info', 'success', 'warning', 'error'] as const).map(variant => (
        <Alert key={variant} variant={variant}>
          <AlertIcon>
            <Info aria-hidden />
          </AlertIcon>
          <AlertTitle className="capitalize">{variant}</AlertTitle>
          <AlertDescription>Saved a minute ago.</AlertDescription>
        </Alert>
      ))}
    </Stack>
  )
}

function ProgressSpecimen() {
  return (
    <Stack>
      <Progress aria-label="Upload" value={64} />
      <Meter value={72}>
        <div className="flex items-baseline justify-between">
          <MeterLabel>Storage</MeterLabel>
          <MeterValue tone="muted" />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Steps
        steps={[
          { label: 'Brief', state: 'done' },
          { label: 'Design', state: 'current' },
          { label: 'Ship', state: 'todo' },
        ]}
        variant="labelled"
      />
      <div className="flex items-center gap-group">
        <Spinner />
        <Skeleton className="h-4 flex-1" />
      </div>
    </Stack>
  )
}

function EmptySpecimen() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox aria-hidden />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create one to see it here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="primary">
          New project
        </Button>
      </EmptyContent>
    </Empty>
  )
}

/* --------------------------------------------------------------------- Chat */

function ConversationSpecimen() {
  return (
    <Stack>
      <ChatMessageList aria-label="Conversation">
        <ChatMessage from="user">Why did I spend more?</ChatMessage>
        <ChatMessage from="assistant">Mostly restaurants: three dinners in October.</ChatMessage>
      </ChatMessageList>
      <ChatTypingIndicator />
      <ChatAttachments>
        <ChatAttachment filename="q3-report.pdf" mediaType="application/pdf" />
      </ChatAttachments>
      <ChatSuggestions onSelect={() => {}} suggestions={['Plan a budget', 'Find subscriptions']} />
      <ChatComposer label="Message the assistant" placeholder="Ask a follow-up" />
    </Stack>
  )
}

function AgentWorkSpecimen() {
  return (
    <Stack>
      <ChatSteps defaultOpen label="Used 2 tools">
        <ChatStep status="complete">Searched transactions</ChatStep>
        <ChatStep status="running">Drafting a budget</ChatStep>
      </ChatSteps>
      <ChatSources defaultOpen label="Used 1 source">
        <ChatSource href="https://system.atom63.io/docs/colors" title="Colors" />
      </ChatSources>
      <ChatApproval icon={<Trash2 />} status="requested" title="Delete 3 drafts?">
        <p>This can’t be undone.</p>
      </ChatApproval>
    </Stack>
  )
}

function MessageSpecimen() {
  return (
    <MessageList aria-label="Messages with Ada">
      <Message direction="incoming" label="Ada" position="single" time="12:04">
        Still on for Saturday?
      </Message>
      <Message direction="outgoing" label="You" position="single" time="12:06">
        Yes, see you at ten.
      </Message>
    </MessageList>
  )
}

/* ----------------------------------------------------------------- In a view */

function SettingsSpecimen() {
  const [paid, setPaid] = useState(true)
  const [overdue, setOverdue] = useState(false)
  return (
    <SettingsSection compact description="What sends you an email." title="Notifications">
      <SettingsSwitchRow
        checked={paid}
        description="When a customer pays in full."
        label="Invoice paid"
        onCheckedChange={setPaid}
      />
      <SettingsSwitchRow
        checked={overdue}
        description="The morning after the due date."
        label="Invoice overdue"
        onCheckedChange={setOverdue}
      />
    </SettingsSection>
  )
}

function StatSpecimen() {
  return (
    <StatRow
      comparison="vs. August"
      stats={[
        {
          change: { direction: 'up', text: '12%', tone: 'good' },
          label: 'Revenue',
          value: '$48,200',
        },
        { change: { direction: 'up', text: '2', tone: 'bad' }, label: 'Overdue', value: '5' },
      ]}
    />
  )
}

function ResetPasswordSpecimen() {
  const id = useId()
  return (
    <AuthCard description="We’ll email you a link." title="Reset password">
      <div className="grid grid-cols-1 gap-group">
        <Field>
          <FieldLabel htmlFor={id}>Email</FieldLabel>
          <Input id={id} placeholder="you@example.com" type="email" />
        </Field>
        <Button className="w-full" variant="primary">
          Send reset link
        </Button>
      </div>
    </AuthCard>
  )
}

/** What each theme pane of the review page draws, in reading order. */
export const themeSpecimenGroups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'actions',
    title: 'Actions',
    specimens: [
      { covers: ['button'], label: 'Button', Specimen: ButtonSpecimen },
      { covers: ['button'], label: 'Button sizes and states', Specimen: ButtonStateSpecimen },
      {
        covers: ['button-group', 'toolbar'],
        label: 'Button group, toolbar',
        Specimen: GroupedActionsSpecimen,
      },
      {
        covers: ['toggle', 'toggle-group', 'copy-button'],
        label: 'Toggle, toggle group, copy button',
        Specimen: ToggleSpecimen,
      },
    ],
  },
  {
    id: 'fields',
    title: 'Fields',
    specimens: [
      {
        covers: ['field', 'input', 'textarea'],
        label: 'Field, input, textarea',
        Specimen: FieldSpecimen,
      },
      {
        covers: ['search-field', 'select', 'combobox', 'date-picker', 'number-field'],
        label: 'Search, select, combobox, date, number',
        Specimen: PickerSpecimen,
      },
      { covers: ['input-otp'], label: 'One-time code', Specimen: CodeSpecimen },
      { covers: ['file-dropzone'], label: 'File dropzone', Specimen: DropzoneSpecimen },
    ],
  },
  {
    id: 'selection',
    title: 'Selection',
    specimens: [
      {
        covers: ['checkbox', 'radio', 'switch', 'label'],
        label: 'Checkbox, radio, switch',
        Specimen: ChoiceSpecimen,
      },
      {
        covers: ['segmented-control', 'slider', 'rating'],
        label: 'Segmented control, slider, rating',
        Specimen: RangeSpecimen,
      },
      { covers: ['calendar'], label: 'Calendar', Specimen: CalendarSpecimen },
    ],
  },
  {
    id: 'navigation',
    title: 'Navigation',
    specimens: [
      { covers: ['tabs'], label: 'Tabs', Specimen: TabsSpecimen },
      {
        covers: ['breadcrumb', 'pagination', 'menubar'],
        label: 'Breadcrumb, pagination, menubar',
        Specimen: WayfindingSpecimen,
      },
      {
        covers: ['tab-bar'],
        label: 'Tab bar',
        Specimen: () => <TabBar items={TAB_BAR_ITEMS} label="Main" />,
      },
    ],
  },
  {
    id: 'overlays',
    title: 'Menus and overlays',
    specimens: [
      { covers: ['dropdown-menu'], label: 'Menu', Specimen: MenuSpecimen },
      { covers: ['command'], label: 'Command', Specimen: CommandSpecimen },
      { covers: ['dialog'], label: 'Dialog', Specimen: DialogSpecimen },
      { covers: ['alert-dialog'], label: 'Alert dialog', Specimen: AlertDialogSpecimen },
      { covers: ['popover'], label: 'Popover', Specimen: PopoverSpecimen },
      { covers: ['tooltip'], label: 'Tooltip', Specimen: TooltipSpecimen },
      { covers: ['toaster'], label: 'Toast', Specimen: ToastSpecimen },
    ],
  },
  {
    id: 'surfaces',
    title: 'Surfaces and content',
    specimens: [
      { covers: ['card'], label: 'Card', Specimen: CardSpecimen },
      { covers: ['frame'], label: 'Frame', Specimen: FrameSpecimen },
      {
        covers: ['item', 'separator', 'accordion'],
        label: 'Item, separator, accordion',
        Specimen: ItemSpecimen,
      },
      { covers: ['table'], label: 'Table', Specimen: TableSpecimen },
      { covers: ['chart'], label: 'Chart', Specimen: ChartSpecimen },
      { covers: ['prose'], label: 'Prose', Specimen: ProseSpecimen },
    ],
  },
  {
    id: 'status',
    title: 'Status and feedback',
    specimens: [
      {
        covers: ['badge', 'avatar', 'kbd', 'destination-link'],
        label: 'Badge, avatar, kbd, link',
        Specimen: BadgeSpecimen,
      },
      { covers: ['alert'], label: 'Alert', Specimen: AlertSpecimen },
      {
        covers: ['progress', 'meter', 'steps', 'spinner', 'skeleton'],
        label: 'Progress, meter, steps, spinner, skeleton',
        Specimen: ProgressSpecimen,
      },
      { covers: ['empty'], label: 'Empty', Specimen: EmptySpecimen },
    ],
  },
  {
    id: 'chat',
    title: 'Chat',
    specimens: [
      {
        covers: [
          'chat-message',
          'chat-typing-indicator',
          'chat-attachment',
          'chat-suggestions',
          'chat-composer',
        ],
        label: 'Conversation and composer',
        Specimen: ConversationSpecimen,
      },
      {
        covers: ['chat-steps', 'chat-sources', 'chat-approval'],
        label: 'Steps, sources, approval',
        Specimen: AgentWorkSpecimen,
      },
      { covers: ['message'], label: 'Message', Specimen: MessageSpecimen },
    ],
  },
  {
    id: 'in-a-view',
    title: 'In a view',
    specimens: [
      { covers: [], label: 'Settings', Specimen: SettingsSpecimen },
      { covers: ['stat'], label: 'Stats', Specimen: StatSpecimen },
      { covers: [], label: 'Reset password', Specimen: ResetPasswordSpecimen },
    ],
  },
]

/**
 * Catalog components the page leaves out, each with its reason. A component in neither list fails
 * `theme-specimens.test.ts`, so a new one is placed or left out on purpose.
 */
export const themeSpecimenOmissions: Readonly<Record<string, string>> = {
  amount: 'Type only, in the text colour.',
  'animated-check': 'A motion, drawn in the text colour.',
  'app-view': 'A page shell with no material of its own.',
  'art-plate': 'Draws the artwork’s colours, not the theme’s.',
  autocomplete: 'Looks like Combobox.',
  carousel: 'A layout; its buttons are Button.',
  'chat-conversation': 'A scroll container.',
  collapsible: 'Draws nothing; the caller styles it.',
  'connected-panel': 'Shown by Attached tabs.',
  'context-menu': 'Looks like Menu.',
  drawer: 'Same surface as Dialog, on the bottom edge.',
  'feedback-state': 'Looks like Empty.',
  form: 'Wires Field to a form library.',
  'hover-card': 'Looks like Popover.',
  'layered-scene': 'Draws the artwork’s colours, not the theme’s.',
  'load-more-trigger': 'A spinner and a Button.',
  marquee: 'A motion.',
  'media-tile': 'Shows the picture, not the theme.',
  'navigation-menu': 'Its panel looks like Popover.',
  'page-title': 'Text and a Button.',
  'panel-setting-button': 'Only the appearance panel uses it.',
  'portal-container': 'Draws nothing.',
  'preview-card': 'Looks like Popover.',
  'progressive-blur': 'An effect over a picture.',
  'property-row': 'A label beside a Slider.',
  resizable: 'A layout with a drag handle.',
  'scroll-area': 'Its bar shows only while scrolling.',
  'scrollable-list': 'A layout.',
  sheet: 'Same surface as Dialog, on a side edge.',
  sidebar: 'Fills the viewport; see the app shell template.',
  'sidebar-nav-tree': 'Belongs in Sidebar; see the app shell template.',
  spot: 'Draws the artwork’s colours, not the theme’s.',
  'text-ticker': 'A motion.',
}
