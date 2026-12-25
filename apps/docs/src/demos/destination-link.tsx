import { DestinationIndicator, DestinationLink } from '@atom63/ui-react'

export default function DestinationLinkDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <p className="text-base text-pretty">
        Your domain is connected. Changes reach every visitor within a day, and the{' '}
        <DestinationLink href="https://system.atom63.io" kind="external" variant="inline">
          DNS guide
          <DestinationIndicator className="size-3.5" kind="external" />
        </DestinationLink>{' '}
        explains why. To move it, open{' '}
        <DestinationLink href="#domain-settings" kind="internal" variant="inline">
          domain settings
        </DestinationLink>
        .
      </p>
      <nav aria-label="Help" className="flex flex-wrap gap-group text-sm">
        <DestinationLink href="#contact" kind="internal" tone="muted">
          Contact us
        </DestinationLink>
        <DestinationLink href="https://system.atom63.io" kind="external" tone="muted">
          Service status
          <DestinationIndicator className="size-3" kind="external" />
        </DestinationLink>
      </nav>
    </div>
  )
}
