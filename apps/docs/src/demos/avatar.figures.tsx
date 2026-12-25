import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@atom63/ui-react'
import { Check, Ellipsis, Sparkles } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const ADA = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#f0c9a4"/><path d="M20 80V38a20 22 0 0 1 40 0v42z" fill="#4b2e2a"/><path d="M12 80c2-15 14-20 28-20s26 5 28 20z" fill="#2f6f73"/><path d="M34 50h12v12a6 6 0 0 1-12 0z" fill="#d99a72"/><ellipse cx="40" cy="41" rx="12" ry="15" fill="#e8b08a"/><path d="M27 40c0-14 8-18 14-18s12 5 12 17c-7-1-13-4-16-9-2 5-5 8-10 10z" fill="#4b2e2a"/></svg>'
)}`

export const figures: ComponentFigures = {
  anatomy: (
    <div className="grid grid-cols-1 justify-items-center gap-section">
      <div className="flex items-center gap-group">
        <Avatar ring="unseen" size="lg">
          <AvatarImage alt="Ada" src={ADA} />
          <AvatarFallback>AL</AvatarFallback>
          <AvatarBadge label="Verified">
            <Check aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>
            <Sparkles aria-hidden />
          </AvatarFallback>
        </Avatar>
      </div>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>
          <Ellipsis aria-hidden />
        </AvatarGroupCount>
      </AvatarGroup>
    </div>
  ),
  anatomyZoom: 2,
  base: <Avatar size="lg" />,
  parts: { ring: '.a63-Avatar[data-ring]' },
  states: {
    fallback: (
      <Avatar size="lg">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
    ),
    loaded: (
      <Avatar size="lg">
        <AvatarImage alt="Ada" src={ADA} />
      </Avatar>
    ),
  },
}
