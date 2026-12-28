import {
  type AppMenu,
  AppMenubar,
  AppMenuItems,
  SelectionBox,
  Window,
  WindowBody,
  WindowMenubar,
  WindowTitleBar,
} from '@atom63/ui-react/desktop'
import { osSystems } from '@atom63/ui-foundation'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  UIProvider,
} from '@atom63/ui-react'
import { BrowserDemo } from '../../desktop/browser-demo'
import { OverlayStage, Stack, type ThemeSpecimenGroup } from './kit'

const noop = () => {}

const menus: AppMenu[] = ['File', 'Edit', 'View'].map(label => ({
  id: label,
  items: [{ id: 'one', label: 'One', run: noop }],
  label,
}))

function WindowSpecimen() {
  return (
    <Stack>
      {osSystems.flatMap(os =>
        [true, false].map(active => (
          <UIProvider key={`${os}-${active}`} os={os}>
            <Window active={active}>
              <WindowTitleBar onClose={noop} onMaximize={noop} onMinimize={noop} title="Notes" />
              <WindowMenubar menus={menus} />
              <WindowBody className="p-inset text-sm">
                {active ? 'The front window.' : 'A window behind it.'}
              </WindowBody>
            </Window>
          </UIProvider>
        ))
      )}
    </Stack>
  )
}

function WindowToolbarSpecimen() {
  return (
    <Stack>
      {osSystems.map(os => (
        <UIProvider key={os} os={os}>
          <BrowserDemo place="Documents" />
        </UIProvider>
      ))}
    </Stack>
  )
}

function AppMenusSpecimen() {
  return (
    <Stack>
      <AppMenubar aria-label="App" menus={menus} />
      <OverlayStage height={150}>
        <DropdownMenu modal={false} open>
          <DropdownMenuTrigger render={<Button size="sm" variant="ghost" />}>
            Notes
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <AppMenuItems items={menus} />
          </DropdownMenuContent>
        </DropdownMenu>
      </OverlayStage>
    </Stack>
  )
}

function SelectionBoxSpecimen() {
  return (
    <Stack>
      {osSystems.map(os => (
        <UIProvider key={os} os={os}>
          <div className="relative grid grid-cols-2 gap-item p-inset text-center text-sm">
            <span className="rounded-md bg-selected p-item text-selected-foreground">Beach</span>
            <span className="p-item">Bridge</span>
            <SelectionBox box={{ height: 48, width: 96, x: 8, y: 8 }} />
          </div>
        </UIProvider>
      ))}
    </Stack>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'desktop',
    title: 'Windows',
    specimens: [
      { covers: ['window'], label: 'Window', Specimen: WindowSpecimen },
      { covers: ['window'], label: 'Window toolbar', Specimen: WindowToolbarSpecimen },
      { covers: ['selection-box'], label: 'Selection box', Specimen: SelectionBoxSpecimen },
      { covers: ['menubar'], label: 'App menus', Specimen: AppMenusSpecimen },
    ],
  },
]

export default groups
