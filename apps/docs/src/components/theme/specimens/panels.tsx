import {
  Amount,
  AnimatedCheck,
  Button,
  ChatConversation,
  ChatMessage,
  ChatMessageList,
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  CollapsibleTrigger,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxValue,
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelDescription,
  ConnectedPanelHeader,
  ConnectedPanelTitle,
  ConnectedPanelTrigger,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  FeedbackState,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Item,
  ItemContent,
  ItemGroup,
  ItemTitle,
  LoadMoreTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  PageTitle,
  PageTitleBack,
  PanelSettingButton,
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
  PropertyRow,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollableList,
  ScrollArea,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetTitle,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarNavCollapsibleItem,
  SidebarNavGroup,
  SidebarNavLinkItem,
  SidebarNavSubLinkItem,
  SidebarNavSubList,
  SidebarProvider,
  Slider,
} from '@atom63/ui-react'
import {
  AppView,
  Container,
  GridChrome,
  GridRule,
  Page,
  PageSkeleton,
  Section,
  SectionHeader,
} from '@atom63/ui-react/layout'
import { AppearancePanel, type PersonalizationController } from '@atom63/ui-react/theme'
import { Bold, Diamond, Ellipsis, Palette, Plus, Settings } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { OverlayStage, Stack, type ThemeSpecimenGroup, Wrap } from './kit'

/* ---------------------------------------------------- Side panels and menus */

function SheetSpecimen() {
  return (
    <OverlayStage height={300}>
      <Sheet modal={false} open>
        <SheetContent initialFocus={false}>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the list of invoices.</SheetDescription>
          </SheetHeader>
          <SheetPanel>Paid, sent and overdue.</SheetPanel>
          <SheetFooter>
            <SheetClose render={<Button variant="ghost">Reset</Button>} />
            <SheetClose render={<Button variant="primary">Apply</Button>} />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </OverlayStage>
  )
}

function DrawerSpecimen() {
  return (
    <OverlayStage height={300}>
      <Drawer modal={false} open>
        <DrawerContent initialFocus={false}>
          <DrawerHeader>
            <DrawerTitle>Share album</DrawerTitle>
            <DrawerDescription>Drag the handle down to close.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>Anyone with the link can view it.</DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="primary">Copy link</Button>} />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </OverlayStage>
  )
}

const CITIES = ['Lisbon', 'London', 'Los Angeles']

function NavigationMenuSpecimen() {
  return (
    <OverlayStage height={200}>
      <NavigationMenu aria-label="Site" value="products">
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-48 grid-cols-1 gap-tight">
                <NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
                <NavigationMenuLink href="#automation">Automation</NavigationMenuLink>
                <NavigationMenuLink href="#reporting">Reporting</NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="company">
            <NavigationMenuTrigger>Company</NavigationMenuTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </OverlayStage>
  )
}

function HoverCardSpecimen() {
  return (
    <OverlayStage height={120}>
      <HoverCard open>
        <HoverCardTrigger href="#ada">@ada</HoverCardTrigger>
        <HoverCardContent align="start" side="bottom">
          <p className="m-0 text-sm font-medium">Ada Byron</p>
          <p className="m-0 text-sm text-muted-foreground">Joined in March 2024</p>
        </HoverCardContent>
      </HoverCard>
    </OverlayStage>
  )
}

function PreviewCardSpecimen() {
  return (
    <OverlayStage height={140}>
      <PreviewCard open>
        <PreviewCardTrigger href="#colors">Colors</PreviewCardTrigger>
        <PreviewCardPopup align="start" side="bottom">
          <strong>Colors</strong>
          <span className="text-muted-foreground">Every role the themes fill in.</span>
        </PreviewCardPopup>
      </PreviewCard>
    </OverlayStage>
  )
}

