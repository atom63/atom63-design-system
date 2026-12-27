import { menubarContract } from '@atom63/ui-foundation'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'
import { PortalEndpoints, PortalThemes } from '../story-probes'

const meta = {
  title: 'UI React/Menubar',
  component: Menubar,
  decorators: [
    Story => (
      <div style={{ padding: 48 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Menubar>

export default meta
type Story = StoryObj<typeof meta>

type PortalContainer = ComponentProps<typeof MenubarContent>['portalContainer']

function Demo({
  portalContainer,
  variant,
}: Pick<ComponentProps<typeof Menubar>, 'variant'> & { portalContainer?: PortalContainer }) {
  return (
    <Menubar variant={variant}>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent portalContainer={portalContainer}>
          <MenubarItem>
            New Tab
            <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>New Window</MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent portalContainer={portalContainer}>
              <MenubarItem>Email link</MenubarItem>
              <MenubarItem>Messages</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem variant="destructive">Delete</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent portalContainer={portalContainer}>
          <MenubarItem>Undo</MenubarItem>
          <MenubarItem>Redo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent portalContainer={portalContainer}>
          <MenubarCheckboxItem checked>Show Sidebar</MenubarCheckboxItem>
          <MenubarCheckboxItem>Show Toolbar</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup defaultValue="grid">
            <MenubarRadioItem value="grid">Grid</MenubarRadioItem>
            <MenubarRadioItem value="list">List</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

export const Playground: Story = {
  render: ({ variant }) => <Demo variant={variant} />,
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <PortalThemes render={portalContainer => <Demo portalContainer={portalContainer} />} />
  ),
}

export const Endpoints: Story = {
  render: () => (
    <PortalEndpoints render={portalContainer => <Demo portalContainer={portalContainer} />} />
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(menubarContract, null, 2)}
    </pre>
  ),
}
