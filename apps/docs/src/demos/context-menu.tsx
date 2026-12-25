import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@atom63/ui-react'
import { Copy, Heart, Share, Trash2 } from 'lucide-react'

export default function ContextMenuDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid w-full max-w-sm grid-cols-1 gap-item">
        <svg
          aria-label="Hills at dusk"
          className="block w-full rounded-xl"
          role="img"
          viewBox="0 0 448 280"
        >
          <rect className="fill-category-violet-subtle" height="280" width="448" />
          <circle className="fill-category-pink" cx="326" cy="104" r="34" />
          <path
            className="fill-category-indigo"
            d="M0 176 C96 120 180 136 264 180 S400 210 448 172 V280 H0Z"
            opacity="0.6"
          />
          <path
            className="fill-category-indigo"
            d="M0 232 C112 180 216 208 304 230 S416 236 448 216 V280 H0Z"
          />
        </svg>
        <span className="text-center text-sm text-muted-foreground">
          Right-click the photo, or touch and hold
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          <Heart aria-hidden />
          Add to favorites
          <ContextMenuShortcut>F</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy aria-hidden />
          Copy photo
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Share aria-hidden />
          Share
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2 aria-hidden />
          Delete
          <ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
