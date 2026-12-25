import { Toggle } from '@atom63/ui-react'
import { Shuffle } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const CONTENT = (
  <>
    <Shuffle aria-hidden />
    Shuffle
  </>
)

export const figures: ComponentFigures = {
  anatomy: <Toggle defaultPressed>{CONTENT}</Toggle>,
  anatomyZoom: 3,
  base: <Toggle>{CONTENT}</Toggle>,
  states: {
    disabled: (
      <Toggle defaultPressed disabled>
        {CONTENT}
      </Toggle>
    ),
    on: <Toggle defaultPressed>{CONTENT}</Toggle>,
    // Drawn as "off", which is the same picture.
    rest: null,
  },
}
