import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

const LINKS = ['Invoices', 'Schedule', 'Payments']

function Site({
  current,
  disabled,
  indicator,
  open,
}: {
  current?: boolean
  disabled?: boolean
  indicator?: boolean
  open?: boolean
}) {
  return (
    <NavigationMenu aria-label="Main" value={open ? 'products' : null}>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger disabled={disabled}>Products</NavigationMenuTrigger>
          {indicator ? <NavigationMenuIndicator /> : null}
          <NavigationMenuContent>
            <ul className="grid w-52 grid-cols-1">
              {LINKS.map(name => (
                <li key={name}>
                  <NavigationMenuLink href={`#${name}`}>{name}</NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink active={current} href="#pricing">
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#journal">Journal</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function OpenSite({ indicator }: { indicator?: boolean }) {
  const height = indicator ? 224 : 176
  return (
    <OpenStage height={height}>
      <div className="grid grid-cols-1 content-start" style={{ blockSize: height }}>
        <Site indicator={indicator} open />
      </div>
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  anatomy: <OpenSite indicator />,
  base: <Site />,
  open: { height: 344, props: { defaultValue: 'products' } },
  parts: { portal: null, 'trigger-icon': '.a63-NavigationMenu-trigger-icon' },
  stateLayout: 'pair',
  states: {
    current: <Site current />,
    disabled: <Site disabled />,
    ending: null,
    open: <OpenSite />,
    starting: null,
  },
}
