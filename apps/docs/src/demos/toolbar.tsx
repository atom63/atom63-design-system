import {
  Card,
  CardContent,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '@atom63/ui-react'
import { Bold, Italic, Link, List, ListOrdered, Underline } from 'lucide-react'

export default function ToolbarDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent className="grid grid-cols-1 gap-item">
        <Toolbar aria-label="Formatting">
          <ToolbarGroup aria-label="Text style">
            <ToolbarButton aria-label="Bold" edge="start" size="icon-sm">
              <Bold aria-hidden />
            </ToolbarButton>
            <ToolbarButton aria-label="Italic" size="icon-sm">
              <Italic aria-hidden />
            </ToolbarButton>
            <ToolbarButton aria-label="Underline" size="icon-sm">
              <Underline aria-hidden />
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
        <p className="text-sm text-pretty">
          We land in Lisbon at 9:40. Leave the bags at the hotel, then walk down to the river before
          the museum opens.
        </p>
      </CardContent>
    </Card>
  )
}
