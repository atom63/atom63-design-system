import { describe, expect, it } from 'vitest'
import { WIDGET_BODY_GAP, WIDGET_BODY_INSET, widgetInsetClass, widgetInsetPx } from './widget-inset'

describe('WIDGET_BODY_INSET', () => {
  it('steps small tighter than medium/large', () => {
    expect(WIDGET_BODY_INSET.small).toBe(16)
    expect(WIDGET_BODY_INSET.medium).toBe(22)
    expect(WIDGET_BODY_INSET.large).toBe(22)
    expect(WIDGET_BODY_GAP.large).toBeGreaterThan(WIDGET_BODY_GAP.small)
  })

  it('pads every side of a face and leaves the top of a body to the header', () => {
    expect(widgetInsetClass('small', 'face')).toBe(
      'a63-WidgetInset a63-WidgetInset-small a63-WidgetInset-face a63-WidgetInset-gap'
    )
    expect(widgetInsetClass('medium', 'body')).toBe(
      'a63-WidgetInset a63-WidgetInset-medium a63-WidgetInset-gap'
    )
  })

  it('can omit gap when the composition owns its own rhythm', () => {
    expect(widgetInsetClass('large', 'face', { gap: false })).not.toContain('a63-WidgetInset-gap')
    expect(widgetInsetPx('large')).toBe(22)
  })
})
