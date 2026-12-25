import {
  datePickerContract,
  type DatePickerMode,
  datePickerModes,
  type DatePickerSize,
  datePickerSizes,
  themes,
} from '@atom63/ui-foundation'
import { Label, PortalContainerProvider, UIProvider } from '@atom63/ui-react'
import { DatePicker } from '@atom63/ui-react/calendar'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'UI React/Date Picker',
  component: DatePicker,
  decorators: [
    Story => (
      <div style={{ padding: 'clamp(12px, 6vw, 32px)', width: 'min(320px, calc(100vw - 24px))' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj

// Fixed dates, today and locale, so the visual baselines do not move with the clock: the calendar
// marks today, so an open plate drew a different day each day the suite ran.
const dec15 = new Date(2026, 11, 15)
const fixedToday = { today: dec15 }
const field = { display: 'grid', gap: 'var(--a63-spacing-item)' } as const
const label = { color: 'var(--a63-text-primary)' } as const

/** One date, or a range. The field is Select's trigger; the plate is Popover's. */
export const Playground: StoryObj<Meta<{ mode?: DatePickerMode; size?: DatePickerSize }>> = {
  argTypes: {
    mode: { control: 'inline-radio', options: datePickerModes },
    size: { control: 'inline-radio', options: datePickerSizes },
  },
  args: { mode: datePickerContract.defaultMode, size: datePickerContract.defaultSize },
  render: ({ mode, size }) => (
    <div style={field}>
      <Label htmlFor="date-picker-due" style={label}>
        {mode === 'range' ? 'Trip' : 'Due date'}
      </Label>
      {mode === 'range' ? (
        <DatePicker
          calendarProps={fixedToday}
          defaultValue={{ from: new Date(2026, 11, 3), to: new Date(2026, 11, 9) }}
          id="date-picker-due"
          locale="en-US"
          mode="range"
          size={size}
        />
      ) : (
        <DatePicker
          calendarProps={fixedToday}
          defaultValue={dec15}
          id="date-picker-due"
          locale="en-US"
          size={size}
        />
      )}
    </div>
  ),
}

/** Open on load, so the visual and axe runs capture the plate and the selected day. */
export const Open: Story = {
  render: () => (
    <DatePicker
      aria-label="Due date"
      calendarProps={fixedToday}
      defaultOpen
      defaultValue={dec15}
      locale="en-US"
    />
  ),
}

/** Touch cells are 48px, seven of them wider than a 320px phone: the columns narrow so every
 *  weekday and both month buttons stay in the popover. */
export const Touch: Story = {
  render: function TouchStory() {
    // The popover opens inside the provider, so it takes the touch cells too.
    const [node, setNode] = useState<HTMLDivElement | null>(null)
    return (
      <UIProvider designLanguage="ios" input="touch">
        <div ref={setNode}>
          <PortalContainerProvider container={node}>
            {node ? (
              <DatePicker
                aria-label="Due date"
                calendarProps={fixedToday}
                defaultOpen
                defaultValue={dec15}
                locale="en-US"
              />
            ) : null}
          </PortalContainerProvider>
        </div>
      </UIProvider>
    )
  },
}

/** `mode="range"`: the first day starts the range, the second ends it and closes. */
export const Range: Story = {
  render: () => (
    <DatePicker
      aria-label="Trip"
      calendarProps={fixedToday}
      defaultOpen
      defaultValue={{ from: new Date(2026, 11, 3), to: new Date(2026, 11, 9) }}
      locale="en-US"
      mode="range"
    />
  ),
}

export const Placeholder: Story = {
  render: () => <DatePicker aria-label="Start date" />,
}

export const Disabled: Story = {
  render: () => <DatePicker aria-label="Due date" defaultValue={dec15} disabled locale="en-US" />,
}

/** `invalid` (or `aria-invalid`, which FormControl sets) draws the danger edge. */
export const Invalid: Story = {
  render: () => <DatePicker aria-label="Due date" invalid />,
}

/** The written date follows `locale`. */
export const Locales: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-item)' }}>
      {['en-US', 'en-GB', 'de-DE', 'zh-CN', 'ja-JP'].map(locale => (
        <DatePicker
          aria-label={`Due date, ${locale}`}
          defaultValue={dec15}
          key={locale}
          locale={locale}
        />
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-item)' }}>
      {datePickerSizes.map(size => (
        <DatePicker
          aria-label={`Due date, ${size}`}
          defaultValue={dec15}
          key={size}
          locale="en-US"
          size={size}
        />
      ))}
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-item)' }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--a63-text-primary)',
                display: 'grid',
                gap: 'var(--a63-spacing-item)',
                padding: 'var(--a63-spacing-inset)',
              }}
            >
              <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>
                {theme} / {mode}
              </span>
              <DatePicker
                aria-label={`Due date, ${theme} ${mode}`}
                defaultValue={dec15}
                locale="en-US"
              />
              <DatePicker aria-label={`Start date, ${theme} ${mode}`} />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(datePickerContract, null, 2)}
    </pre>
  ),
}
