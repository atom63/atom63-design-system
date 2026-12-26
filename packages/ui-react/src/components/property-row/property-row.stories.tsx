import { propertyRowContract, themes } from '@atom63/ui-foundation'
import {
  Button,
  NumberField,
  PropertyRow,
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Diamond, RotateCcw, SlidersHorizontal } from 'lucide-react'

const meta = {
  title: 'UI React/PropertyRow',
  component: PropertyRow,
  argTypes: {
    orientation: { control: 'inline-radio', options: propertyRowContract.orientations },
    size: { control: 'inline-radio', options: propertyRowContract.sizes },
  },
  args: { label: 'Detail', orientation: 'vertical', size: 'md' },
} satisfies Meta<typeof PropertyRow>

export default meta
type Story = StoryObj<typeof meta>

function KeyframeButton() {
  return (
    <Button aria-label="Add keyframe" size="icon-xs" tone="muted" variant="ghost">
      <Diamond aria-hidden />
    </Button>
  )
}

export const Playground: Story = {
  render: args => (
    <div style={{ inlineSize: '18rem' }}>
      <PropertyRow {...args} actions={<KeyframeButton />} icon={<SlidersHorizontal />} value="44">
        <Slider aria-label="Detail" defaultValue={44} max={64} min={8} />
      </PropertyRow>
    </div>
  ),
}

/** An inspector: rows of different controls share their edges. */
export const Inspector: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, inlineSize: '18rem' }}>
      <PropertyRow
        actions={<KeyframeButton />}
        icon={<SlidersHorizontal />}
        label="Scale"
        value="0.95"
      >
        <Slider aria-label="Scale" defaultValue={0.95} max={1.4} min={0.4} step={0.05} />
      </PropertyRow>
      <PropertyRow actions={<KeyframeButton />} label="Mode" labelFor="property-row-mode">
        <Select
          defaultValue="coverage"
          items={[
            { value: 'coverage', label: 'Coverage' },
            { value: 'outline', label: 'Outline' },
          ]}
        >
          <SelectTrigger id="property-row-mode" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="coverage">Coverage</SelectItem>
            <SelectItem value="outline">Outline</SelectItem>
          </SelectContent>
        </Select>
      </PropertyRow>
      <PropertyRow label="Seed" labelFor="property-row-seed" orientation="horizontal">
        <NumberField defaultValue={28176} id="property-row-seed" min={0} size="sm" />
      </PropertyRow>
      <PropertyRow label="Grid overlay" labelFor="property-row-grid" orientation="horizontal">
        <Switch id="property-row-grid" />
      </PropertyRow>
      <PropertyRow
        actions={
          <Button aria-label="Reset threshold" size="icon-xs" tone="muted" variant="ghost">
            <RotateCcw aria-hidden />
          </Button>
        }
        disabled
        label="Threshold"
        value="0.50"
      >
        <Slider aria-label="Threshold" defaultValue={0.5} disabled max={1} min={0} step={0.01} />
      </PropertyRow>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, inlineSize: '18rem' }}>
      {propertyRowContract.sizes.map(size => (
        <PropertyRow key={size} label={`Density (${size})`} size={size} value="0.40">
          <Slider aria-label={`Density (${size})`} defaultValue={0.4} max={1} min={0} step={0.01} />
        </PropertyRow>
      ))}
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                background: 'var(--a63-surface-page)',
                padding: '0.75rem',
                inlineSize: '18rem',
              }}
            >
              <PropertyRow actions={<KeyframeButton />} label={`${theme} / ${mode}`} value="44">
                <Slider aria-label={`${theme} / ${mode}`} defaultValue={44} max={64} min={8} />
              </PropertyRow>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
