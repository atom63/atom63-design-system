import { Kbd, KbdGroup } from '@atom63/ui-react'
import { Command } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: (
    <KbdGroup>
      <Kbd>
        <Command aria-label="Command" />
      </Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  anatomyZoom: 3,
  base: <Kbd>Esc</Kbd>,
}
