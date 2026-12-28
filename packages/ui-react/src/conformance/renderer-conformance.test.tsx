import {
  amountContract,
  crossRendererContracts,
  getCrossRendererContract,
} from '@atom63/ui-foundation'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { describe, expect, it, vi } from 'vitest'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/accordion'
import { Alert, AlertDescription, AlertTitle } from '../components/alert'
import { Amount } from '../components/amount'
import { Avatar, AvatarFallback } from '../components/avatar'
import { Badge } from '../components/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/alert-dialog'
import { Button } from '../components/button'
import { Calendar } from '../components/calendar'
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from '../components/carousel'
import { Card } from '../components/card'
import { DestinationLink } from '../components/destination-link'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '../components/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '../components/field'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '../components/empty'
import { Input } from '../components/input'
import { Item, ItemContent, ItemGroup, ItemTitle } from '../components/item'
import { LoadMoreTrigger } from '../components/load-more-trigger'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu'
import { RadioGroupItem, RadioGroup } from '../components/radio'
import { PageTitle, PageTitleBack } from '../components/page-title'
import { Progress } from '../components/progress'
import { SearchField } from '../components/search-field'
import { SegmentedControl } from '../components/segmented-control'
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '../components/select'
import { Skeleton } from '../components/skeleton'
import { Slider } from '../components/slider'
import { Switch } from '../components/switch'
import { TabBar } from '../components/tab-bar'
import { Tabs, TabsList, TabsContent, TabsTrigger } from '../components/tabs'
import { Textarea } from '../components/textarea'
import { Toaster } from '../components/toaster'
import { Toggle } from '../components/toggle'
import { ToggleGroup, ToggleGroupItem } from '../components/toggle-group'
import {
  getReactRendererConformance,
  type ReactRendererConformanceEvidence,
  reactRendererConformance,
} from './renderer-conformance'

