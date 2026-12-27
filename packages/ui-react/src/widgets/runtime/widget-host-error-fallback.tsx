import { Button } from '../../components/button'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { widgetTypeClass } from '../layout/widget-type'
import { cn } from '../../lib/cn'
import { DEFAULT_WIDGET_ERROR_LABELS } from '../state/types'
import { WidgetCard, WidgetCardContent, WidgetCardHeader, WidgetCardTitle } from '../primitives'
import type { WidgetSize } from '../types'
import { WIDGET_FILL_STYLE } from './widget-fill'

/** Widget card shell for runtime error boundaries (lazy load, render crash). */
export function WidgetHostErrorFallback({
  message,
  onRetry,
  retryLabel = DEFAULT_WIDGET_ERROR_LABELS.retry,
  size,
  title = 'Widget failed to load',
}: {
  message?: string
  onRetry?: () => void
  /** The retry button's text. Defaults to the widget error state's "Try again". */
  retryLabel?: string
  size: WidgetSize
  title?: string
}) {
  return (
    <div className="a63-WidgetHostFallback" data-slot="widget-host-error-fallback">
      <WidgetCard size={size} style={WIDGET_FILL_STYLE}>
        <WidgetCardHeader>
          <WidgetCardTitle
            icon={<AlertCircle aria-hidden className="a63-WidgetHostErrorFallback-icon" />}
          >
            {title}
          </WidgetCardTitle>
        </WidgetCardHeader>
        <WidgetCardContent className="a63-WidgetHostErrorFallback-content">
          {message ? (
            <p className={cn('a63-WidgetHostErrorFallback-message', widgetTypeClass('body', size))}>
              {message}
            </p>
          ) : null}
          {onRetry ? (
            <Button onClick={onRetry} size="sm" type="button" variant="ghost">
              <RefreshCw aria-hidden />
              {retryLabel}
            </Button>
          ) : null}
        </WidgetCardContent>
      </WidgetCard>
    </div>
  )
}
