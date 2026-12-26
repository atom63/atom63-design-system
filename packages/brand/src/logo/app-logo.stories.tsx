import { AppLogo, Atom63Logo } from '@atom63/brand'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Brand/Logo',
  tags: ['!autodocs'],
  component: AppLogo,
  parameters: { layout: 'padded' },
  argTypes: {
    variant: { control: 'select', options: ['horizontal', 'vertical', 'symbol', 'wordmark'] },
  },
  args: { variant: 'horizontal', height: 32, colored: false },
} satisfies Meta<typeof AppLogo>

export default meta

type Story = StoryObj<typeof meta>

/** Every variant in the surrounding text color, then with the colored symbol, then the symbol at
    sizes on both sides of the switch to the small drawing. */
export const Variants: Story = {
  render: args => (
    <div style={{ color: 'var(--a63-text-primary)', display: 'grid', gap: '2rem' }}>
      {[false, true].map(colored => (
        <div
          key={String(colored)}
          style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '2.5rem' }}
        >
          <AppLogo {...args} colored={colored} variant="horizontal" />
          <AppLogo {...args} colored={colored} variant="vertical" />
          <AppLogo {...args} colored={colored} variant="symbol" />
          <AppLogo {...args} colored={colored} variant="wordmark" />
          <Atom63Logo height={args.height} />
        </div>
      ))}
      <div style={{ alignItems: 'center', display: 'flex', gap: '1.5rem' }}>
        {[16, 24, 31, 32, 48, 96].map(height => (
          <AppLogo height={height} key={height} variant="symbol" />
        ))}
      </div>
    </div>
  ),
}

/* Variants in dark mode, so visual regression covers dark for this component,
   which has no Themes matrix. */
export const Dark: Story = { ...Variants, globals: { mode: 'dark' } }
