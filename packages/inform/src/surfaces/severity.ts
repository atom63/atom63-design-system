import type { InformSeverity } from '../core/types'

/*
 * `info` is deliberately neutral: it is the default editorial voice of the
 * system and must render exactly like the site's existing notice. Only the
 * louder severities spend color. The classes are defined in `inform-parts.css`.
 */
/**
 * @deprecated InformBanner draws its edge from `data-severity` through its recipe
 * (packages/design/components/inform-banner). A custom surface can style its edge from
 * `data-severity` the same way; these classes will be removed in a later release.
 */
export const SEVERITY_BORDER_CLASS: Record<InformSeverity, string> = {
  info: 'a63-Inform-border-info',
  success: 'a63-Inform-border-success',
  warning: 'a63-Inform-border-warning',
  error: 'a63-Inform-border-error',
}

export const SEVERITY_TEXT_CLASS: Record<InformSeverity, string> = {
  info: 'a63-Inform-text-info',
  success: 'a63-Inform-text-success',
  warning: 'a63-Inform-text-warning',
  error: 'a63-Inform-text-error',
}
