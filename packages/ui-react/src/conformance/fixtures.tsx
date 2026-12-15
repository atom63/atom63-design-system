// The React fixtures of the transition runner (run.tsx): each renders one component in a state
// a spec names, and tells the runner how to find its parts and read its state back.
import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import type userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { type Mock, expect, vi } from 'vitest'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/accordion'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/alert-dialog'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../components/breadcrumb'
import { Button } from '../components/button'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../components/carousel'
import { Checkbox } from '../components/checkbox'
import {
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelTrigger,
} from '../components/connected-panel'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '../components/context-menu'
import { CopyButton } from '../components/copy-button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '../components/drawer'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../components/hover-card'
import { MediaTile } from '../components/media-tile'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '../components/menubar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../components/navigation-menu'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '../components/popover'
import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from '../components/preview-card'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '../components/sheet'
import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from '../components/tooltip'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../components/collapsible'
import { Input } from '../components/input'
import { Dialog, DialogClose, DialogPopup, DialogTitle, DialogTrigger } from '../components/dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu'
import { Radio, RadioGroup } from '../components/radio'
import { SegmentedControl } from '../components/segmented-control'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select'
import { Slider } from '../components/slider'
import { Switch } from '../components/switch'
import { Tabs, TabsList, TabsPanel, TabsTab } from '../components/tabs'
import { Textarea } from '../components/textarea'
import { Toaster } from '../components/toaster'
import { Toggle } from '../components/toggle'
import { ToggleGroup, ToggleGroupItem } from '../components/toggle-group'

export type Emit = 'action' | 'open-change' | 'value-change'

/** A spy that stands in for any callback a component reports through. */
export type Spy = Mock<(...args: unknown[]) => void>
const spy = (): Spy => vi.fn<(...args: unknown[]) => void>()

/** A component rendered in one state, with a way to find its parts and read its state back. */
export interface Rendered {
  /** Reports what the component emits, of every kind `channels` does not take. */
  emitted: Spy
  /** Reports one kind of event apart, where one input causes two (an action closes its menu). */
  channels?: Partial<Record<Emit, Spy>>
  part: (name: string) => HTMLElement
  state: () => string
  /** The control that opened it, where focus returns. */
  origin?: () => HTMLElement
  /** The element focus moves into, for `focus: "first-focusable"`. */
  container?: () => HTMLElement
  /** Where focus is before the input, for `focus: "stays"`. */
  focused?: () => HTMLElement
}
export type Fixture = (
  state: string,
  user: ReturnType<typeof userEvent.setup>
) => Rendered | Promise<Rendered>

const lookUp =
  (parts: Record<string, () => HTMLElement>, component: string) =>
  (name: string): HTMLElement => {
    const find = parts[name]
    if (!find) throw new Error(`the ${component} fixture has no part "${name}"`)
    return find()
  }

const queryPart = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error(`nothing matches ${selector}`)
  return element
}

/** Lets the component finish what an input started: Base UI menus open a frame after the press. */
export const settle = (): Promise<void> =>
  act(() => new Promise<void>(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))))

/** A control with a value of its own (Switch, Toggle): on or off, or disabled while off. */
const twoValued =
  (
    role: 'switch' | 'button',
    draw: (props: { disabled: boolean; on: boolean; emitted: Spy }) => ReactElement
  ) =>
  (state: string): Rendered => {
    const emitted = spy()
    render(draw({ disabled: state === 'disabled', on: state === 'on', emitted }))
    const root = screen.getByRole(role)
    act(() => root.focus())
    return {
      emitted,
      part: () => root,
      state: () => {
        if (state === 'disabled') return 'disabled'
        return root.getAttribute('aria-checked') === 'true' ||
          root.getAttribute('aria-pressed') === 'true'
          ? 'on'
          : 'off'
      },
      focused: () => root,
    }
  }

