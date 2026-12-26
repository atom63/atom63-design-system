import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** The type roles of `@atom63/styles/tailwind`. Each also has a `-medium` and a `-strong` step. */
const TYPE_ROLES = [
  'display-hero',
  'display-large',
  'display',
  'large-title',
  'title-1',
  'title-2',
  'title-3',
  'headline',
  'body',
  'prose',
  'callout',
  'subhead',
  'footnote',
  'caption-1',
  'caption-2',
]

/** `gap-wu-6`, `text-wu-14/12`: the widget-unit utilities of `@atom63/widgets/tailwind.css`. */
const isWidgetUnit = (value: string): boolean => /^wu-\d/.test(value)

/*
 * tailwind-merge knows Tailwind's own names only. It read `text-footnote` as a colour, so merging it
 * with `text-muted-foreground` silently dropped one of the two, and it kept both `p-4` and `p-inset`.
 * cn.test.ts reads the stylesheets and fails when a name there is missing here.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        ...TYPE_ROLES.flatMap(role => [role, `${role}-medium`, `${role}-strong`]),
        isWidgetUnit,
      ],
      spacing: [
        'tight',
        'item',
        'group',
        'section',
        'inset',
        'region-tight',
        'region-default',
        'region-loose',
        'region-generous',
        'region-spacious',
        isWidgetUnit,
      ],
      radius: ['pill', isWidgetUnit],
    },
    classGroups: {
      duration: [{ duration: ['instant', 'fast', 'normal', 'slow', 'overlay'] }],
      ease: [{ ease: ['standard', 'emphasized', 'overlay'] }],
      shadow: [{ shadow: [{ elevation: ['1', '2', '3', '4'] }] }],
      z: [
        {
          z: [
            'raised',
            'sticky',
            'overlay',
            'modal',
            'chrome',
            'popover',
            'tooltip',
            'toast',
            'max',
          ],
        },
      ],
    },
  },
})

/**
 * Joins class names (the `clsx` input shapes) and lets the later of two conflicting Tailwind
 * utilities win. It knows the design system's own utilities (`text-footnote`, `p-inset`,
 * `z-modal`), which a plain `twMerge` does not: use this one in an app.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
