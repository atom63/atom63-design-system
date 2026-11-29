import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  landmarkParameters,
  phoneGlobals,
  tabletGlobals,
  ThemeMatrix,
  themeMatrixParameters,
  wideGlobals,
} from '../../story-matrix'
import { OnboardingPage } from './onboarding-page'

const meta = {
  title: 'Templates/Pages/Onboarding page',
  component: OnboardingPage,
  parameters: { layout: 'fullscreen', ...landmarkParameters },
} satisfies Meta<typeof OnboardingPage>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Phone: Story = { globals: phoneGlobals }

export const Tablet: Story = { globals: tabletGlobals }

export const Wide: Story = { globals: wideGlobals }

export const Themes: Story = {
  parameters: themeMatrixParameters,
  render: () => (
    <ThemeMatrix frame>
      <OnboardingPage />
    </ThemeMatrix>
  ),
}
