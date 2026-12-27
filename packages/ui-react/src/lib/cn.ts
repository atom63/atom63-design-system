import { type ClassValue, clsx } from 'clsx'
import { createTailwindMerge, getDefaultConfig } from 'tailwind-merge'

/** The type roles of `@atom63/styles/tailwind`, each with its `-medium` and `-strong` step. */
const isTypeRole = (value: string): boolean =>
  /^(display(-hero|-large)?|large-title|title-[123]|headline|body|prose|callout|subhead|footnote|caption-[12])(-medium|-strong)?$/.test(
    value
  )

/** The named spacing steps: `gap-item`, `p-inset`, `py-region-loose`. */
const isSpacingStep = (value: string): boolean =>
  /^(tight|item|group|section|inset|region-(tight|default|loose|generous|spacious))$/.test(value)

/** `gap-wu-6`, `text-wu-14/12`: the widget-unit utilities of `@atom63/ui-react/widgets/tailwind.css`. */
const isWidgetUnit = (value: string): boolean => /^wu-\d/.test(value)

/** The stacking layers: `z-modal`, `z-toast`. */
const isLayer = (value: string): boolean =>
  /^(raised|sticky|overlay|modal|chrome|popover|tooltip|toast|max)$/.test(value)

/*
 * tailwind-merge knows Tailwind's own names only. It read `text-footnote` as a colour, so merging it
 * with `text-muted-foreground` silently dropped one of the two, and it kept both `p-4` and `p-inset`.
 * The groups are added by hand because extendTailwindMerge brings a config merger into every bundle.
 * cn.test.ts reads the stylesheets and fails when a name there is missing here.
 */
const twMerge = createTailwindMerge(getDefaultConfig, config => {
  const { classGroups, theme } = config
  return {
    ...config,
    theme: {
      ...theme,
      text: [...theme.text, isTypeRole, isWidgetUnit],
      spacing: [...theme.spacing, isSpacingStep, isWidgetUnit],
      radius: [...theme.radius, 'pill', isWidgetUnit],
    },
    classGroups: {
      ...classGroups,
      duration: [
        ...classGroups.duration,
        { duration: ['instant', 'fast', 'normal', 'slow', 'overlay'] },
      ],
      ease: [...classGroups.ease, { ease: ['standard', 'emphasized', 'overlay'] }],
      shadow: [...classGroups.shadow, { shadow: [{ elevation: ['1', '2', '3', '4'] }] }],
      z: [...classGroups.z, { z: [isLayer] }],
    },
  }
})

/**
 * Joins class names (the `clsx` input shapes) and lets the later of two conflicting Tailwind
 * utilities win. It knows the design system's own utilities (`text-footnote`, `p-inset`,
 * `z-modal`), which a plain `twMerge` does not: use this one in an app.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
