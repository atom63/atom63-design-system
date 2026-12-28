import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertIcon,
  AlertTitle,
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Badge,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  Card,
  CardAction,
  CardContent,
  CardCursorLabel,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLabel,
  CardMedia,
  CardMediaOverlay,
  CardMediaOverlayBottom,
  CardMediaOverlayIconButton,
  CardMediaOverlayImage,
  CardMediaOverlayScrim,
  CardMediaOverlayTopEnd,
  CardTags,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  Command,
  CommandDialog,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSearchField,
  CommandSeparator,
  CommandShortcut,
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelFooter,
  ConnectedPanelHeader,
  ConnectedPanelTitle,
  ConnectedPanelTrigger,
  DestinationIndicator,
  Dialog,
  DialogOverlay,
  DialogPortal,
  DialogHeader,
  DialogPanel,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyErrorDetail,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemGroupDescription,
  ItemGroupLabel,
  ItemHeader,
  ItemMeta,
  ItemSeparator,
  ItemTitle,
  Kbd,
  Label,
  Message,
  MessageEvent,
  MessageList,
  NavigationMenu,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  Sheet,
  SheetTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuRow,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  Slider,
  SliderValue,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
  ToggleGroupItem,
  ToggleGroupSeparator,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
} from '@atom63/ui-react'
import { Container, GridChrome, GridGuides } from '@atom63/ui-react/layout'
import {
  AppearanceMenuTrigger,
  RangeTokenControl,
  SegmentedTokenControl,
} from '@atom63/ui-react/theme'
import {
  Bold,
  Bookmark,
  ChevronDown,
  Copy,
  Ellipsis,
  FileText,
  Inbox,
  Info,
  Italic,
  Plus,
  Search,
  TriangleAlert,
} from 'lucide-react'
import { useId, useState } from 'react'
import { OverlayStage, PICTURE, Stack, type ThemeSpecimenGroup, Wrap } from './kit'

/*
 * The parts of a component that its own row leaves out: a group label, an overlay on a card's
 * picture, a separator. Each is exported, so an app can draw it, and `theme-exports.test.tsx`
 * fails for one that no row draws.
 */

/* ------------------------------------------------------------------ Actions */

function ActionPartsSpecimen() {
  return (
    <Stack>
      <Wrap>
        <ButtonGroup>
          <ButtonGroupText>https://</ButtonGroupText>
          <Button variant="outline">Copy</Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="secondary">Save</Button>
          <ButtonGroupSeparator />
          <Button aria-label="More ways to save" size="icon" variant="secondary">
            <ChevronDown aria-hidden />
          </Button>
        </ButtonGroup>
      </Wrap>
      <ToggleGroup aria-label="Text" defaultValue={['bold']} multiple>
        <ToggleGroupItem aria-label="Bold" value="bold">
          <Bold aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Italic" value="italic">
          <Italic aria-hidden />
        </ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="code">Code</ToggleGroupItem>
      </ToggleGroup>
      <Toolbar aria-label="Formatting">
        <ToolbarGroup aria-label="Text style">
          <ToolbarButton aria-label="Bold" size="icon-sm">
            <Bold aria-hidden />
          </ToolbarButton>
          <ToolbarButton aria-label="Italic" size="icon-sm">
            <Italic aria-hidden />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="Clipboard">
          <ToolbarButton aria-label="Copy" size="icon-sm">
            <Copy aria-hidden />
          </ToolbarButton>
          <ToolbarLink href="#theme-review" size="sm">
            Open
          </ToolbarLink>
        </ToolbarGroup>
      </Toolbar>
    </Stack>
  )
}

/* A trigger with no `render` is the bare button the part draws itself. */
function TriggersSpecimen() {
  return (
    <Wrap>
      <Dialog>
        <DialogTrigger>Dialog</DialogTrigger>
      </Dialog>
      <AlertDialog>
        <AlertDialogTrigger>Alert</AlertDialogTrigger>
      </AlertDialog>
      <Sheet>
        <SheetTrigger>Sheet</SheetTrigger>
      </Sheet>
      <Drawer>
        <DrawerTrigger>Drawer</DrawerTrigger>
      </Drawer>
      <CommandDialog>
        <CommandDialogTrigger>Command</CommandDialogTrigger>
      </CommandDialog>
    </Wrap>
  )
}

