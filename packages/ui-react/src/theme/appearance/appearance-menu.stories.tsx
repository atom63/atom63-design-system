import '@atom63/ui-react/styles.css'
import { AppearanceMenu, createPersonalizationController } from '@atom63/ui-react/theme'
import type { Meta, StoryObj } from '@storybook/react-vite'

/*
 * The floating flyout, held open so its parts can be seen and checked: a trigger-less host keeps
 * `open` itself. Changing an axis restyles the whole page, as in a product.
 */
const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
  storageKey: 'sb-appearance-menu',
  defaultState: {
    mode: 'light',
    theme: 'modern',
    brand: 'blue',
    surface: 'gray',
    surfaceTint: 0,
    typeScale: 'normal',
    radius: 'default',
    font: 'theme',
    os: 'macos',
    iconTheme: 'realistic',
    wallpaper: null,
  },
})

function Menu() {
  const controller = usePersonalization()
  return (
    <div style={{ minHeight: '100vh', background: 'var(--a63-surface-page)' }}>
      <AppearanceMenu autoBrand={false} controller={controller} open showTrigger={false} />
    </div>
  )
}

const meta = {
  title: 'UI React/AppearanceMenu',
  component: AppearanceMenu,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AppearanceMenu>
export default meta
type Story = StoryObj

export const Open: Story = {
  render: () => (
    <PersonalizationProvider>
      <Menu />
    </PersonalizationProvider>
  ),
}
