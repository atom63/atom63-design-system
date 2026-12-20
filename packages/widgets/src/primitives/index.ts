/**
 * Widget Primitives
 * Base components used by widget implementations
 */

export { WidgetAvatar, type WidgetAvatarProps, type WidgetAvatarSize } from './widget-avatar'
export {
  WIDGET_BODY_INSET_CLASS,
  WIDGET_CARD_SURFACE_CLASS,
  WIDGET_RIM_SHELL_CLASS,
  WidgetBlock,
  WidgetBlockContent,
  WidgetBlockFooter,
  WidgetBlockHeader,
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardHeaderLeft,
  WidgetCardHeaderRight,
  WidgetCardRow,
  WidgetCardTextGroup,
  WidgetCardTitle,
  WidgetShell,
} from './widget-card'

export {
  WidgetText,
  type WidgetTextProps,
  type WidgetTextTone,
  type WidgetTextToneInput,
} from './widget-text'

export {
  WidgetSurface,
  WidgetSurfaceSizeProvider,
  useWidgetSurfaceSize,
  type WidgetSurfaceProps,
} from './widget-surface'