function ConnectedPanelSpecimen() {
  const [open, setOpen] = useState(true)
  return (
    <div className="min-h-48">
      <ConnectedPanel collapsedWidth={160} expandedWidth={260} onOpenChange={setOpen} open={open}>
        <ConnectedPanelTrigger label="Category" summary="All" />
        <ConnectedPanelContent>
          <ConnectedPanelHeader>
            <ConnectedPanelTitle>Category</ConnectedPanelTitle>
            <ConnectedPanelDescription>Choose what shows below.</ConnectedPanelDescription>
          </ConnectedPanelHeader>
          <ConnectedPanelBody>
            <Wrap>
              <Button size="sm" variant="primary">
                All
              </Button>
              <Button size="sm" variant="outline">
                Web
              </Button>
            </Wrap>
          </ConnectedPanelBody>
        </ConnectedPanelContent>
      </ConnectedPanel>
    </div>
  )
}

/* ------------------------------------------------------------ Page structure */

function AppViewSpecimen() {
  return (
    <div className="h-80 overflow-clip rounded-lg border border-border">
      <AppView
        bottomBar={
          <Wrap>
            <span className="min-w-0 flex-1 text-sm">Quiet hours</span>
            <Button size="sm">Play</Button>
          </Wrap>
        }
        layout="phone"
        topBar={<strong className="text-sm">Library</strong>}
      >
        <ItemGroup>
          {['Morning rotation', 'Quiet hours', 'Late drive'].map(title => (
            <Item key={title} size="xs">
              <ItemContent>
                <ItemTitle>{title}</ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </AppView>
    </div>
  )
}

function SidebarSpecimen() {
  return (
    <SidebarProvider className="min-h-0">
      <Sidebar className="w-full" collapsible="none">
        <SidebarHeader>
          <SidebarInput aria-label="Search the workspace" placeholder="Search" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>Invoices</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>Customers</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>Account</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}

function SidebarTreeSpecimen() {
  const [open, setOpen] = useState(true)
  return (
    <SidebarProvider className="min-h-0">
      <Sidebar className="w-full" collapsible="none">
        <SidebarContent>
          <SidebarNavGroup label="Docs">
            <SidebarNavLinkItem>
              <a href="#introduction">Introduction</a>
            </SidebarNavLinkItem>
            <SidebarNavCollapsibleItem
              label="Components"
              link={<a href="#components">Components</a>}
              onOpenChange={setOpen}
              open={open}
            >
              <SidebarNavSubList>
                <SidebarNavSubLinkItem isActive>
                  <a href="#button">Button</a>
                </SidebarNavSubLinkItem>
                <SidebarNavSubLinkItem>
                  <a href="#card">Card</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

function PageTitleSpecimen() {
  return (
    // A scroller of its own, so the sticky bar stays in the row.
    <div className="isolate overflow-hidden">
      <PageTitle
        back={<PageTitleBack href="#library">Library</PageTitleBack>}
        meta="30 albums"
        title="Albums"
        trailing={
          <>
            <Button aria-label="New album" size="icon-sm" tone="muted" variant="ghost">
              <Plus aria-hidden />
            </Button>
            <Button aria-label="More" size="icon-sm" tone="muted" variant="ghost">
              <Ellipsis aria-hidden />
            </Button>
          </>
        }
      />
    </div>
  )
}

function PageLayoutSpecimen() {
  return (
    // The transform keeps the chrome's fixed rails inside the row, and the height its full-page look.
    <div className="relative h-64 [transform:translateZ(0)] overflow-clip">
      <GridChrome maxWidth="fluid">
        <Page render={<div />}>
          <Container chrome="grid" maxWidth="fluid" padding="x">
            <Section spacing="tight">
              <SectionHeader
                level={3}
                description="Notes on type, colour and space."
                title="Writing"
                variant="secondary"
              />
            </Section>
            <GridRule />
            <Section spacing="tight">
              <SectionHeader
                level={3}
                description="Smaller, inside a section."
                title="Latest"
                variant="muted"
              />
            </Section>
          </Container>
        </Page>
      </GridChrome>
    </div>
  )
}

function ResizableSpecimen() {
  return (
    <div className="h-28 overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={40}>
          <p className="m-0 p-item text-sm">List</p>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize the list" variant="grip" />
        <ResizablePanel defaultSize={60}>
          <p className="m-0 p-item text-sm">Detail</p>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

function ScrollSpecimen() {
  return (
    <Stack>
      <ScrollArea className="h-28 rounded-lg border border-border" scrollFade>
        <div className="grid grid-cols-1 gap-item p-item text-sm">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index}>Row {index + 1}</div>
          ))}
        </div>
      </ScrollArea>
      <ScrollableList>
        <div className="flex gap-item">
          {['All', 'Paid', 'Sent', 'Overdue', 'Draft', 'Refunded'].map(label => (
            <Button key={label} size="sm" variant="outline">
              {label}
            </Button>
          ))}
        </div>
      </ScrollableList>
    </Stack>
  )
}

function CollapsibleSpecimen() {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger render={<Button className="w-full justify-between" variant="ghost" />}>
        Shipping details
        <CollapsibleIndicator />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="m-0 px-3 py-item text-sm text-muted-foreground">
          Leaves the warehouse on Tuesday.
        </p>
      </CollapsibleContent>
    </Collapsible>
  )
}

/* ------------------------------------------------------ Forms and settings */

function FormSpecimen() {
  const form = useForm<{ email: string }>({
    defaultValues: { email: 'ada@' },
    shouldFocusError: false,
    errors: { email: { message: 'Enter a full email address.', type: 'manual' } },
  })
  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type="email" {...field} />
            </FormControl>
            <FormDescription>We send receipts here.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </Form>
  )
}

function ComboboxChipsSpecimen() {
  return (
    <Combobox defaultValue={['Lisbon', 'London']} items={CITIES} multiple>
      <ComboboxChips>
        <ComboboxValue>
          {(cities: string[]) => (
            <>
              {cities.map(city => (
                <ComboboxChip key={city}>{city}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Cities" />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
    </Combobox>
  )
}

function PropertySpecimen() {
  return (
    <Stack>
      <PropertyRow
        actions={
          <Button aria-label="Add keyframe" size="icon-xs" tone="muted" variant="ghost">
            <Diamond aria-hidden />
          </Button>
        }
        icon={<Bold />}
        label="Weight"
        value="44"
      >
        <Slider aria-label="Weight" defaultValue={44} max={64} min={8} />
      </PropertyRow>
      <div className="flex gap-item">
        <PanelSettingButton className="flex-1" icon={<Settings aria-hidden />} label="Theme" />
        <PanelSettingButton
          active
          className="flex-1"
          icon={<Palette aria-hidden />}
          label="Wallpaper"
        />
      </div>
    </Stack>
  )
}

/** A controller that keeps its choices to itself, so the panel never restyles the page. */
export function useLocalPersonalization(): PersonalizationController {
  const initial: PersonalizationController['state'] = {
    brand: 'blue',
    font: 'theme',
    iconTheme: 'realistic',
    mode: 'light',
    os: 'macos',
    radius: 'theme',
    surface: 'gray',
    surfaceTint: 0,
    theme: 'modern',
    typeScale: 'normal',
    wallpaper: null,
  }
  const [state, setState] = useState(initial)
  const update: PersonalizationController['update'] = partial =>
    setState(current => ({ ...current, ...partial }))
  return {
    reset: () => setState(initial),
    setBrand: brand => update({ brand }),
    setFont: font => update({ font }),
    setIconTheme: iconTheme => update({ iconTheme }),
    setMode: mode => update({ mode }),
    setOs: os => update({ os }),
    setRadius: radius => update({ radius }),
    setSurface: surface => update({ surface }),
    setSurfaceTint: surfaceTint => update({ surfaceTint }),
    setTheme: theme => update({ theme }),
    setTypeScale: typeScale => update({ typeScale }),
    setWallpaper: wallpaper => update({ wallpaper }),
    state,
    update,
  }
}

function AppearanceSpecimen() {
  return <AppearancePanel autoBrand={false} controller={useLocalPersonalization()} />
}

/* ------------------------------------------------------- Loading and status */

function StatusSpecimen() {
  return (
    <Stack>
      <Wrap>
        <Amount currency="USD" locale="en-US" size="lg" strong value={2480.5} />
        <AnimatedCheck className="text-(color:--a63-status-success)" variant="static" />
      </Wrap>
      <LoadMoreTrigger state="loading" />
      <LoadMoreTrigger onRetry={() => {}} state="failed" />
    </Stack>
  )
}

function FeedbackSpecimen() {
  return (
    <FeedbackState
      actions={[{ icon: 'refreshCw', label: 'Try again', onClick: () => {} }]}
      size="inline"
      state="error"
      title="Could not load invoices"
    />
  )
}

function ChatScrollSpecimen() {
  return (
    <div className="flex h-40 flex-col">
      <ChatConversation>
        <ChatMessageList aria-label="Earlier conversation">
          <ChatMessage from="user">What changed in October?</ChatMessage>
          <ChatMessage from="assistant">You spent $120 more than in September.</ChatMessage>
          <ChatMessage from="user">On what?</ChatMessage>
        </ChatMessageList>
      </ChatConversation>
    </div>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'panels-menus',
    title: 'Side panels and menus',
    specimens: [
      { covers: ['sheet'], label: 'Sheet', Specimen: SheetSpecimen },
      { covers: ['drawer'], label: 'Drawer', Specimen: DrawerSpecimen },
      { covers: ['navigation-menu'], label: 'Navigation menu', Specimen: NavigationMenuSpecimen },
      { covers: ['hover-card'], label: 'Hover card', Specimen: HoverCardSpecimen },
      { covers: ['preview-card'], label: 'Preview card', Specimen: PreviewCardSpecimen },
      { covers: ['connected-panel'], label: 'Connected panel', Specimen: ConnectedPanelSpecimen },
    ],
  },
  {
    id: 'structure',
    title: 'Page structure',
    specimens: [
      { covers: ['app-view'], label: 'App view', Specimen: AppViewSpecimen },
      { covers: ['sidebar'], label: 'Sidebar', Specimen: SidebarSpecimen },
      { covers: ['sidebar-nav-tree'], label: 'Sidebar tree', Specimen: SidebarTreeSpecimen },
      { covers: ['page-title'], label: 'Page title', Specimen: PageTitleSpecimen },
      {
        covers: ['page-layout', 'section-header', 'grid-chrome'],
        label: 'Page, section header, grid chrome',
        Specimen: PageLayoutSpecimen,
      },
      {
        covers: ['page-skeleton'],
        label: 'Page skeleton',
        Specimen: () => <PageSkeleton count={2} variant="list" />,
      },
      { covers: ['resizable'], label: 'Resizable', Specimen: ResizableSpecimen },
      {
        covers: ['scroll-area', 'scrollable-list'],
        label: 'Scroll area, scrollable list',
        Specimen: ScrollSpecimen,
      },
      { covers: ['collapsible'], label: 'Collapsible', Specimen: CollapsibleSpecimen },
    ],
  },
  {
    id: 'settings',
    title: 'Forms and settings',
    specimens: [
      { covers: ['form'], label: 'Form', Specimen: FormSpecimen },
      { covers: ['combobox'], label: 'Combobox chips', Specimen: ComboboxChipsSpecimen },
      {
        covers: ['property-row', 'panel-setting-button'],
        label: 'Property row, panel setting button',
        Specimen: PropertySpecimen,
      },
      {
        covers: [
          'appearance-panel',
          'swatch-token-control',
          'color-slider',
          'visual-choice-control',
        ],
        label: 'Appearance panel',
        Specimen: AppearanceSpecimen,
      },
    ],
  },
  {
    id: 'loading',
    title: 'Loading and status',
    specimens: [
      {
        covers: ['amount', 'animated-check', 'load-more-trigger'],
        label: 'Amount, check, load more',
        Specimen: StatusSpecimen,
      },
      { covers: ['feedback-state'], label: 'Feedback state', Specimen: FeedbackSpecimen },
      {
        covers: ['chat-conversation'],
        label: 'Chat conversation',
        Specimen: ChatScrollSpecimen,
      },
    ],
  },
]

export default groups
