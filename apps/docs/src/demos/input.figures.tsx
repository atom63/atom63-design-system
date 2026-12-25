import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@atom63/ui-react'
import { Tag } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: (
    <InputGroup className="max-w-44">
      <InputGroupAddon>
        <Tag aria-hidden />
      </InputGroupAddon>
      <InputGroupInput aria-label="Price" defaultValue="240" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>USD</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
  anatomyZoom: 2,
  base: <Input aria-label="Email" defaultValue="mina@studio.co" />,
  states: {
    disabled: <Input aria-label="Email" defaultValue="mina@studio.co" disabled />,
    invalid: <Input aria-label="Email" defaultValue="mina@studio" invalid />,
  },
}
