import { tabsContract, type TabsSize, type TabsVariant, themes } from '@atom63/ui-foundation'
import { Tabs, TabsList, TabsContent, TabsTrigger, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

const meta = {
  title: 'UI React/Tabs',
  component: Tabs,
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

const PANEL_STYLE = { color: 'var(--a63-text-secondary)', fontSize: 14, paddingTop: 8 }
/* A vertical set sits in a row; a panel as wide as its text would move the next set on every change. */
const VERTICAL_PANEL_STYLE = { ...PANEL_STYLE, minWidth: 160 }

/** The root's props, plus the list axes the Playground passes to TabsList. */
type TabsPlaygroundArgs = ComponentProps<typeof Tabs> & { size?: TabsSize; variant?: TabsVariant }

export const Playground: StoryObj<Meta<TabsPlaygroundArgs>> = {
  render: ({ size, variant, ...args }) => (
    <Tabs defaultValue="overview" {...args}>
      <TabsList aria-label="Product details" size={size} variant={variant}>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="specs">Specs</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
      </TabsList>
      <TabsContent style={PANEL_STYLE} value="overview">
        Overview content
      </TabsContent>
      <TabsContent style={PANEL_STYLE} value="specs">
        Specs content
      </TabsContent>
      <TabsContent style={PANEL_STYLE} value="reviews">
        Reviews content
      </TabsContent>
    </Tabs>
  ),
}

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {tabsContract.variants.map(variant => (
        <div key={variant}>
          <p style={{ color: 'var(--a63-text-secondary)', fontSize: 12, marginBottom: 8 }}>
            {variant}
          </p>
          <Tabs defaultValue="one">
            <TabsList variant={variant}>
              <TabsTrigger value="one">First</TabsTrigger>
              <TabsTrigger value="two">Second</TabsTrigger>
              <TabsTrigger value="three">Third</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      ))}
    </div>
  ),
}

/* Vertical orientation: the default track grows with its stacked tabs and the
   raised plate slides vertically to the selected tab; the underline bar moves
   to the inline end. The play function checks the plate follows a click. */
export const Vertical: Story = {
  render: () => (
    <div style={{ alignItems: 'flex-start', display: 'flex', flexWrap: 'wrap', gap: 32 }}>
      {(['default', 'underline'] as const).map(variant => (
        <Tabs defaultValue="overview" key={variant} orientation="vertical">
          <TabsList aria-label={`Settings (${variant})`} variant={variant}>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="specs">Specs</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent style={VERTICAL_PANEL_STYLE} value="overview">
            Overview content
          </TabsContent>
          <TabsContent style={VERTICAL_PANEL_STYLE} value="specs">
            Specs content
          </TabsContent>
          <TabsContent style={VERTICAL_PANEL_STYLE} value="reviews">
            Reviews content
          </TabsContent>
        </Tabs>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector<HTMLElement>('.a63-Tabs-list[data-variant="default"]')
    if (!list) throw new Error('Expected the default vertical list')
    const tabs = list.querySelectorAll<HTMLElement>('.a63-Tabs-tab')
    const indicator = list.querySelector<HTMLElement>('.a63-Tabs-indicator')
    if (tabs.length !== 3 || !indicator) throw new Error('Expected three tabs and an indicator')
    const listRect = list.getBoundingClientRect()
    const lastRect = tabs[2].getBoundingClientRect()
    if (lastRect.bottom > listRect.bottom + 0.5) {
      throw new Error(
        `Expected the track to contain every tab (tab bottom ${lastRect.bottom}, track bottom ${listRect.bottom})`
      )
    }
    for (const index of [2, 1, 0]) {
      tabs[index].click()
      await new Promise(resolve => setTimeout(resolve, 50))
      await Promise.all(indicator.getAnimations().map(animation => animation.finished))
      const tab = tabs[index].getBoundingClientRect()
      const plate = indicator.getBoundingClientRect()
      if (Math.abs(plate.top - tab.top) > 1 || Math.abs(plate.height - tab.height) > 1) {
        throw new Error(
          `Expected the indicator to cover tab ${index} (tab top ${tab.top}, indicator top ${plate.top})`
        )
      }
    }
  },
}

/* Captured with forced colors on (Windows High Contrast): the selected tab of
   every variant takes the system selection colours. */
export const ForcedColors: Story = { render: Variants.render }

/* attached — the connected "folder": the tab row sits flush on a card panel
   body, and the active tab merges into it (no bottom border, shares the panel
   surface). Only reads with a panel present, which Variants omits. */
export const Attached: Story = {
  render: () => (
    <Tabs defaultValue="overview" style={{ maxWidth: 460 }}>
      <TabsList variant="attached">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="specs">Specs</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        The active tab connects into this card panel — one continuous folder shape.
      </TabsContent>
      <TabsContent value="specs">Specs content.</TabsContent>
      <TabsContent value="reviews">Reviews content.</TabsContent>
    </Tabs>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {tabsContract.sizes.map(size => (
        <Tabs defaultValue="one" key={size}>
          <TabsList size={size}>
            <TabsTrigger value="one">List</TabsTrigger>
            <TabsTrigger value="two">Grid</TabsTrigger>
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
}

export const MobileOverflow: Story = {
  tags: ['!manifest'],
  render: () => (
    <UIProvider input="touch">
      <div style={{ maxWidth: 320, width: 'min(100%, calc(100vw - 2rem))' }}>
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Project overview</TabsTrigger>
            <TabsTrigger value="activity">Recent activity</TabsTrigger>
            <TabsTrigger value="permissions">Access permissions</TabsTrigger>
            <TabsTrigger value="integrations">Connected integrations</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </UIProvider>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                alignItems: 'center',
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--a63-text-primary)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <Tabs defaultValue="one">
                <TabsList variant="default">
                  <TabsTrigger value="one">First</TabsTrigger>
                  <TabsTrigger value="two">Second</TabsTrigger>
                </TabsList>
              </Tabs>
              <Tabs defaultValue="one">
                <TabsList variant="underline">
                  <TabsTrigger value="one">First</TabsTrigger>
                  <TabsTrigger value="two">Second</TabsTrigger>
                </TabsList>
              </Tabs>
              <Tabs defaultValue="two" orientation="vertical">
                <TabsList variant="default">
                  <TabsTrigger value="one">First</TabsTrigger>
                  <TabsTrigger value="two">Second</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

/* Contract probe — remaps the control + surface + track contracts live. */
export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <UIProvider designLanguage="web" input="pointer">
        <EndpointTabs label="Web" />
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <EndpointTabs label="iOS touch" />
      </UIProvider>
      <UIProvider density="compact">
        <EndpointTabs label="Compact extension" />
      </UIProvider>
    </div>
  ),
}

function EndpointTabs({ label }: { label: string }) {
  return (
    <div
      style={{
        background: 'var(--a63-surface-panel)',
        color: 'var(--a63-text-primary)',
        display: 'grid',
        gap: 8,
        padding: 12,
      }}
    >
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">First</TabsTrigger>
          <TabsTrigger value="two">Second</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(tabsContract, null, 2)}
    </pre>
  ),
}