/* ------------------------------------------------------------------- Fields */

function FieldSetSpecimen() {
  const id = useId()
  return (
    <FieldSet>
      <FieldLegend>Contact</FieldLegend>
      <FieldDescription>Where we send receipts.</FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={id}>Email</FieldLabel>
          <Input id={id} placeholder="you@example.com" type="email" />
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Text message</FieldTitle>
            <FieldDescription>To the number on file.</FieldDescription>
          </FieldContent>
          <Switch aria-label="Text message" defaultChecked />
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

const CHANNELS = [
  { label: 'Email', value: 'email' },
  { label: 'Push', value: 'push' },
]

function CheckboxGroupSpecimen() {
  return (
    <CheckboxGroup
      allValues={CHANNELS.map(channel => channel.value)}
      aria-label="Channels"
      defaultValue={['email']}
    >
      <Label className="flex items-center gap-item">
        <Checkbox parent />
        All channels
      </Label>
      {CHANNELS.map(channel => (
        <Label className="flex items-center gap-item ps-section" key={channel.value}>
          <Checkbox value={channel.value} />
          {channel.label}
        </Label>
      ))}
    </CheckboxGroup>
  )
}

function InputGroupSpecimen() {
  return (
    <Stack>
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search components" placeholder="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>⌘K</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Reply" placeholder="Write a reply" rows={2} />
        <InputGroupAddon align="block-end">
          <InputGroupText>120 left</InputGroupText>
          <InputGroupButton className="ms-auto">Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Stack>
  )
}

function SplitCodeSpecimen() {
  const [code, setCode] = useState('28')
  return (
    <InputOTP aria-label="Backup code" maxLength={4} onChange={setCode} value={code}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  )
}

function ValueSpecimen() {
  return (
    <Stack>
      <Slider aria-label="Brightness" defaultValue={64}>
        <SliderValue />
      </Slider>
      <Progress value={40}>
        <div className="flex items-baseline justify-between">
          <ProgressLabel>Downloading</ProgressLabel>
          <ProgressValue tone="muted" />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Stack>
  )
}

function TokenControlSpecimen() {
  const [tint, setTint] = useState(40)
  const [panel, setPanel] = useState<'glass' | 'solid'>('solid')
  return (
    <Stack>
      <RangeTokenControl label="Surface tint" onChange={setTint} value={tint} />
      <SegmentedTokenControl
        label="Panels"
        onChange={setPanel}
        options={[
          { id: 'solid', name: 'Solid' },
          { id: 'glass', name: 'Glass' },
        ]}
        value={panel}
      />
      <Wrap>
        <AppearanceMenuTrigger onOpenChange={() => {}} open={false} />
      </Wrap>
    </Stack>
  )
}

/* ----------------------------------------------------------------- Surfaces */

function FullCardSpecimen() {
  return (
    <Card>
      <CardHeader>
        <CardLabel tone="muted">Case study</CardLabel>
        <CardAction>
          <Badge variant="outline">2026</Badge>
        </CardAction>
      </CardHeader>
      <CardMedia aspectRatio="16/9">
        <img alt="" className="size-full object-cover" src={PICTURE} />
      </CardMedia>
      <CardContent>
        <CardTitle>Five themes, one set of roles</CardTitle>
        <CardDescription>How a value changes and its name stays.</CardDescription>
        <CardTags>
          <Badge size="sm" variant="secondary">
            Design
          </Badge>
          <Badge size="sm" variant="secondary">
            Systems
          </Badge>
        </CardTags>
      </CardContent>
      <CardFooter>
        <CardLabel>8 min read</CardLabel>
        <CardAction>
          <Button size="sm" variant="ghost">
            Read
          </Button>
        </CardAction>
      </CardFooter>
    </Card>
  )
}

function MediaCardSpecimen() {
  return (
    <Stack>
      <Card variant="overlay">
        <CardMediaOverlay aspectRatio="4/3">
          <CardMediaOverlayImage>
            <img alt="" className="size-full object-cover" src={PICTURE} />
          </CardMediaOverlayImage>
          <CardMediaOverlayScrim />
          <CardMediaOverlayTopEnd>
            <CardMediaOverlayIconButton aria-label="Save">
              <Bookmark aria-hidden />
            </CardMediaOverlayIconButton>
          </CardMediaOverlayTopEnd>
          <CardMediaOverlayBottom>
            <CardTitle className="text-(color:--a63-on-media-foreground)">Hills at dusk</CardTitle>
          </CardMediaOverlayBottom>
        </CardMediaOverlay>
      </Card>
    </Stack>
  )
}

/* The label follows the pointer; here it is held where a pointer would rest. */
function CursorLabelSpecimen() {
  return (
    <Card
      className="h-24 [--a63-card-cursor-x:7rem] [--a63-card-cursor-y:3rem]"
      data-cursor-active=""
      variant="filled"
    >
      <CardCursorLabel>Open ↗</CardCursorLabel>
    </Card>
  )
}

function ItemPartsSpecimen() {
  return (
    <div className="grid grid-cols-1 gap-item">
      <ItemGroupLabel>Inbox</ItemGroupLabel>
      <ItemGroup variant="inset">
        <Item>
          <ItemHeader>
            <Badge size="sm" variant="outline">
              Draft
            </Badge>
          </ItemHeader>
          <ItemContent>
            <ItemTitle>Ada Park</ItemTitle>
            <ItemMeta>9:41</ItemMeta>
            <ItemDescription>The invoice is ready.</ItemDescription>
          </ItemContent>
          <ItemFooter>
            <span className="text-xs text-muted-foreground">2 files</span>
          </ItemFooter>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemContent>
            <ItemTitle>Sam Reyes</ItemTitle>
            <ItemDescription>See you at ten.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroupDescription>Messages stay here for 30 days.</ItemGroupDescription>
    </div>
  )
}

function TableFooterSpecimen() {
  return (
    <Table>
      <TableCaption>October invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>1042</TableCell>
          <TableCell>$250.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>1043</TableCell>
          <TableCell>$150.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>$400.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

function StatusPartsSpecimen() {
  return (
    <Stack>
      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlert aria-hidden />
        </AlertIcon>
        <AlertTitle>Unsaved changes</AlertTitle>
        <AlertDescription>Your edits will be lost.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="ghost">
            Discard
          </Button>
        </AlertAction>
      </Alert>
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Something went wrong</EmptyTitle>
          <EmptyDescription>Try again in a moment.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <EmptyErrorDetail error={'TypeError: total is undefined\n    at load (app.tsx:42)'} />
        </EmptyContent>
      </Empty>
      <MessageList aria-label="Today’s messages">
        <MessageEvent>Today</MessageEvent>
        <Message direction="incoming" label="Ada" position="single" time="12:04">
          On my way.
        </Message>
      </MessageList>
    </Stack>
  )
}

function AvatarSpecimen() {
  return (
    <div className="flex items-center gap-section">
      <Avatar>
        <AvatarImage alt="Ada" src={PICTURE} />
        <AvatarFallback>AP</AvatarFallback>
        <AvatarBadge label="Online" />
      </Avatar>
      <AvatarGroup>
        {['AP', 'SR', 'KL'].map(initials => (
          <Avatar key={initials}>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount label="5 more people">+5</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}

/* ------------------------------------------------------------------- Panels */

function DialogPanelSpecimen() {
  return (
    <OverlayStage height={240}>
      <Dialog modal={false} open>
        <DialogPortal>
          <DialogOverlay />
        </DialogPortal>
        <DialogContent initialFocus={false} mobilePlacement="center">
          <DialogHeader>
            <DialogTitle>Release notes</DialogTitle>
          </DialogHeader>
          <DialogPanel>The scrolling part of a dialog, between its header and footer.</DialogPanel>
        </DialogContent>
      </Dialog>
    </OverlayStage>
  )
}

function AlertDialogMediaSpecimen() {
  return (
    <OverlayStage height={340}>
      <Dialog modal={false} open>
        <AlertDialogContent initialFocus={false} variant="warning">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <TriangleAlert aria-hidden />
            </AlertDialogMedia>
            <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
            <AlertDialogDescription>Your edits will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline">Stay</Button>} />
          </AlertDialogFooter>
        </AlertDialogContent>
      </Dialog>
    </OverlayStage>
  )
}

function ConnectedPanelFooterSpecimen() {
  const [open, setOpen] = useState(true)
  return (
    <div className="min-h-48">
      <ConnectedPanel collapsedWidth={160} expandedWidth={260} onOpenChange={setOpen} open={open}>
        <ConnectedPanelTrigger label="Status" summary="Any" />
        <ConnectedPanelContent>
          <ConnectedPanelHeader>
            <ConnectedPanelTitle>Status</ConnectedPanelTitle>
          </ConnectedPanelHeader>
          <ConnectedPanelBody>Paid, sent and overdue.</ConnectedPanelBody>
          <ConnectedPanelFooter>
            <Button size="sm" variant="ghost">
              Reset
            </Button>
          </ConnectedPanelFooter>
        </ConnectedPanelContent>
      </ConnectedPanel>
    </div>
  )
}

/** Glass shows only over something, so it floats on a picture's worth of colour. */
function GlassPanelSpecimen() {
  return (
    <div className="bg-linear-to-br from-category-blue to-category-orange p-section">
      <Card padding="none" variant="glass">
        <CommandSearchField label="Search apps" placeholder="Search apps" />
        <CardContent>
          <CardDescription>Finder, Notes, Preview, Settings</CardDescription>
        </CardContent>
      </Card>
    </div>
  )
}

function CommandPartsSpecimen() {
  return (
    <Stack>
      <Command items={['Home', 'Projects']}>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus -- turns the default autofocus off */}
        <CommandInput autoFocus={false} placeholder="Go to…" />
        <CommandPanel>
          <CommandList>
            <CommandItem value="Home">Home</CommandItem>
            <CommandSeparator />
            <CommandItem value="Projects">Projects</CommandItem>
          </CommandList>
        </CommandPanel>
        <CommandFooter>
          <span className="flex items-center gap-item">
            <Kbd>↑↓</Kbd> Navigate
          </span>
          <CommandShortcut>⌘K</CommandShortcut>
        </CommandFooter>
      </Command>
      <Command items={[]}>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus -- turns the default autofocus off */}
        <CommandInput autoFocus={false} placeholder="Find a file…" />
        <CommandPanel>
          <CommandEmpty>No files found.</CommandEmpty>
        </CommandPanel>
      </Command>
    </Stack>
  )
}

/* --------------------------------------------------------------- Navigation */

function TrailPartsSpecimen() {
  return (
    <Stack>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Button</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Pagination aria-label="Results">
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href="#page-1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#page-8" isActive>
              8
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <NavigationMenu aria-label="Section">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink href="#guides">
              Guides <DestinationIndicator className="size-4" kind="external" />
            </NavigationMenuLink>
            <NavigationMenuIndicator />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Stack>
  )
}

function SidebarPartsSpecimen() {
  return (
    <SidebarProvider className="min-h-0" keyboardShortcut={false}>
      <Sidebar className="w-full" collapsible="none" role="none">
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuRow>
                <Info aria-hidden />
                <span>Signed in as Ada</span>
              </SidebarMenuRow>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel>Files</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add a file">
              <Plus aria-hidden />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <Inbox aria-hidden />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>4</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FileText aria-hidden />
                    <span>Drafts</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction aria-label="More for Drafts">
                    <Ellipsis aria-hidden />
                  </SidebarMenuAction>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
    </SidebarProvider>
  )
}

function SidebarInsetSpecimen() {
  return (
    <SidebarProvider className="min-h-0" keyboardShortcut={false}>
      <SidebarInset role="group">
        <div className="flex items-center gap-item p-item text-sm">
          <SidebarTrigger />
          The page beside a sidebar
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function GuidesSpecimen() {
  return (
    <div className="relative h-32 [transform:translateZ(0)] overflow-clip">
      <GridChrome maxWidth="fluid">
        <GridGuides columns={3} />
        <Container chrome="grid" maxWidth="fluid" padding="x">
          <p className="m-0 py-group text-sm">Three columns under the content.</p>
        </Container>
      </GridChrome>
    </div>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'parts-fields',
    title: 'Actions and fields',
    specimens: [
      {
        covers: ['button-group', 'toggle-group', 'toolbar'],
        label: 'Joined text, separators, toolbar groups',
        Specimen: ActionPartsSpecimen,
      },
      { covers: [], label: 'Unstyled triggers', Specimen: TriggersSpecimen },
      { covers: ['field'], label: 'Field set', Specimen: FieldSetSpecimen },
      { covers: ['checkbox'], label: 'Checkbox group', Specimen: CheckboxGroupSpecimen },
      { covers: ['input'], label: 'Input group', Specimen: InputGroupSpecimen },
      { covers: ['input-otp'], label: 'Split code', Specimen: SplitCodeSpecimen },
      {
        covers: ['slider', 'progress'],
        label: 'Slider and progress values',
        Specimen: ValueSpecimen,
      },
      { covers: [], label: 'Token controls, menu trigger', Specimen: TokenControlSpecimen },
    ],
  },
  {
    id: 'parts-surfaces',
    title: 'Cards, items and status',
    specimens: [
      { covers: ['card'], label: 'Card with every slot', Specimen: FullCardSpecimen },
      { covers: ['card'], label: 'Card over a picture', Specimen: MediaCardSpecimen },
      { covers: ['card'], label: 'Card cursor label', Specimen: CursorLabelSpecimen },
      { covers: ['item'], label: 'Item with every slot', Specimen: ItemPartsSpecimen },
      { covers: ['table'], label: 'Table caption, footer', Specimen: TableFooterSpecimen },
      {
        covers: ['alert', 'empty', 'message'],
        label: 'Alert action, error detail, message event',
        Specimen: StatusPartsSpecimen,
      },
      { covers: ['avatar'], label: 'Avatar badge, group', Specimen: AvatarSpecimen },
    ],
  },
  {
    id: 'parts-panels',
    title: 'Panels and navigation',
    specimens: [
      { covers: ['dialog'], label: 'Dialog panel', Specimen: DialogPanelSpecimen },
      { covers: ['alert-dialog'], label: 'Alert dialog media', Specimen: AlertDialogMediaSpecimen },
      {
        covers: ['connected-panel'],
        label: 'Connected panel footer',
        Specimen: ConnectedPanelFooterSpecimen,
      },
      { covers: ['card', 'command'], label: 'Glass panel', Specimen: GlassPanelSpecimen },
      { covers: ['command'], label: 'Command footer, empty', Specimen: CommandPartsSpecimen },
      {
        covers: ['breadcrumb', 'pagination', 'navigation-menu'],
        label: 'Ellipses, link indicator',
        Specimen: TrailPartsSpecimen,
      },
      { covers: ['sidebar'], label: 'Sidebar parts', Specimen: SidebarPartsSpecimen },
      { covers: ['sidebar'], label: 'Sidebar inset, trigger', Specimen: SidebarInsetSpecimen },
      { covers: ['grid-chrome'], label: 'Grid guides', Specimen: GuidesSpecimen },
    ],
  },
]

export default groups
