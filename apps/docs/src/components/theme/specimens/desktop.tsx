import { Window, WindowBody, WindowTitleBar } from '@atom63/desktop'
import { osSystems } from '@atom63/ui-foundation'
import { UIProvider } from '@atom63/ui-react'
import { Stack, type ThemeSpecimenGroup } from './kit'

const noop = () => {}

function WindowSpecimen() {
  return (
    <Stack>
      {osSystems.flatMap(os =>
        [true, false].map(active => (
          <UIProvider key={`${os}-${active}`} os={os}>
            <Window active={active}>
              <WindowTitleBar onClose={noop} onMaximize={noop} onMinimize={noop} title="Notes" />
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

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'desktop',
    title: 'Windows',
    specimens: [{ covers: ['window'], label: 'Window', Specimen: WindowSpecimen }],
  },
]

export default groups
