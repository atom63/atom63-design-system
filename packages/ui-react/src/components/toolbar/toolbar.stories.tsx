import { themes, toolbarContract } from '@atom63/ui-foundation'
import {
  Button,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Image,
  Italic,
  Link,
  Underline,
} from 'lucide-react'

const meta = {
  title: 'UI React/Toolbar',
  component: Toolbar,
  args: { 'aria-label': 'Formatting', orientation: 'horizontal' },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

function FormattingControls() {
  return (
    <>
      <ToolbarGroup aria-label="Text style">
        <ToolbarButton aria-label="Bold" size="icon-sm">
          <Bold aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Italic" size="icon-sm">
          <Italic aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Underline" size="icon-sm">
          <Underline aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Alignment">
        <ToolbarButton aria-label="Align start" size="icon-sm">
          <AlignLeft aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Align center" size="icon-sm">
          <AlignCenter aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Align end" size="icon-sm">
          <AlignRight aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Insert">
        <ToolbarButton aria-label="Link" size="icon-sm">
          <Link aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Image" size="icon-sm">
          <Image aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
    </>
  )
}

export const Playground: Story = {
  render: args => (
    <Toolbar {...args}>
      <FormattingControls />
    </Toolbar>
  ),
}

/* A toolbar of a document view: the secondary actions muted, the main action kept
   outside the toolbar at full contrast. */
export const WithMainAction: Story = {
  render: () => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--a63-spacing-item)',
        justifyContent: 'space-between',
      }}
    >
      <Toolbar aria-label="Document">
        <ToolbarButton size="sm">Duplicate</ToolbarButton>
        <ToolbarButton size="sm">Move</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton aria-label="More actions" size="icon-sm">
          <Ellipsis aria-hidden />
        </ToolbarButton>
      </Toolbar>
      <Button size="sm">Share</Button>
    </div>
  ),
}

/* A reading bar: previous and next are real links (they open in a new tab, show
   their address, and can be a router's link through `render`), beside two actions.
   The arrow keys walk links and buttons alike. */
export const WithLinks: Story = {
  render: () => (
    <Toolbar aria-label="Reading">
      <ToolbarLink aria-label="Previous piece" href="#previous" size="icon-sm">
        <ChevronLeft aria-hidden />
      </ToolbarLink>
      <ToolbarLink aria-label="Next piece" href="#next" size="icon-sm">
        <ChevronRight aria-hidden />
      </ToolbarLink>
      <ToolbarSeparator />
      <ToolbarButton size="sm">Contents</ToolbarButton>
      <ToolbarLink href="#source" size="sm">
        Source
      </ToolbarLink>
    </Toolbar>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Toolbar aria-label="Formatting" orientation="vertical">
      <FormattingControls />
    </Toolbar>
  ),
}

/* A disabled toolbar disables every control; they stay in the arrow-key order. */
export const Disabled: Story = {
  render: () => (
    <Toolbar aria-label="Formatting" disabled>
      <FormattingControls />
    </Toolbar>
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
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--a63-surface-radius, var(--radius-lg))',
                color: 'var(--a63-text-primary)',
                display: 'grid',
                gap: 8,
                padding: '0.75rem',
              }}
            >
              <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>
                {theme} / {mode}
              </span>
              <Toolbar aria-label={`Formatting, ${theme} ${mode}`}>
                <FormattingControls />
              </Toolbar>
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
      {JSON.stringify(toolbarContract, null, 2)}
    </pre>
  ),
}
