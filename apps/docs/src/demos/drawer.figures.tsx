import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
} from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import DrawerDemo from './drawer'

/** A drawer that leaves the page in reach draws no scrim, so the figure adds the one a modal has. */
function Panel({ height, parts, snap }: { height: number; parts?: boolean; snap?: number }) {
  return (
    <OpenStage height={height}>
      <Drawer modal={false} open snapPoints={snap ? [`${snap}px`, 1] : undefined}>
        <DrawerPortal>
          <DrawerOverlay />
        </DrawerPortal>
        <DrawerContent gutter="2rem" initialFocus={false}>
          <DrawerHeader>
            <DrawerTitle>Reading goal</DrawerTitle>
            <DrawerDescription>24 minutes a day last week</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-center text-3xl font-medium text-foreground tabular-nums">30 min</p>
          </DrawerBody>
          {parts || snap ? (
            <DrawerFooter>
              <DrawerClose render={<Button variant="primary">Set goal</Button>} />
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Panel height={320} parts />,
  base: <DrawerDemo />,
  open: { height: 420, props: { defaultOpen: true, modal: false } },
  parts: {
    close: '[data-slot="drawer-footer"] button',
    'content-inner': '.a63-Drawer-contentInner',
    portal: null,
    root: null,
    trigger: null,
    viewport: '.a63-Drawer-viewport',
  },
  stateLayout: 'pair',
  states: {
    // The panel follows a finger; a still would be the open drawer a little lower.
    dragging: null,
    open: <Panel height={280} />,
    snapped: (
      // The part below its rest point stands under the edge of the screen.
      <div className="w-full overflow-clip">
        <Panel height={280} snap={104} />
      </div>
    ),
  },
}
