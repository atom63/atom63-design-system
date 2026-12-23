import '@atom63/ui-react/styles.css'
import { AppearanceMenu, createPersonalizationController } from '@atom63/ui-react/theme'
import type { Meta, StoryObj } from '@storybook/react-vite'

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
    font: 'sans',
    os: 'macos',
    iconTheme: 'realistic',
    wallpaper: null,
  },
})

function Menu() {
  const controller = usePersonalization()
  return (
    <div style={{ minHeight: '100vh', background: 'var(--a63-surface-page)' }}>
      <AppearanceMenu autoBrand={false} controller={controller} defaultOpen />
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
