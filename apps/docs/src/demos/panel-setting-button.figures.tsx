import { PanelSettingButton } from '@atom63/ui-react'
import { Wifi } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Tile({ active, disabled }: { active?: boolean; disabled?: boolean }) {
  return (
    <PanelSettingButton
      active={active}
      className="w-36"
      disabled={disabled}
      icon={<Wifi aria-hidden />}
      label="Wi-Fi"
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: <Tile active />,
  anatomyZoom: 2,
  base: <Tile />,
  parts: { icon: '.a63-PanelSettingButton svg' },
  stateLayout: 'pair',
  states: {
    disabled: <Tile disabled />,
    on: <Tile active />,
  },
}
