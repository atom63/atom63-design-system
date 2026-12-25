import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from '@atom63/ui-react'
import { Bold, Italic, Link, List, ListOrdered } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Formatting({ disabled }: { disabled?: boolean }) {
  return (
    <Toolbar aria-label="Formatting" disabled={disabled}>
      <ToolbarGroup aria-label="Text style">
        <ToolbarButton aria-label="Bold" size="icon-sm">
          <Bold aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Italic" data-figure-target="composed" size="icon-sm">
          <Italic aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Lists">
        <ToolbarButton aria-label="Bulleted list" size="icon-sm">
          <List aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Numbered list" size="icon-sm">
          <ListOrdered aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Add a link" size="icon-sm">
        <Link aria-hidden />
      </ToolbarButton>
    </Toolbar>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Toolbar aria-label="Formatting">
      <ToolbarGroup aria-label="Text style">
        <ToolbarButton aria-label="Bold" size="icon-sm">
          <Bold aria-hidden />
        </ToolbarButton>
        <ToolbarButton aria-label="Italic" size="icon-sm">
          <Italic aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Add a link" size="icon-sm">
        <Link aria-hidden />
      </ToolbarButton>
    </Toolbar>
  ),
  anatomyZoom: 2,
  base: <Formatting />,
  parts: { button: '.a63-Toolbar > .a63-Toolbar-button' },
  states: { disabled: <Formatting disabled /> },
}
