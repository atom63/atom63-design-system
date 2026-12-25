import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from '@atom63/ui-react'
import { AlignCenter, AlignLeft, AlignRight, Bold, Code, Italic } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Alignment({ disabled, value }: { disabled?: boolean; value?: string }) {
  return (
    <ToggleGroup aria-label="Alignment" defaultValue={value ? [value] : []} disabled={disabled}>
      <ToggleGroupItem aria-label="Left" value="left">
        <AlignLeft aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Centre" data-figure-target="" value="centre">
        <AlignCenter aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Right" value="right">
        <AlignRight aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <ToggleGroup aria-label="Text style" defaultValue={['bold']} multiple>
      <ToggleGroupItem aria-label="Bold" value="bold">
        <Bold aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Italic" value="italic">
        <Italic aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupSeparator />
      <ToggleGroupItem aria-label="Code" value="code">
        <Code aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  anatomyZoom: 2,
  base: <Alignment />,
  states: {
    disabled: <Alignment disabled value="centre" />,
    selected: <Alignment value="centre" />,
  },
}
