import {
  Button,
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelDescription,
  ConnectedPanelFooter,
  ConnectedPanelHeader,
  ConnectedPanelTitle,
  ConnectedPanelTrigger,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Sort({ disabled, open = false }: { disabled?: boolean; open?: boolean }) {
  return (
    <ConnectedPanel collapsedWidth={152} expandedWidth={196} open={open}>
      <ConnectedPanelTrigger disabled={disabled} label="Sort" summary="Artist" />
      <ConnectedPanelContent>
        <ConnectedPanelHeader>
          <ConnectedPanelTitle>Sort your records</ConnectedPanelTitle>
          <ConnectedPanelDescription>214 albums</ConnectedPanelDescription>
        </ConnectedPanelHeader>
      </ConnectedPanelContent>
    </ConnectedPanel>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <ConnectedPanel align="center" expandedWidth={256} open>
      <ConnectedPanelTrigger label="Sort" summary="Artist" />
      <ConnectedPanelContent>
        <ConnectedPanelHeader>
          <ConnectedPanelTitle>Sort your records</ConnectedPanelTitle>
          <ConnectedPanelDescription>All 214 albums on the shelf.</ConnectedPanelDescription>
        </ConnectedPanelHeader>
        <ConnectedPanelBody className="flex gap-item">
          <Button size="sm">Artist</Button>
          <Button size="sm" variant="outline">
            Date added
          </Button>
        </ConnectedPanelBody>
        <ConnectedPanelFooter>
          <Button size="sm" variant="ghost">
            Reset
          </Button>
        </ConnectedPanelFooter>
      </ConnectedPanelContent>
    </ConnectedPanel>
  ),
  base: <Sort />,
  states: { disabled: <Sort disabled />, open: <Sort open /> },
}