export const fixtures: Record<string, Fixture> = {
  accordion: state => {
    const emitted = spy()
    render(
      <Accordion defaultValue={state === 'open' ? ['a'] : []} onValueChange={emitted}>
        <AccordionItem disabled={state === 'disabled'} value="a">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Ships in two days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
    const trigger = screen.getByRole('button', { name: 'Shipping' })
    act(() => trigger.focus())
    return {
      emitted,
      part: lookUp({ trigger: () => trigger }, 'accordion'),
      state: () => {
        if (state === 'disabled') return 'disabled'
        return trigger.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'
      },
      focused: () => trigger,
    }
  },
  'alert-dialog': async (state, user) => {
    const emitted = spy()
    const actions = spy()
    render(
      <AlertDialog onOpenChange={emitted}>
        <AlertDialogTrigger>Delete file</AlertDialogTrigger>
        <AlertDialogPopup>
          <AlertDialogTitle>Delete this file?</AlertDialogTitle>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <AlertDialogAction onClick={actions}>Delete</AlertDialogAction>
        </AlertDialogPopup>
      </AlertDialog>
    )
    const trigger = screen.getByRole('button', { name: 'Delete file' })
    if (state === 'open') {
      await user.click(trigger)
      emitted.mockClear()
    }
    return {
      emitted,
      channels: { action: actions },
      part: lookUp(
        {
          trigger: () => trigger,
          cancel: () => screen.getByRole('button', { name: 'Keep' }),
          action: () => screen.getByRole('button', { name: 'Delete' }),
          backdrop: () => queryPart('[data-slot="alert-dialog-backdrop"]'),
        },
        'alert dialog'
      ),
      state: () => (screen.queryByRole('alertdialog') ? 'open' : 'closed'),
      origin: () => trigger,
      container: () => screen.getByRole('alertdialog'),
    }
  },
  breadcrumb: state => {
    const emitted = spy()
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#tools"
              onClick={event => {
                event.preventDefault()
                emitted(event)
              }}
            >
              Tools
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Glyph Fill</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
    const link = screen.getByRole('link', { name: 'Tools' })
    const page = screen.getByText('Glyph Fill')
    if (state === 'rest') act(() => link.focus())
    return {
      emitted,
      part: lookUp({ link: () => link, page: () => page }, 'breadcrumb'),
      // The trail has no state of its own to change: the link stays a link and the page stays
      // the current page whatever is pressed.
      state: () => {
        if (state === 'current')
          return page.getAttribute('aria-current') === 'page' ? 'current' : 'rest'
        return link.hasAttribute('aria-current') ? 'current' : 'rest'
      },
      focused: () => document.activeElement as HTMLElement,
    }
  },
  button: state => {
    const emitted = spy()
    render(
      <Button disabled={state === 'disabled'} loading={state === 'loading'} onClick={emitted}>
        Save
      </Button>
    )
    const root = screen.getByRole('button')
    act(() => root.focus())
    return {
      emitted,
      part: () => root,
      state: () => (root.hasAttribute('data-loading') ? 'loading' : state),
      focused: () => root,
    }
  },
  dialog: async (state, user) => {
    const emitted = spy()
    render(
      <Dialog onOpenChange={emitted}>
        <DialogTrigger>Open settings</DialogTrigger>
        <DialogPopup>
          <DialogTitle>Settings</DialogTitle>
          <DialogClose>Done</DialogClose>
        </DialogPopup>
      </Dialog>
    )
    const trigger = screen.getByRole('button', { name: 'Open settings' })
    if (state === 'open') {
      await user.click(trigger)
      emitted.mockClear()
    }
    const parts: Record<string, () => HTMLElement> = {
      trigger: () => trigger,
      close: () => screen.getByRole('button', { name: 'Done' }),
      backdrop: () => {
        const backdrop = document.querySelector<HTMLElement>('.a63-Dialog-backdrop')
        if (!backdrop) throw new Error('the dialog has no backdrop')
        return backdrop
      },
    }
    return {
      emitted,
      part: name => {
        const find = parts[name]
        if (!find) throw new Error(`the dialog fixture has no part "${name}"`)
        return find()
      },
      state: () => (screen.queryByRole('dialog') ? 'open' : 'closed'),
      origin: () => trigger,
      container: () => screen.getByRole('dialog'),
    }
  },
}

fixtures.switch = twoValued('switch', ({ disabled, on, emitted }) => (
  <Switch aria-label="Wi-Fi" defaultChecked={on} disabled={disabled} onCheckedChange={emitted} />
))
fixtures.toggle = twoValued('button', ({ disabled, on, emitted }) => (
  <Toggle aria-label="Bold" defaultPressed={on} disabled={disabled} onPressedChange={emitted}>
    B
  </Toggle>
))
fixtures.tabs = state => {
  const emitted = spy()
  render(
    <Tabs defaultValue="general" onValueChange={emitted}>
      <TabsList>
        <TabsTab value="general">General</TabsTab>
        <TabsTab disabled={state === 'disabled'} value="privacy">
          Privacy
        </TabsTab>
      </TabsList>
      <TabsPanel value="general">General settings</TabsPanel>
      <TabsPanel value="privacy">Privacy settings</TabsPanel>
    </Tabs>
  )
  const first = screen.getByRole('tab', { name: 'General' })
  const tab = screen.getByRole('tab', { name: 'Privacy' })
  return {
    emitted,
    // The tab the input aims at is the unselected one; the list takes focus on the selected one.
    part: lookUp({ tab: () => tab, list: () => first }, 'tabs'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return tab.getAttribute('aria-selected') === 'true' ? 'selected' : 'rest'
    },
  }
}

/**
 * A single-choice group (Radio, SegmentedControl) of two options. The input aims at the second;
 * the group's arrow key starts on the first, where focus enters the group.
 */
const singleChoice =
  (
    [base, on]: [string, string],
    names: { option: string; group: string },
    draw: (props: { disabled: boolean; value: string; emitted: Spy }) => ReactElement
  ) =>
  (state: string): Rendered => {
    const emitted = spy()
    render(draw({ disabled: state === 'disabled', value: state === on ? 'b' : 'a', emitted }))
    const [first, second] = screen.getAllByRole('radio')
    if (!first || !second) throw new Error('the group renders fewer than two options')
    return {
      emitted,
      part: lookUp({ [names.option]: () => second, [names.group]: () => first }, 'single-choice'),
      state: () => {
        if (state === 'disabled') return 'disabled'
        return second.getAttribute('aria-checked') === 'true' ? on : base
      },
    }
  }

fixtures.radio = singleChoice(
  ['unchecked', 'checked'],
  { option: 'root', group: 'group' },
  ({ disabled, value, emitted }) => (
    <RadioGroup aria-label="Size" defaultValue={value} onValueChange={emitted}>
      <Radio aria-label="Small" value="a" />
      <Radio aria-label="Large" disabled={disabled} value="b" />
    </RadioGroup>
  )
)
fixtures['segmented-control'] = singleChoice(
  ['rest', 'selected'],
  { option: 'item', group: 'root' },
  ({ disabled, value, emitted }) => (
    <SegmentedControl
      aria-label="View"
      defaultValue={value}
      items={[
        { label: 'List', value: 'a' },
        { disabled, label: 'Grid', value: 'b' },
      ]}
      onValueChange={emitted}
    />
  )
)
fixtures.slider = state => {
  const emitted = spy()
  render(
    <Slider
      defaultValue={40}
      disabled={state === 'disabled'}
      getThumbAriaLabel={() => 'Volume'}
      onValueChange={emitted}
      step={10}
    />
  )
  const thumb = screen.getByRole('slider')
  return {
    emitted,
    part: lookUp({ thumb: () => thumb }, 'slider'),
    // A key changes the value, not the state; the emitted value change is what the input does.
    state: () => state,
  }
}
fixtures.select = async (state, user) => {
  const emitted = spy()
  const values = spy()
  render(
    <>
      <Select
        defaultValue="apple"
        disabled={state === 'disabled'}
        onOpenChange={emitted}
        onValueChange={values}
      >
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem disabled={state === 'disabled-item'} value="pear">
            Pear
          </SelectItem>
        </SelectContent>
      </Select>
      <Button>Elsewhere</Button>
    </>
  )
  const trigger = screen.getByRole('combobox')
  const open = state === 'open' || state === 'disabled-item'
  if (open) {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  } else act(() => trigger.focus())
  return {
    emitted,
    channels: { 'value-change': values },
    part: lookUp(
      {
        root: () => trigger,
        item: () => screen.getByRole('option', { name: 'Pear' }),
        outside: () => screen.getByRole('button', { name: 'Elsewhere', hidden: true }),
      },
      'select'
    ),
    state: () => {
      if (state === 'disabled') return 'disabled'
      if (trigger.getAttribute('aria-expanded') !== 'true') return 'closed'
      return state === 'disabled-item' ? state : 'open'
    },
    origin: () => trigger,
    container: () => screen.getByRole('listbox'),
  }
}
fixtures['dropdown-menu'] = async (state, user) => {
  const emitted = spy()
  const actions = spy()
  const values = spy()
  render(
    <>
      <DropdownMenu onOpenChange={emitted}>
        <DropdownMenuTrigger>File</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled={state === 'disabled'} onClick={actions}>
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem defaultChecked={state === 'checked'} onCheckedChange={values}>
            Show hidden files
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button>Elsewhere</Button>
    </>
  )
  const trigger = screen.getByRole('button', { name: 'File' })
  if (state === 'closed') act(() => trigger.focus())
  else {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  }
  const checkbox = () => screen.getByRole('menuitemcheckbox', { name: 'Show hidden files' })
  return {
    emitted,
    channels: { action: actions, 'value-change': values },
    part: lookUp(
      {
        trigger: () => trigger,
        item: () => screen.getByRole('menuitem', { name: 'Duplicate' }),
        'checkbox-item': checkbox,
        outside: () => screen.getByRole('button', { name: 'Elsewhere', hidden: true }),
      },
      'dropdown menu'
    ),
    state: () => {
      if (state === 'checked' || state === 'unchecked')
        return checkbox().getAttribute('aria-checked') === 'true' ? 'checked' : 'unchecked'
      if (trigger.getAttribute('aria-expanded') !== 'true') return 'closed'
      return state === 'disabled' ? state : 'open'
    },
    origin: () => trigger,
    container: () => screen.getByRole('menu'),
  }
}

/** A text field (Input, Textarea): its value changes under the keys, its state does not. */
const textField =
  (draw: (props: { disabled: boolean; invalid: boolean; emitted: Spy }) => ReactElement) =>
  (state: string): Rendered => {
    const emitted = spy()
    render(draw({ disabled: state === 'disabled', invalid: state === 'invalid', emitted }))
    const control = screen.getByRole('textbox')
    return {
      emitted,
      part: lookUp({ control: () => control }, 'text field'),
      state: () => state,
    }
  }
fixtures.input = textField(({ disabled, invalid, emitted }) => (
  <Input
    aria-invalid={invalid || undefined}
    aria-label="Name"
    defaultValue="Ada"
    disabled={disabled}
    onChange={emitted}
  />
))
fixtures.textarea = textField(({ disabled, invalid, emitted }) => (
  <Textarea
    aria-invalid={invalid || undefined}
    aria-label="Notes"
    defaultValue="Ada"
    disabled={disabled}
    onChange={emitted}
  />
))
fixtures['toggle-group'] = state => {
  const emitted = spy()
  render(
    <ToggleGroup
      aria-label="Alignment"
      defaultValue={state === 'selected' ? ['center'] : []}
      onValueChange={emitted}
    >
      <ToggleGroupItem aria-label="Start" value="start">
        S
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Center" disabled={state === 'disabled'} value="center">
        C
      </ToggleGroupItem>
    </ToggleGroup>
  )
  const first = screen.getByRole('button', { name: 'Start' })
  const item = screen.getByRole('button', { name: 'Center' })
  return {
    emitted,
    // The input aims at the second item; the group's arrow key starts on the first.
    part: lookUp({ item: () => item, root: () => first }, 'toggle group'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return item.getAttribute('aria-pressed') === 'true' ? 'selected' : 'rest'
    },
  }
}

fixtures.collapsible = state => {
  const emitted = spy()
  render(
    <Collapsible
      defaultOpen={state === 'open'}
      disabled={state === 'disabled'}
      onOpenChange={emitted}
    >
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent>Ships in two days.</CollapsibleContent>
    </Collapsible>
  )
  const trigger = screen.getByRole('button', { name: 'Details' })
  act(() => trigger.focus())
  return {
    emitted,
    part: lookUp({ trigger: () => trigger }, 'collapsible'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return trigger.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'
    },
    focused: () => trigger,
  }
}

/** Components whose transitions need layout, so they run only in a browser. */
export const needsLayout = new Set(['carousel'])

// The input aims at the second slide: next, its dot, or previous from it back to the first.
fixtures.carousel = async (state, user) => {
  const emitted = spy()
  render(
    <Carousel aria-label="Photos">
      <CarouselContent>
        {['One', 'Two', 'Three'].map(name => (
          <CarouselItem key={name}>{name}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  )
  await settle()
  const dots = () => screen.getAllByRole('button').filter(b => b.dataset.slot === 'carousel-dot')
  const next = () => queryPart('[data-slot="carousel-next"]')
  if (state === 'current') {
    await user.click(next())
    await settle()
  }
  return {
    emitted,
    part: lookUp(
      {
        next,
        previous: () => queryPart('[data-slot="carousel-previous"]'),
        dot: () => {
          const dot = dots()[1]
          if (!dot) throw new Error('the carousel has no second dot')
          return dot
        },
      },
      'carousel'
    ),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return dots()[1]?.getAttribute('aria-current') === 'true' ? 'current' : 'rest'
    },
  }
}
let toastCount = 0
fixtures.toaster = async () => {
  const emitted = spy()
  const actions = spy()
  render(<Toaster closeButton />)
  // Sonner keeps its toasts in a module store, so every case shows a toast of its own.
  toastCount += 1
  const message = `Draft saved ${toastCount}`
  act(() => {
    toast(message, {
      onDismiss: emitted,
      action: { label: 'Undo', onClick: actions },
      cancel: { label: 'Keep', onClick: emitted },
    })
  })
  await settle()
  const item = () => screen.queryByText(message)?.closest<HTMLElement>('[data-sonner-toast]')
  const inItem = (selector: string) => () => {
    const element = item()?.querySelector<HTMLElement>(selector)
    if (!element) throw new Error(`the toast has no ${selector}`)
    return element
  }
  return {
    emitted,
    channels: { action: actions },
    part: lookUp(
      {
        'close-button': inItem('[data-close-button]'),
        cancel: inItem('[data-cancel]'),
        action: inItem('[data-action]'),
      },
      'toaster'
    ),
    state: () =>
      item()?.getAttribute('data-removed') === 'true' || !item() ? 'dismissing' : 'visible',
  }
}

fixtures.checkbox = state => {
  const emitted = spy()
  render(
    <Checkbox
      aria-label="Remember me"
      defaultChecked={state === 'checked'}
      disabled={state === 'disabled'}
      onCheckedChange={emitted}
    />
  )
  const root = screen.getByRole('checkbox')
  act(() => root.focus())
  return {
    emitted,
    part: lookUp({ root: () => root }, 'checkbox'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return root.getAttribute('aria-checked') === 'true' ? 'checked' : 'unchecked'
    },
    focused: () => root,
  }
}

fixtures['media-tile'] = state => {
  const emitted = spy()
  render(
    <MediaTile
      defaultPressed={state === 'pressed'}
      disabled={state === 'disabled'}
      label="Forest"
      media={<span />}
      onPressedChange={emitted}
    />
  )
  const button = screen.getByRole('button', { name: 'Forest' })
  act(() => button.focus())
  return {
    emitted,
    part: lookUp({ button: () => button }, 'media tile'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return button.getAttribute('aria-pressed') === 'true' ? 'pressed' : 'rest'
    },
    focused: () => button,
  }
}

fixtures['copy-button'] = () => {
  const emitted = spy()
  // user-event installs a clipboard stub in jsdom; Chromium asks for a permission. Stub the write.
  vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  render(<CopyButton onClick={emitted} value="npm i @atom63/ui-react" />)
  const root = screen.getByRole('button')
  act(() => root.focus())
  return {
    emitted,
    part: lookUp({ root: () => root }, 'copy button'),
    state: () => (root.hasAttribute('data-copied') ? 'copied' : 'rest'),
    focused: () => root,
  }
}

fixtures['connected-panel'] = state => {
  const emitted = spy()
  render(
    <ConnectedPanel defaultOpen={state === 'open'} onOpenChange={emitted}>
      <ConnectedPanelTrigger disabled={state === 'disabled'} label="Category" summary="All" />
      <ConnectedPanelContent>
        <ConnectedPanelBody>Filters</ConnectedPanelBody>
      </ConnectedPanelContent>
    </ConnectedPanel>
  )
  const trigger = screen.getByRole('button', { name: /Category/ })
  act(() => trigger.focus())
  return {
    emitted,
    part: lookUp({ trigger: () => trigger }, 'connected panel'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return trigger.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'
    },
    focused: () => trigger,
  }
}

/** A modal panel (Sheet, Drawer) or a popover: its trigger opens it, Escape or a close part closes it. */
const panel =
  (
    name: string,
    closeLabel: string,
    draw: (emitted: Spy) => ReactElement,
    closePart = 'close'
  ): Fixture =>
  async (state, user) => {
    const emitted = spy()
    render(draw(emitted))
    const trigger = screen.getByRole('button', { name: 'Open settings' })
    const popup = () => screen.getByRole('dialog')
    if (state === 'open') {
      await user.click(trigger)
      await settle()
      emitted.mockClear()
    }
    return {
      emitted,
      part: lookUp(
        {
          trigger: () => trigger,
          [closePart]: () => screen.getByRole('button', { name: closeLabel }),
        },
        name
      ),
      // A popup on its way out stays in the DOM until its exit animation ends: it is closed.
      state: () => {
        const open = screen.queryByRole('dialog')
        if (!open) return 'closed'
        const leaving =
          open.hasAttribute('data-ending-style') ||
          open.hasAttribute('data-closed') ||
          open.getAttribute('data-state') === 'closed'
        return leaving ? 'closed' : 'open'
      },
      origin: () => trigger,
      container: popup,
    }
  }

fixtures.sheet = panel(
  'sheet',
  'Done',
  emitted => (
    <Sheet onOpenChange={emitted}>
      <SheetTrigger>Open settings</SheetTrigger>
      <SheetContent>
        <SheetTitle>Settings</SheetTitle>
        <SheetClose>Done</SheetClose>
      </SheetContent>
    </Sheet>
  ),
  'close-button'
)
fixtures.drawer = panel('drawer', 'Done', emitted => (
  <Drawer onOpenChange={emitted}>
    <DrawerTrigger>Open settings</DrawerTrigger>
    <DrawerContent>
      <DrawerTitle>Settings</DrawerTitle>
      <DrawerClose>Done</DrawerClose>
    </DrawerContent>
  </Drawer>
))
fixtures.popover = panel('popover', 'Done', emitted => (
  <Popover onOpenChange={emitted}>
    <PopoverTrigger>Open settings</PopoverTrigger>
    <PopoverContent>
      <PopoverTitle>Settings</PopoverTitle>
      <PopoverClose>Done</PopoverClose>
    </PopoverContent>
  </Popover>
))

/** A hint (Tooltip, HoverCard, PreviewCard) shown on its trigger; Escape on the trigger hides it. */
const hint =
  (name: string, draw: (emitted: Spy) => ReactElement): Fixture =>
  async state => {
    const emitted = spy()
    render(draw(emitted))
    const trigger = screen.getByText('@atom63')
    act(() => trigger.focus())
    await settle()
    const popup = () => document.querySelector(`[data-slot^="${name}-"][data-open]`)
    if (state === 'open') await vi.waitFor(() => expect(popup()).not.toBeNull())
    emitted.mockClear()
    return {
      emitted,
      part: lookUp({ trigger: () => trigger }, name),
      state: () => (popup() ? 'open' : 'closed'),
      focused: () => trigger,
    }
  }

fixtures.tooltip = hint('tooltip', emitted => (
  <TooltipProvider delay={0}>
    <Tooltip defaultOpen onOpenChange={emitted}>
      <TooltipTrigger>@atom63</TooltipTrigger>
      <TooltipPopup>Design engineer</TooltipPopup>
    </Tooltip>
  </TooltipProvider>
))
fixtures['hover-card'] = hint('hover-card', emitted => (
  <HoverCard defaultOpen onOpenChange={emitted}>
    <HoverCardTrigger href="#profile">@atom63</HoverCardTrigger>
    <HoverCardContent>Design engineer</HoverCardContent>
  </HoverCard>
))
fixtures['preview-card'] = hint('preview-card', emitted => (
  <PreviewCard defaultOpen onOpenChange={emitted}>
    <PreviewCardTrigger href="#profile">@atom63</PreviewCardTrigger>
    <PreviewCardPopup>Design engineer</PreviewCardPopup>
  </PreviewCard>
))

fixtures['context-menu'] = async state => {
  const emitted = spy()
  const actions = spy()
  render(
    <>
      <ContextMenu onOpenChange={emitted}>
        <ContextMenuTrigger tabIndex={0}>Canvas</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem disabled={state === 'disabled'} onClick={actions}>
            Duplicate
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Button>Elsewhere</Button>
    </>
  )
  const trigger = screen.getByText('Canvas')
  act(() => trigger.focus())
  fireEvent.contextMenu(trigger)
  await settle()
  await vi.waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
  emitted.mockClear()
  return {
    emitted,
    channels: { action: actions },
    part: lookUp(
      {
        item: () => screen.getByRole('menuitem', { name: 'Duplicate' }),
        outside: () => screen.getByRole('button', { name: 'Elsewhere', hidden: true }),
      },
      'context menu'
    ),
    // The trigger carries no aria-expanded, so read the popup. A menu on its way
    // out stays in the DOM until its exit animation ends: it is closed. Reading
    // presence alone passed or failed with how fast the runner was.
    state: () => {
      const menu = screen.queryByRole('menu')
      if (
        !menu ||
        menu.hasAttribute('data-ending-style') ||
        menu.hasAttribute('data-closed') ||
        menu.getAttribute('data-state') === 'closed'
      )
        return 'closed'
      return state === 'disabled' ? state : 'open'
    },
    origin: () => trigger,
  }
}

fixtures.menubar = async (state, user) => {
  const emitted = spy()
  const actions = spy()
  render(
    <Menubar>
      <MenubarMenu onOpenChange={emitted}>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem disabled={state === 'disabled'} onClick={actions}>
            New
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
  const trigger = screen.getByRole('menuitem', { name: 'File' })
  if (state === 'closed') act(() => trigger.focus())
  else {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  }
  return {
    emitted,
    channels: { action: actions },
    part: lookUp(
      { trigger: () => trigger, item: () => screen.getByRole('menuitem', { name: 'New' }) },
      'menubar'
    ),
    state: () => {
      if (trigger.getAttribute('aria-expanded') !== 'true') return 'closed'
      return state === 'disabled' ? state : 'open'
    },
    origin: () => trigger,
    container: () => screen.getByRole('menu'),
  }
}

fixtures['navigation-menu'] = async (state, user) => {
  const emitted = spy()
  render(
    <NavigationMenu onValueChange={emitted}>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
  const trigger = screen.getByRole('button', { name: 'Products' })
  if (state === 'open') {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  }
  act(() => trigger.focus())
  return {
    emitted,
    part: lookUp({ trigger: () => trigger }, 'navigation menu'),
    state: () => (trigger.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'),
    origin: () => trigger,
    focused: () => trigger,
  }
}
