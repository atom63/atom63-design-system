import { Frame, type FrameProps, FrameHeader, FramePanel, FrameTitle } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Domains(props: FrameProps) {
  return (
    <Frame className="w-full" {...props}>
      <FrameHeader>
        <FrameTitle>Domains</FrameTitle>
      </FrameHeader>
      <FramePanel className="text-sm">holmstudio.com</FramePanel>
    </Frame>
  )
}

// A muted tray's fill is its edge and takes no ring, so the borders are drawn on a page tray.
export const figures: ComponentFigures = {
  base: <Domains />,
  stateLayout: 'pair',
  states: {
    'border-off': <Domains border="off" panel="muted" tray="background" />,
    'border-strong': <Domains border="strong" panel="muted" tray="background" />,
    'border-subtle': <Domains border="subtle" panel="muted" tray="background" />,
  },
}
