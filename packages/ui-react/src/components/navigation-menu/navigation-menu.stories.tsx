import { navigationMenuContract } from '@atom63/ui-foundation'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'
import { PortalEndpoints, PortalThemes, repeatedLandmarks } from '../story-probes'

const meta = {
  title: 'UI React/NavigationMenu',
  component: NavigationMenu,
  decorators: [
    Story => (
      <div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NavigationMenu>

export default meta
type Story = StoryObj<typeof meta>

type DemoProps = Pick<
  ComponentProps<typeof NavigationMenu>,
  'align' | 'defaultValue' | 'portalContainer'
> & {
  width?: number
}

function Demo({ align, defaultValue, portalContainer, width = 240 }: DemoProps) {
  return (
    // The open panel is a second <nav>, so the bar is named to keep both landmarks distinct.
    <NavigationMenu
      align={align}
      aria-label="Main"
      defaultValue={defaultValue}
      portalContainer={portalContainer}
    >
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div style={{ display: 'grid', gap: 4, width }}>
              <NavigationMenuLink href="#a">Analytics</NavigationMenuLink>
              <NavigationMenuLink href="#b">Automation</NavigationMenuLink>
              <NavigationMenuLink href="#c">Reporting</NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="company">
          <NavigationMenuTrigger>Company</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div style={{ display: 'grid', gap: 4, width }}>
              <NavigationMenuLink href="#d">About</NavigationMenuLink>
              <NavigationMenuLink href="#e">Careers</NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

export const Playground: Story = {
  render: () => <Demo />,
}

// The Products panel starts open, so the visual baselines capture the shared
// popup, its viewport and the links inside it, not only the closed trigger bar.
// While the panel is open, Base UI brackets it with aria-hidden focus-guard
// spans that hand focus straight on to the next real target; axe's
// aria-hidden-focus rule skips only those guards, and still runs on the rest.
const OPEN_PANEL_PARAMETERS = {
  a11y: {
    config: {
      rules: [
        {
          id: 'aria-hidden-focus',
          selector: '[aria-hidden="true"]:not([data-base-ui-focus-guard])',
        },
      ],
    },
  },
}

export const Open: Story = {
  parameters: OPEN_PANEL_PARAMETERS,
  render: () => <Demo defaultValue="products" />,
}

// The Root forwards `align` to the shared Positioner, so the popup can anchor
// to the trigger's end edge (useful for right-aligned nav bars). The panel starts
// open: closed, the story would show only the trigger bar, the same as Playground.
export const AlignEnd: Story = {
  parameters: OPEN_PANEL_PARAMETERS,
  render: () => <Demo align="end" defaultValue="products" />,
}

/* The current page is the link with `active`: the selected plate, apart from the
   hover fill. Captured with forced colors on (Windows High Contrast), the
   current link takes the system selection colours. */
export const ForcedColors: Story = {
  render: () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div style={{ display: 'grid', gap: 4, width: 240 }}>
              <NavigationMenuLink href="#a">Analytics</NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink active href="#overview">
            Overview
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
}

// The trigger bar is the always-visible surface; the shared content panel is
// portalled, so the matrix documents the trigger chrome across all 4 DS themes.
export const Themes: Story = {
  tags: ['no-visual'],
  parameters: repeatedLandmarks,
  render: () => (
    <PortalThemes
      render={portalContainer => <Demo portalContainer={portalContainer} width={200} />}
    />
  ),
}

export const Endpoints: Story = {
  parameters: repeatedLandmarks,
  render: () => (
    <PortalEndpoints
      render={portalContainer => <Demo portalContainer={portalContainer} width={200} />}
    />
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(navigationMenuContract, null, 2)}
    </pre>
  ),
}
