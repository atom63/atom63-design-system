import { Card, Label, Spinner, Switch } from '@atom63/ui-react'
import { SectionHeader } from '@atom63/ui-react/layout'
import { type ReactNode, useId } from 'react'

export const template = {
  id: 'settings-section',
  kind: 'block',
  title: 'Settings section',
  description:
    'A titled group of settings: the heading and why the group matters on the start side, and labelled rows with their controls in a card beside it, or under it in a narrow column or panel: switches, or any control such as a field, a select or a destructive action.',
  category: 'forms',
  tags: [
    'settings',
    'preferences',
    'account',
    'notifications',
    'toggles',
    'panel',
    'form',
    'select',
    'danger zone',
  ],
  readiness: 'ready',
} as const

export interface SettingsSectionProps {
  children: ReactNode
  /**
   * For a settings panel, a popover or a side sheet: a small `h3` heading right
   * above the card, so it does not outrank the panel's own title, and a tighter
   * corner on the card, so it is not rounder than the panel around it.
   */
  compact?: boolean
  /** Why the group matters. Leave it out when the title says enough. */
  description?: string
  title: string
}

/*
 * Laid out by its own width, not the viewport's: stacked in a phone, a panel or
 * a narrow column; from 42rem the heading takes a third of the width and the
 * rows the rest, so a page of sections reads down one edge.
 */
export function SettingsSection({
  children,
  compact = false,
  description,
  title,
}: SettingsSectionProps) {
  const rows = (
    <Card nested={compact} padding="none">
      <div className="divide-border flex flex-col divide-y">{children}</div>
    </Card>
  )
  if (compact) {
    return (
      <section className="gap-item flex min-w-0 flex-col">
        <div className="gap-tight flex flex-col">
          <h3 className="text-foreground text-sm font-medium">{title}</h3>
          {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
        </div>
        {rows}
      </section>
    )
  }
  return (
    <section className="@container min-w-0">
      <div className="gap-group grid grid-cols-1 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @2xl:gap-8">
        <SectionHeader description={description} level={2} title={title} variant="muted" />
        {rows}
      </div>
    </section>
  )
}

/** The ids a row's control takes, so the label and description name it. */
export interface SettingsRowIds {
  /** Put on a field (`Input`, `Textarea`): the row's `<label>` points at it. */
  controlId: string
  /** The description's id, for `aria-describedby`; absent without one. */
  descriptionId?: string
  /** The label's id, for `aria-labelledby` on a control a `<label>` cannot name, such as a `Select` trigger. */
  labelId: string
}

export interface SettingsRowProps {
  /** The control, given the ids that connect it to the label and description. */
  children: (ids: SettingsRowIds) => ReactNode
  description?: ReactNode
  label: string
  /**
   * `false` when the control names itself, such as a button: the label renders
   * as text with `labelId`, not as a `<label>` pointing at `controlId`.
   */
  labelFor?: boolean
}

/*
 * One setting with any control beside its label: a field, a select, a link or
 * a destructive button. A button has no `<label>`: set `labelFor={false}`
 * and name it with `labelId` (`aria-labelledby`), so its own text can stay
 * short. On a phone a wide control drops under the label.
 */
export function SettingsRow({ children, description, label, labelFor = true }: SettingsRowProps) {
  const controlId = useId()
  const labelId = useId()
  const descriptionId = useId()
  return (
    <div className="gap-x-group p-inset flex flex-wrap items-center justify-between gap-y-3">
      <div className="gap-tight flex min-w-0 grow basis-64 flex-col">
        {labelFor ? (
          <Label htmlFor={controlId} id={labelId}>
            {label}
          </Label>
        ) : (
          <span className="text-foreground text-sm font-medium" id={labelId}>
            {label}
          </span>
        )}
        {description ? (
          <span className="text-muted-foreground text-sm" id={descriptionId}>
            {description}
          </span>
        ) : null}
      </div>
      <div className="flex max-w-full min-w-0 items-center">
        {children({ controlId, descriptionId: description ? descriptionId : undefined, labelId })}
      </div>
    </div>
  )
}

export interface SettingsSwitchRowProps {
  checked: boolean
  description?: string
  /** Why the setting cannot change, shown in place of the description. */
  disabledReason?: string
  /** Why the last change did not save, shown in place of the description. */
  error?: string
  label: string
  /** Shown beside the label and left out of the switch's name: a shortcut's keys, a badge. */
  labelAside?: ReactNode
  /**
   * What the setting's colors or marks mean, as small text under its name and description. It stays
   * inside the row: a divider above it would make it read as another setting.
   */
  legend?: ReactNode
  onCheckedChange: (checked: boolean) => void
  /** The change is saving: the switch shows the new value and waits. */
  pending?: boolean
  /** Shown with a spinner in place of the description while `pending`; "Saving…" by default. */
  pendingLabel?: string
}

/*
 * One setting: its label and description name the switch, and the label is a
 * `<label>`, so tapping its text toggles the switch too.
 */
export function SettingsSwitchRow({
  checked,
  description,
  disabledReason,
  error,
  label,
  labelAside,
  legend,
  onCheckedChange,
  pending = false,
  pendingLabel = 'Saving…',
}: SettingsSwitchRowProps) {
  const switchId = useId()
  const labelId = useId()
  const descriptionId = useId()
  const legendId = useId()
  const saving = pending && disabledReason === undefined
  const failed = error !== undefined && !saving && disabledReason === undefined
  const detail = disabledReason ?? (saving ? pendingLabel : (error ?? description))
  const describedBy = [detail && descriptionId, legend && legendId].filter(Boolean).join(' ')
  const row = (
    <div
      className={
        legend
          ? 'gap-group flex items-center justify-between'
          : 'gap-group p-inset flex items-center justify-between'
      }
    >
      <div className="gap-tight flex min-w-0 flex-col">
        <div className="gap-item flex flex-wrap items-center">
          <Label htmlFor={switchId} id={labelId}>
            {label}
          </Label>
          {labelAside}
        </div>
        {detail ? (
          <span
            className={
              failed
                ? 'text-sm text-[var(--a63-text-danger)]'
                : 'text-muted-foreground flex items-center gap-1.5 text-sm'
            }
            data-pending={saving || undefined}
            id={descriptionId}
            role={failed ? 'alert' : undefined}
          >
            {saving && (
              <Spinner aria-hidden aria-label={undefined} className="size-3.5" role={undefined} />
            )}
            {detail}
          </span>
        ) : null}
      </div>
      <Switch
        aria-busy={pending || undefined}
        aria-describedby={describedBy || undefined}
        aria-labelledby={labelId}
        checked={checked}
        disabled={disabledReason !== undefined}
        id={switchId}
        onCheckedChange={next => onCheckedChange(next)}
        readOnly={pending}
      />
    </div>
  )
  if (!legend) return row
  return (
    <div className="gap-tight p-inset flex flex-col">
      {row}
      <div className="text-muted-foreground text-xs" id={legendId}>
        {legend}
      </div>
    </div>
  )
}