// The evidence this file verifies, kept by hand: a contract that adds a required state or outcome
// fails here until a test below covers it (`orders-actions-by-system`: lib/action-order.test.tsx,
// `a-non-modal-dialog-leaves-the-page-in-reach`: dialog.test.tsx) and the entry is updated. The published
// `reactRendererConformance` is derived from the contracts and must equal this list.
const verifiedEvidence = [
  {
    contractId: 'button',
    implementedStates: ['rest', 'pressed', 'disabled', 'loading'],
    verifiedSharedOutcomes: [
      'action-fires-once',
      'loading-blocks-repeat-activation',
      'disabled-prevents-activation',
    ],
    verifiedAccessibilityOutcomes: ['exposes-label', 'announces-loading', 'disabled-while-loading'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'alert',
    implementedStates: ['info', 'success', 'warning', 'error'],
    verifiedSharedOutcomes: [
      'tone-is-not-conveyed-by-color-alone',
      'message-remains-readable',
      'action-does-not-obscure-status',
    ],
    verifiedAccessibilityOutcomes: ['announces-semantic-tone', 'text-does-not-rely-on-color'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'dialog',
    implementedStates: ['closed', 'open', 'focus-visible'],
    verifiedSharedOutcomes: [
      'opening-presents-a-modal-context',
      'background-interaction-is-blocked-while-open',
      'dismissal-returns-to-the-originating-context',
      'orders-actions-by-system',
      'a-non-modal-dialog-leaves-the-page-in-reach',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-modal-title',
      'keeps-assistive-focus-in-the-modal-context',
      'restores-access-to-the-originating-control',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'alert-dialog',
    implementedStates: ['closed', 'open'],
    verifiedSharedOutcomes: [
      'consequential-action-requires-explicit-confirmation',
      'cancel-dismisses-without-performing-the-action',
      'confirmation-performs-the-action-once-and-dismisses',
      'orders-actions-by-system',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-alert-dialog-title',
      'exposes-consequence-description',
      'identifies-cancel-and-confirm-actions',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'field',
    implementedStates: ['rest', 'invalid', 'disabled'],
    verifiedSharedOutcomes: [
      'label-identifies-control',
      'description-explains-input',
      'invalid-state-exposes-error',
    ],
    verifiedAccessibilityOutcomes: [
      'associates-label',
      'associates-description',
      'announces-error',
    ],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'destination-link',
    implementedStates: ['rest', 'focus-visible'],
    verifiedSharedOutcomes: [
      'internal-destination-preserves-application-navigation',
      'external-destination-uses-platform-external-navigation',
      'destination-kind-remains-distinguishable',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-link-label',
      'announces-external-destination-behavior',
      'preserves-native-link-semantics',
    ],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'input',
    implementedStates: ['rest', 'focus-visible', 'disabled', 'invalid'],
    verifiedSharedOutcomes: [
      'value-remains-editable-when-enabled',
      'focus-is-visible',
      'invalid-state-is-announced',
    ],
    verifiedAccessibilityOutcomes: ['exposes-label', 'exposes-value', 'announces-invalid'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'textarea',
    implementedStates: ['rest', 'focus-visible', 'disabled', 'invalid'],
    verifiedSharedOutcomes: [
      'multi-line-value-remains-editable',
      'focus-is-visible',
      'invalid-state-is-announced',
    ],
    verifiedAccessibilityOutcomes: ['exposes-label', 'exposes-value', 'announces-invalid'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'switch',
    implementedStates: ['off', 'on', 'disabled'],
    verifiedSharedOutcomes: [
      'value-is-boolean',
      'activation-toggles-value',
      'disabled-prevents-change',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-label',
      'exposes-boolean-value',
      'preserves-native-control-role',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'select',
    implementedStates: ['closed', 'open', 'disabled', 'selected-item', 'disabled-item'],
    verifiedSharedOutcomes: [
      'current-selection-remains-visible',
      'activation-reveals-available-options',
      'choosing-an-option-updates-the-value-once',
      'disabled-controls-and-options-prevent-selection',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-label',
      'exposes-selected-value',
      'preserves-single-selection-semantics',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'segmented-control',
    implementedStates: ['rest', 'selected', 'disabled'],
    verifiedSharedOutcomes: [
      'one-segment-is-selected-at-a-time',
      'activation-updates-the-selection-once',
      'disabled-segment-prevents-selection',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-each-segment-label',
      'exposes-selected-state',
      'preserves-single-selection-semantics',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'radio',
    implementedStates: ['unchecked', 'checked', 'disabled'],
    verifiedSharedOutcomes: [
      'exactly-one-option-may-be-selected',
      'activation-moves-selection-to-the-chosen-option',
      'disabled-option-prevents-selection',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-group-label',
      'exposes-option-labels-and-selected-state',
      'preserves-single-selection-semantics',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'slider',
    implementedStates: ['rest', 'dragging', 'disabled'],
    verifiedSharedOutcomes: [
      'value-remains-within-the-declared-range',
      'interaction-updates-value-using-the-declared-step',
      'disabled-control-prevents-value-change',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-label',
      'exposes-current-value-and-range',
      'supports-adjustable-actions',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'dropdown-menu',
    implementedStates: ['closed', 'open', 'disabled', 'checked', 'destructive'],
    verifiedSharedOutcomes: [
      'enabled-action-executes-once-and-dismisses-the-menu',
      'disabled-action-does-not-execute',
      'checked-choice-exposes-its-current-state',
      'destructive-action-retains-destructive-intent',
    ],
    verifiedAccessibilityOutcomes: [
      'trigger-exposes-menu-availability',
      'items-expose-label-role-and-disabled-state',
      'checked-items-expose-selected-or-checked-state',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'accordion',
    implementedStates: ['closed', 'open', 'disabled'],
    verifiedSharedOutcomes: [
      'activation-toggles-associated-content-visibility',
      'expanded-state-matches-content-visibility',
      'disabled-trigger-prevents-disclosure-change',
    ],
    verifiedAccessibilityOutcomes: [
      'trigger-exposes-expanded-state',
      'trigger-is-associated-with-disclosed-content',
      'disabled-trigger-exposes-disabled-state',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'calendar',
    implementedStates: ['rest', 'selected', 'disabled'],
    verifiedSharedOutcomes: [
      'selection-updates-to-an-allowed-date',
      'disabled-date-prevents-selection',
      'selected-date-remains-visible',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-control-label',
      'dates-expose-complete-date-names',
      'selected-date-exposes-selected-state',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'search-field',
    implementedStates: ['empty', 'query', 'focus-visible', 'disabled'],
    verifiedSharedOutcomes: [
      'editing-updates-the-query',
      'clear-empties-the-query-and-preserves-input-context',
      'submit-commits-the-current-query-once',
      'disabled-search-prevents-editing-and-clear',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-search-input-role-and-label',
      'clear-action-has-an-accessible-label',
      'disabled-state-is-exposed',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'tabs',
    implementedStates: ['rest', 'selected'],
    verifiedSharedOutcomes: [
      'one-tab-is-selected-at-a-time',
      'selection-reveals-the-associated-content',
      'selected-tab-remains-visually-distinguishable',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-tab-labels',
      'exposes-selected-state',
      'associates-selection-with-visible-content',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'tab-bar',
    implementedStates: ['rest', 'current'],
    verifiedSharedOutcomes: [
      'one-destination-is-current',
      'a-badge-shows-a-count-on-its-destination',
      'a-zero-count-draws-no-badge',
    ],
    verifiedAccessibilityOutcomes: [
      'names-each-destination',
      'exposes-the-current-destination',
      'reads-the-badge-with-its-destination',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'load-more-trigger',
    implementedStates: ['rest', 'loading', 'failed', 'exhausted'],
    verifiedSharedOutcomes: [
      'loading-is-announced',
      'failure-provides-retry',
      'exhaustion-is-announced',
      'existing-items-remain-stable-while-appending',
    ],
    verifiedAccessibilityOutcomes: [
      'announces-loading',
      'exposes-retry-action',
      'announces-exhausted',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'skeleton',
    implementedStates: ['loading', 'reduced-motion'],
    verifiedSharedOutcomes: [
      'placeholder-is-hidden-from-assistive-technology',
      'interaction-is-blocked-while-loading',
      'reduced-motion-result-is-static',
    ],
    verifiedAccessibilityOutcomes: [
      'hidden-from-accessibility-tree',
      'blocks-interaction-while-active',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'toggle',
    implementedStates: ['off', 'on', 'disabled'],
    verifiedSharedOutcomes: [
      'selected-state-is-visible',
      'activation-toggles-selection',
      'disabled-prevents-change',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-label',
      'announces-selected-state',
      'preserves-button-role',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'toggle-group',
    implementedStates: ['rest', 'selected', 'disabled'],
    verifiedSharedOutcomes: [
      'selection-state-is-visible',
      'disabled-options-cannot-change-selection',
    ],
    verifiedAccessibilityOutcomes: ['exposes-selection', 'exposes-disabled-state'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'card',
    implementedStates: ['rest', 'interactive', 'focus-visible'],
    verifiedSharedOutcomes: [
      'content-order-is-preserved',
      'static-card-does-not-imply-action',
      'interactive-card-has-one-primary-action',
    ],
    verifiedAccessibilityOutcomes: ['preserves-content-order', 'does-not-imply-action-when-static'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'badge',
    implementedStates: ['neutral', 'primary', 'success', 'warning', 'error'],
    verifiedSharedOutcomes: [
      'label-remains-readable-without-color',
      'semantic-tone-retains-meaning',
    ],
    verifiedAccessibilityOutcomes: ['text-does-not-rely-on-color'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'avatar',
    implementedStates: ['loading', 'loaded', 'fallback'],
    verifiedSharedOutcomes: [
      'accessible-name-is-preserved',
      'fallback-preserves-identity',
      'loading-does-not-expose-empty-image',
    ],
    verifiedAccessibilityOutcomes: ['exposes-accessible-name'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'empty',
    implementedStates: ['empty', 'error'],
    verifiedSharedOutcomes: [
      'heading-explains-state',
      'supporting-copy-provides-context',
      'recovery-action-remains-available',
    ],
    verifiedAccessibilityOutcomes: [
      'exposes-heading',
      'exposes-recovery-action',
      'preserves-reading-order',
    ],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'progress',
    implementedStates: ['indeterminate', 'progressing', 'complete'],
    verifiedSharedOutcomes: [
      'label-identifies-operation',
      'determinate-value-is-exposed',
      'completion-is-distinguishable',
    ],
    verifiedAccessibilityOutcomes: ['exposes-label', 'announces-progress-value'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'toaster',
    implementedStates: ['visible', 'dismissing', 'reduced-motion'],
    verifiedSharedOutcomes: [
      'message-is-announced',
      'focus-is-not-trapped',
      'dismissal-respects-motion-preference',
      'dismissal-is-reported',
    ],
    verifiedAccessibilityOutcomes: ['announces-message', 'does-not-trap-focus'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'item',
    implementedStates: ['rest'],
    verifiedSharedOutcomes: ['rows-keep-reading-order', 'dividers-are-decorative'],
    verifiedAccessibilityOutcomes: [
      'preserves-row-order',
      'hides-dividers-from-assistive-technology',
    ],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'carousel',
    implementedStates: ['rest'],
    verifiedSharedOutcomes: [
      'one-dot-per-slide',
      'current-slide-is-marked',
      'choosing-a-dot-shows-its-slide',
    ],
    verifiedAccessibilityOutcomes: ['names-the-indicator', 'exposes-the-current-position'],
    verifiesMotionRecipe: true,
  },
  {
    contractId: 'message',
    implementedStates: ['rest'],
    verifiedSharedOutcomes: [
      'direction-sets-side-and-fill',
      'runs-join-at-shared-corners',
      'status-is-named',
    ],
    verifiedAccessibilityOutcomes: ['names-the-sender', 'names-the-delivery-status'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'amount',
    implementedStates: ['rest'],
    verifiedSharedOutcomes: [
      'amount-is-formatted-for-the-locale',
      'fraction-is-drawn-at-half-size',
    ],
    verifiedAccessibilityOutcomes: ['amount-reads-as-one-label'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'steps',
    implementedStates: ['rest'],
    verifiedSharedOutcomes: ['content-remains-readable'],
    verifiedAccessibilityOutcomes: ['exposes-content-as-text'],
    verifiesMotionRecipe: false,
  },
  {
    contractId: 'page-title',
    implementedStates: ['rest', 'collapsed'],
    verifiedSharedOutcomes: [
      'title-is-the-page-heading',
      'back-returns-to-the-parent',
      'actions-stay-reachable-while-scrolled',
    ],
    verifiedAccessibilityOutcomes: ['exposes-one-page-heading', 'names-the-back-control'],
    verifiesMotionRecipe: true,
  },
] as const satisfies readonly ReactRendererConformanceEvidence[]

// embla-carousel measures layout jsdom does not have, so the carousel's API is a stub with three
// snap points; `selected` and `emit` stand in for a scroll.
const embla = vi.hoisted(() => {
  const state = { selected: 0 }
  const listeners = new Map<string, Set<() => void>>()
  const api = {
    canScrollPrev: () => false,
    canScrollNext: () => false,
    scrollPrev: () => {},
    scrollNext: () => {},
    scrollSnapList: () => [0, 0.5, 1],
    selectedScrollSnap: () => state.selected,
    scrollTo: vi.fn(),
    on: (event: string, callback: () => void) => {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(callback))
      return api
    },
    off: (event: string, callback: () => void) => {
      listeners.get(event)?.delete(callback)
      return api
    },
  }
  return {
    api,
    state,
    emit: (event: string) => listeners.get(event)?.forEach(callback => callback()),
  }
})

vi.mock('embla-carousel-react', () => ({ default: () => [() => {}, embla.api] }))

function SegmentedControlConformanceExample({
  onValueChange,
}: {
  onValueChange: (value: string) => void
}) {
  const [value, setValue] = useState('list')

  return (
    <SegmentedControl
      aria-label="Project view"
      items={[
        { label: 'List', value: 'list' },
        { label: 'Grid', value: 'grid' },
        { disabled: true, label: 'Timeline', value: 'timeline' },
      ]}
      onValueChange={next => {
        setValue(next)
        onValueChange(next)
      }}
      value={value}
    />
  )
}

function CalendarConformanceExample({ onSelect }: { onSelect: (date: Date | undefined) => void }) {
  const [selected, setSelected] = useState<Date>()

  return (
    <Calendar
      aria-label="Start date"
      defaultMonth={new Date(2025, 0, 1)}
      disabled={{ before: new Date(2025, 0, 10) }}
      mode="single"
      onSelect={date => {
        setSelected(date)
        onSelect(date)
      }}
      selected={selected}
    />
  )
}

describe('React renderer conformance', () => {
  it('has executable evidence for every canonical contract', () => {
    expect(verifiedEvidence.map(evidence => evidence.contractId).sort()).toEqual(
      crossRendererContracts.map(contract => contract.id).sort()
    )
  })

  it('publishes the verified evidence', () => {
    for (const evidence of verifiedEvidence) {
      expect(getReactRendererConformance(evidence.contractId)).toEqual(evidence)
    }
    expect(reactRendererConformance).toHaveLength(verifiedEvidence.length)
  })

  it.each(verifiedEvidence)('covers the complete $contractId contract evidence', evidence => {
    const contract = getCrossRendererContract(evidence.contractId)

    expect(evidence.implementedStates).toEqual(contract.requiredStates)
    expect(evidence.verifiedSharedOutcomes).toEqual(contract.sharedOutcomes)
    expect(evidence.verifiedAccessibilityOutcomes).toEqual(contract.accessibilityOutcomes)
    expect(evidence.verifiesMotionRecipe).toBe('motion' in contract && Boolean(contract.motion))
  })

  it('verifies button activation, disabled, loading, and accessible label outcomes', () => {
    const onPress = vi.fn()
    const { rerender } = render(<Button onClick={onPress}>Save</Button>)

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onPress).toHaveBeenCalledOnce()

    rerender(
      <Button disabled onClick={onPress}>
        Save
      </Button>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onPress).toHaveBeenCalledOnce()

    rerender(
      <Button loading onClick={onPress}>
        Save
      </Button>
    )
    // Loading blocks activation but keeps the button focusable (aria-disabled).
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onPress).toHaveBeenCalledOnce()
  })

  it('verifies compact toggle selection and disabled activation outcomes', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Toggle aria-label="Pinned">Pinned</Toggle>)
    const toggle = screen.getByRole('button', { name: 'Pinned' })

    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    unmount()
    render(
      <Toggle aria-label="Disabled pinned" defaultPressed disabled>
        Pinned
      </Toggle>
    )
    const disabledToggle = screen.getByRole('button', { name: 'Disabled pinned' })
    await user.click(disabledToggle)
    expect(disabledToggle).toHaveAttribute('aria-pressed', 'true')
  })

  it('verifies toggle group selection and disabled option outcomes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup onValueChange={onValueChange} value={['list']}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem disabled value="timeline">
          Timeline
        </ToggleGroupItem>
      </ToggleGroup>
    )

    expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Timeline' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Grid' }))
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(['grid'])

    await user.click(screen.getByRole('button', { name: 'Timeline' }))
    expect(onValueChange).toHaveBeenCalledOnce()
  })

  it('verifies static and single-action card semantics', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const { rerender } = render(
      <Card>
        <span>Project</span>
        <span>Supporting details</span>
      </Card>
    )

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByText('Project').compareDocumentPosition(screen.getByText('Supporting details'))
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

    rerender(
      <Card aria-label="Open project" onClick={onOpen} render={<button type="button" />}>
        <span>Project</span>
      </Card>
    )
    await user.click(screen.getByRole('button', { name: 'Open project' }))
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it('verifies semantic badges retain readable text labels', () => {
    for (const variant of ['default', 'primary', 'success', 'warning', 'error'] as const) {
      const { unmount } = render(<Badge variant={variant}>{variant}</Badge>)
      expect(screen.getByText(variant).closest('[data-slot="badge"]')).toHaveAttribute(
        'data-variant',
        variant
      )
      unmount()
    }
  })

  it('verifies amount fractions, locale formatting and a single label', () => {
    for (const fraction of amountContract.fractions) {
      const { container, unmount } = render(
        <Amount currency="EUR" fraction={fraction} locale="de-DE" value={1234.56} />
      )
      const root = container.querySelector('[data-slot="amount"]')
      expect(root).toHaveAttribute('data-fraction', fraction)
      expect(container.querySelector('[data-slot="amount-fraction"]')).toHaveTextContent(/^,56$/)
      expect(root?.firstElementChild).toHaveAttribute('aria-hidden', 'true')
      expect(root?.lastElementChild).toHaveTextContent(/^1\.234,56\s€$/)
      unmount()
    }
  })

  it('verifies avatar fallback preserves the accessible identity', () => {
    render(
      <Avatar aria-label="You Zhang">
        <AvatarFallback>YZ</AvatarFallback>
      </Avatar>
    )

    expect(screen.getByLabelText('You Zhang')).toHaveTextContent('YZ')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('verifies empty state reading order, heading, and recovery action', () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No projects</EmptyTitle>
          <EmptyDescription>Create the first project.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Create project</Button>
        </EmptyContent>
      </Empty>
    )

    const heading = screen.getByRole('heading', { name: 'No projects' })
    const description = screen.getByText('Create the first project.')
    expect(heading.compareDocumentPosition(description)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.getByRole('button', { name: 'Create project' })).toBeEnabled()
  })

  it('verifies determinate progress label, value, and completion', () => {
    const { rerender } = render(<Progress aria-label="Upload project" value={50} />)
    expect(screen.getByRole('progressbar', { name: 'Upload project' })).toHaveAttribute(
      'aria-valuenow',
      '50'
    )

    rerender(<Progress aria-label="Upload project" value={100} />)
    expect(screen.getByRole('progressbar', { name: 'Upload project' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    )
  })

  it('verifies toaster announces feedback without moving focus', async () => {
    render(
      <>
        <button type="button">Current action</button>
        <Toaster duration={1000} />
      </>
    )
    const currentAction = screen.getByRole('button', { name: 'Current action' })
    currentAction.focus()

    toast.success('Project saved')

    expect(await screen.findByText('Project saved')).toBeVisible()
    expect(document.querySelector('[aria-live]')).toBeInTheDocument()
    expect(currentAction).toHaveFocus()
  })

  it('verifies every alert tone keeps text and live-region semantics', () => {
    for (const tone of getCrossRendererContract('alert').requiredStates) {
      const { unmount } = render(
        <Alert variant={tone}>
          <AlertTitle>{tone}</AlertTitle>
          <AlertDescription>Status copy</AlertDescription>
        </Alert>
      )

      // Error and warning interrupt; info and success are polite.
      const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status'
      expect(screen.getByRole(role)).toHaveAttribute('data-variant', tone)
      expect(screen.getByText('Status copy')).toBeVisible()
      unmount()
    }
  })

  it('verifies dialog modal context, accessible naming, dismissal, and focus restoration', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open project settings</DialogTrigger>
        <DialogContent>
          <DialogTitle>Project settings</DialogTitle>
          <DialogDescription>Update project defaults.</DialogDescription>
          <DialogClose>Done</DialogClose>
        </DialogContent>
      </Dialog>
    )

    const trigger = screen.getByRole('button', { name: 'Open project settings' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Project settings' })
    expect(dialog).toHaveAccessibleDescription('Update project defaults.')
    await waitFor(() => {
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    })

    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('verifies alert dialog cancel and confirm outcomes are explicit and singular', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete project</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} variant="destructive">
            Delete
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    )

    const trigger = screen.getByRole('button', { name: 'Delete project' })
    await user.click(trigger)
    expect(
      screen.getByRole('alertdialog', { name: 'Delete project?' })
    ).toHaveAccessibleDescription('This action cannot be undone.')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('verifies field label, description, disabled, and error relationships', () => {
    render(
      <Field data-disabled="true">
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input aria-describedby="email-description email-error" aria-invalid disabled id="email" />
        <FieldDescription id="email-description">Use your work address.</FieldDescription>
        <FieldError id="email-error">Enter a valid email address.</FieldError>
      </Field>
    )

    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).toBeDisabled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use your work address. Enter a valid email address.')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
  })

  it('verifies internal and external destination semantics remain distinguishable', () => {
    const { rerender } = render(
      <DestinationLink href="/projects/atom63" kind="internal">
        View project
      </DestinationLink>
    )

    const internalLink = screen.getByRole('link', { name: 'View project' })
    expect(internalLink).toHaveAttribute('href', '/projects/atom63')
    expect(internalLink).not.toHaveAttribute('target')
    internalLink.focus()
    expect(internalLink).toHaveFocus()

    rerender(
      <DestinationLink href="https://example.com/source" kind="external">
        View source
      </DestinationLink>
    )
    const externalLink = screen.getByRole('link', {
      name: /^View source\s*\(opens in new tab\)$/,
    })
    expect(externalLink).toHaveAttribute('target', '_blank')
    expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('verifies input and textarea editing, focus, invalid, and disabled states', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Input aria-label="Name" />)
    const input = screen.getByRole('textbox', { name: 'Name' })

    await user.click(input)
    await user.type(input, 'Atom63')
    expect(input).toHaveFocus()
    expect(input).toHaveValue('Atom63')

    rerender(<Input aria-label="Name" disabled invalid />)
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')

    rerender(<Textarea aria-label="Summary" />)
    const textarea = screen.getByRole('textbox', { name: 'Summary' })
    await user.click(textarea)
    await user.type(textarea, 'Native renderer')
    expect(textarea).toHaveFocus()
    expect(textarea).toHaveValue('Native renderer')

    rerender(<Textarea aria-label="Summary" disabled invalid />)
    expect(screen.getByRole('textbox', { name: 'Summary' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Summary' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('verifies switch boolean value and disabled activation behavior', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Switch aria-label="Archive project" />)
    const control = screen.getByRole('switch', { name: 'Archive project' })

    expect(control).not.toBeChecked()
    await user.click(control)
    expect(control).toBeChecked()

    unmount()
    render(<Switch aria-label="Archive project" defaultChecked disabled />)
    const disabledControl = screen.getByRole('switch', { name: 'Archive project' })
    expect(disabledControl).toHaveAttribute('aria-disabled', 'true')
    expect(disabledControl).toHaveAttribute('tabindex', '-1')
    await user.click(disabledControl)
    expect(disabledControl).toBeChecked()
  })

  it('verifies select value, single selection, disabled option, and disabled trigger behavior', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { unmount } = render(
      <Select
        defaultOpen
        defaultValue="all"
        items={[
          { label: 'All projects', value: 'all' },
          { label: 'Active projects', value: 'active' },
          { label: 'Archived projects', value: 'archived' },
        ]}
        onValueChange={onValueChange}
      >
        <SelectTrigger aria-label="Project status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All projects</SelectItem>
          <SelectItem value="active">Active projects</SelectItem>
          <SelectItem disabled value="archived">
            Archived projects
          </SelectItem>
        </SelectContent>
      </Select>
    )

    const trigger = screen.getByRole('combobox', { name: 'Project status' })
    expect(trigger).toHaveTextContent('All projects')
    expect(screen.getByRole('option', { name: 'Archived projects' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )

    await user.click(screen.getByRole('option', { name: 'Active projects' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange.mock.calls[0]?.[0]).toBe('active')
    expect(trigger).toHaveTextContent('Active projects')

    unmount()
    render(
      <Select defaultValue="all" items={[{ label: 'All projects', value: 'all' }]}>
        <SelectTrigger aria-label="Disabled project status" disabled>
          <SelectValue />
        </SelectTrigger>
      </Select>
    )
    expect(screen.getByRole('combobox', { name: 'Disabled project status' })).toBeDisabled()
  })

  it('verifies segmented control selection and disabled option behavior', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SegmentedControlConformanceExample onValueChange={onValueChange} />)

    expect(screen.getByRole('radiogroup', { name: 'Project view' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'List' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Grid' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange).toHaveBeenCalledWith('grid')
    expect(screen.getByRole('radio', { name: 'Grid' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'Timeline' }))
    expect(onValueChange).toHaveBeenCalledOnce()
  })

  it('verifies radio group selection and disabled option behavior', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <RadioGroup
        aria-label="Project visibility"
        defaultValue="private"
        onValueChange={onValueChange}
      >
        <RadioGroupItem aria-label="Private" value="private" />
        <RadioGroupItem aria-label="Shared" value="shared" />
        <RadioGroupItem aria-label="Public" disabled value="public" />
      </RadioGroup>
    )

    expect(screen.getByRole('radiogroup', { name: 'Project visibility' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Private' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Shared' }))
    expect(onValueChange.mock.calls[0]?.[0]).toBe('shared')
    expect(screen.getByRole('radio', { name: 'Shared' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'Public' }))
    expect(onValueChange).toHaveBeenCalledOnce()
  })

  it('verifies slider range, stepped adjustment, and disabled behavior', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { unmount } = render(
      <Slider
        aria-label="Priority"
        defaultValue={50}
        max={100}
        min={0}
        onValueChange={onValueChange}
        step={10}
      />
    )

    const slider = screen.getByRole('slider', { name: 'Priority' })
    expect(slider).toHaveAttribute('min', '0')
    expect(slider).toHaveAttribute('max', '100')
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(onValueChange).toHaveBeenCalledWith(60)

    unmount()
    const disabledChange = vi.fn()
    render(
      <Slider aria-label="Disabled priority" disabled onValueChange={disabledChange} value={50} />
    )
    const disabledSlider = screen.getByRole('slider', { name: 'Disabled priority' })
    expect(disabledSlider).toBeDisabled()
    await user.click(disabledSlider)
    await user.keyboard('{ArrowRight}')
    expect(disabledChange).not.toHaveBeenCalled()
  })

  it('verifies menu actions, disabled items, checked state, and destructive intent', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onDisabledAction = vi.fn()
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Show details</DropdownMenuCheckboxItem>
          <DropdownMenuItem disabled onClick={onDisabledAction}>
            Disabled action
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onAction}>Duplicate</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )

    expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-haspopup', 'menu')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show details' })).toBeChecked()
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute(
      'data-variant',
      'destructive'
    )

    await user.click(screen.getByRole('menuitem', { name: 'Disabled action' }))
    expect(onDisabledAction).not.toHaveBeenCalled()
    await user.click(screen.getByRole('menuitem', { name: 'Duplicate' }))
    expect(onAction).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('verifies disclosure visibility, association, and disabled behavior', async () => {
    const user = userEvent.setup()
    render(
      <Accordion>
        <AccordionItem value="details">
          <AccordionTrigger>Project details</AccordionTrigger>
          <AccordionContent>Native renderer with shared intent.</AccordionContent>
        </AccordionItem>
        <AccordionItem disabled value="disabled">
          <AccordionTrigger>Disabled details</AccordionTrigger>
          <AccordionContent>Unavailable content.</AccordionContent>
        </AccordionItem>
      </Accordion>
    )

    const trigger = screen.getByRole('button', { name: 'Project details' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls')
    expect(screen.getByText('Native renderer with shared intent.')).toBeVisible()

    const disabledTrigger = screen.getByRole('button', { name: 'Disabled details' })
    expect(disabledTrigger).toHaveAttribute('aria-disabled', 'true')
    await user.click(disabledTrigger)
    expect(disabledTrigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('verifies allowed date selection, disabled dates, and selected state', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { container } = render(<CalendarConformanceExample onSelect={onSelect} />)

    expect(container.querySelector('[data-slot="calendar"]')).toHaveAttribute(
      'aria-label',
      'Start date'
    )
    const disabledDate = screen.getByRole('button', { name: /January 5/ })
    expect(disabledDate).toBeDisabled()
    await user.click(disabledDate)
    expect(onSelect).not.toHaveBeenCalled()

    const allowedDate = screen.getByRole('button', { name: /January 15/ })
    await user.click(allowedDate)
    expect(onSelect).toHaveBeenCalledOnce()
    expect(allowedDate.closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
  })

  it('verifies search query editing, clear, submit, focus, and disabled behavior', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    const { unmount } = render(
      <form onSubmit={onSubmit}>
        <SearchField aria-label="Search projects" />
      </form>
    )

    const search = screen.getByRole('searchbox', { name: 'Search projects' })
    await user.type(search, 'mobile')
    expect(search).toHaveValue('mobile')
    expect(search).toHaveFocus()
    const clear = screen.getByRole('button', { name: 'Clear search' })
    await user.click(clear)
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()
    await user.type(search, 'design{Enter}')
    expect(onSubmit).toHaveBeenCalledOnce()

    unmount()
    render(<SearchField aria-label="Disabled search" disabled value="mobile" />)
    expect(screen.getByRole('searchbox', { name: 'Disabled search' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument()
  })

  it('verifies tabs keep one selection associated with visible content', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Tabs defaultValue="overview" onValueChange={onValueChange}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Overview content</TabsContent>
        <TabsContent value="activity">Activity content</TabsContent>
      </Tabs>
    )

    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Overview content')).toBeVisible()

    await user.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(onValueChange.mock.calls[0]?.[0]).toBe('activity')
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Activity content')).toBeVisible()
  })

  it('verifies the tab bar marks one current destination and reads its badge', () => {
    const { container } = render(
      <TabBar
        items={[
          { badge: 8, current: true, href: '#board', icon: <svg />, label: 'Board' },
          { badge: 0, href: '#inbox', icon: <svg />, label: 'Inbox' },
          { href: '#me', icon: <svg />, label: 'Me' },
        ]}
      />
    )

    const board = screen.getByRole('link', { name: 'Board, 8' })
    expect(board).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Inbox' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: 'Me' })).not.toHaveAttribute('aria-current')
    const badges = container.querySelectorAll('[data-slot="tab-bar-badge"]')
    expect(badges).toHaveLength(1)
    expect(board).toContainElement(badges[0] as HTMLElement)
  })

  it('verifies pagination state tones, announcements, and retry recovery', () => {
    const contract = getCrossRendererContract('load-more-trigger')
    const onRetry = vi.fn()

    for (const state of contract.requiredStates) {
      const { container, unmount } = render(<LoadMoreTrigger onRetry={onRetry} state={state} />)
      const root = container.querySelector('[data-slot="load-more-trigger"]')

      expect(root).toHaveAttribute('data-state', state)
      expect(root).toHaveAttribute('data-tone', contract.stateTones[state])
      if (state !== 'rest') {
        expect(root).toHaveAttribute('role', 'status')
      }
      if (state === 'failed') {
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      }
      unmount()
    }

    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('verifies inset item groups keep row order and decorative dividers', () => {
    const { container } = render(
      <ItemGroup variant="inset">
        {['Currency', 'Appearance', 'Start week on'].map(label => (
          <Item key={label}>
            <ItemContent>
              <ItemTitle>{label}</ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    )

    const group = container.querySelector('[data-slot="item-group"]')
    expect(group).toHaveAttribute('data-variant', 'inset')
    expect(group?.textContent).toBe('CurrencyAppearanceStart week on')
    // The dividers are drawn by the recipe, not by elements in the group.
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
    expect(group?.querySelectorAll('[data-slot="item"]')).toHaveLength(3)
  })

  it('verifies carousel dots mark the current slide and go to a chosen one', () => {
    embla.state.selected = 0
    render(
      <Carousel>
        <CarouselContent>
          {['One', 'Two', 'Three'].map(label => (
            <CarouselItem key={label}>{label}</CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    )

    const group = screen.getByRole('group', { name: 'Slides' })
    expect(group.querySelectorAll('[data-slot="carousel-dot"]')).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Slide 1 of 3' })).toHaveAttribute(
      'aria-current',
      'true'
    )

    fireEvent.click(screen.getByRole('button', { name: 'Slide 3 of 3' }))
    expect(embla.api.scrollTo).toHaveBeenCalledWith(2)
    embla.state.selected = 2
    act(() => embla.emit('select'))
    expect(screen.getByRole('button', { name: 'Slide 3 of 3' })).toHaveAttribute(
      'aria-current',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Slide 1 of 3' })).not.toHaveAttribute('aria-current')
  })

  it('verifies skeleton placeholders stay outside the accessibility tree', () => {
    const { container } = render(<Skeleton />)
    expect(container.querySelector('[data-slot="skeleton"]')).toHaveAttribute('aria-hidden', 'true')
    expect(getCrossRendererContract('skeleton').motion?.reducedMotion).toBe('static')
  })

  it('verifies the page title is the one page heading, with a named back link and reachable actions', () => {
    const observers: ((entries: Partial<IntersectionObserverEntry>[]) => void)[] = []
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
          observers.push(callback)
        }
        observe() {}
        disconnect() {}
      }
    )
    const { container } = render(
      <PageTitle
        back={<PageTitleBack href="/library">Library</PageTitleBack>}
        title="Albums"
        trailing={<Button type="button">Add</Button>}
      />
    )

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Albums' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('href', '/library')

    act(() =>
      observers.forEach(callback =>
        callback([{ boundingClientRect: { top: -40 } as DOMRect, isIntersecting: false }])
      )
    )
    expect(container.querySelector('[data-slot="page-title"]')).toHaveAttribute('data-collapsed')
    expect(screen.getByRole('button', { name: 'Add' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    vi.unstubAllGlobals()
  })
})
