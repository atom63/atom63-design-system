import {
  Button,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@atom63/ui-react'
import { Bold, Italic, Link } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

type ToolProps = ComponentProps<typeof Tooltip> & { icon: ReactNode; keys: string; label: string }

function Tool({ icon, keys, label, ...props }: ToolProps) {
  return (
    <Tooltip {...props}>
      <TooltipTrigger
        render={
          <Button aria-label={label} size="icon" variant="ghost">
            {icon}
          </Button>
        }
      />
      <TooltipContent>
        <span className="flex items-center gap-item">
          {label}
          <Kbd>{keys}</Kbd>
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

export default function TooltipDemo(props: ComponentProps<typeof Tooltip>) {
  return (
    <TooltipProvider>
      <div className="flex gap-tight rounded-xl border border-border bg-background p-tight">
        <Tool icon={<Bold aria-hidden />} keys="⌘B" label="Bold" />
        <Tool {...props} icon={<Italic aria-hidden />} keys="⌘I" label="Italic" />
        <Tool icon={<Link aria-hidden />} keys="⌘K" label="Add a link" />
      </div>
    </TooltipProvider>
  )
}
