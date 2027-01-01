import {
  Button,
  CopyButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  ScrollArea,
} from '@atom63/ui-react'
import {
  BRAND_OPTIONS,
  FONT_OPTIONS,
  MODE_OPTIONS,
  RADIUS_OPTIONS,
  resolveTheme,
  THEME_OPTIONS,
  applyPersonalization,
  type PersonalizationState,
} from '@atom63/ui-react/theme'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { flushSync } from 'react-dom'
import { useId, useState } from 'react'
import { DEFAULT_SITE_APPEARANCE, useSiteAppearance } from '../appearance/site-appearance'

type Axis = 'theme' | 'brand' | 'radius' | 'font' | 'mode'

type Line = {
  attribute: string
  axis: Axis
  label: string
  options: ReadonlyArray<{ id: string; name: string }>
}

/** The axes the landing page lets a visitor edit, in the order the snippet lists them. */
const LINES: readonly Line[] = [
  { attribute: 'data-a63-theme', axis: 'theme', label: 'Theme', options: THEME_OPTIONS },
  {
    attribute: 'data-a63-brand',
    axis: 'brand',
    label: 'Brand colour',
    options: BRAND_OPTIONS.filter(option => option.id !== 'auto'),
  },
  { attribute: 'data-a63-radius', axis: 'radius', label: 'Radius', options: RADIUS_OPTIONS },
  { attribute: 'data-a63-font', axis: 'font', label: 'Font', options: FONT_OPTIONS },
  { attribute: 'data-a63-mode', axis: 'mode', label: 'Mode', options: MODE_OPTIONS },
]

const DEFAULT_MODE = 'dark'

/** The code shows what is stamped: an attribute takes a theme's name, never `system`. */
const attributeValue = (state: PersonalizationState, axis: Axis): string =>
  axis === 'theme' ? resolveTheme(state) : state[axis]

function snippet(state: PersonalizationState): string {
  const lines = LINES.map(
    ({ attribute, axis }) => `  ${attribute}="${attributeValue(state, axis)}"`
  )
  return `<html\n${lines.join('\n')}\n>`
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Cross-fade the whole page between the old appearance and the new one. The
 * same fade runs in both directions, and reduced motion swaps instantly.
 */
function withPageTransition(change: () => void) {
  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    change()
    return
  }
  document.startViewTransition(() => {
    flushSync(change)
  })
}

/**
 * The root element's appearance attributes as editable code. Each value is a
 * menu; picking one restyles this page and every page after it, because the
 * attributes are the same ones the site itself runs on.
 */
export function ThemeCode() {
  const { controller, hydrated } = useSiteAppearance()
  const titleId = useId()
  const hintId = useId()
  // Prerendered markup shows the defaults; the stored choice appears after hydration.
  const state: PersonalizationState = hydrated
    ? controller.state
    : { ...DEFAULT_SITE_APPEARANCE, mode: DEFAULT_MODE }
  const isDefault =
    LINES.every(({ axis }) => axis === 'mode' || state[axis] === DEFAULT_SITE_APPEARANCE[axis]) &&
    state.mode === DEFAULT_MODE

  const choose = (axis: Axis, value: string) => {
    if (attributeValue(state, axis) === value) return
    const next = { ...state, [axis]: value }
    withPageTransition(() => {
      applyPersonalization(next)
      controller.update({ [axis]: value })
    })
  }

  const reset = () => {
    const next: PersonalizationState = { ...DEFAULT_SITE_APPEARANCE, mode: DEFAULT_MODE }
    withPageTransition(() => {
      applyPersonalization(next)
      controller.update(next)
    })
  }

  return (
    <figure
      aria-describedby={hintId}
      aria-labelledby={titleId}
      className="landing-theme-code m-0 flex w-full min-w-0 flex-col overflow-hidden rounded-xl bg-muted text-start"
    >
      <figcaption className="flex items-center gap-2 py-1 ps-4 pe-1">
        <span className="flex-1 font-mono text-xs text-muted-foreground" id={titleId}>
          index.html
        </span>
        <Button
          className={isDefault ? 'invisible' : undefined}
          onClick={reset}
          size="sm"
          tone="muted"
          type="button"
          variant="ghost"
        >
          <RotateCcw aria-hidden />
          Reset
        </Button>
        <CopyButton aria-label="Copy the attributes" value={snippet(state)} />
      </figcaption>
      <ScrollArea orientation="horizontal">
        <pre className="m-0 px-4 pt-1 pb-4 font-mono text-sm leading-7">
          <code>
            <span className="text-muted-foreground">&lt;html</span>
            {LINES.map(line => (
              <span className="block ps-4" key={line.axis}>
                <span className="text-muted-foreground">{line.attribute}=</span>
                <ValueMenu
                  line={line}
                  onChoose={value => choose(line.axis, value)}
                  value={attributeValue(state, line.axis)}
                />
              </span>
            ))}
            <span className="text-muted-foreground">&gt;</span>
          </code>
        </pre>
      </ScrollArea>
      <p className="m-0 px-4 pb-4 text-sm text-muted-foreground" id={hintId}>
        Change a value. This page and the rest of the site follow, because they run on the same
        attributes.
      </p>
    </figure>
  )
}

function ValueMenu({
  line,
  onChoose,
  value,
}: {
  line: Line
  onChoose: (value: string) => void
  value: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <DropdownMenu onOpenChange={setOpen} open={open}>
      <DropdownMenuTrigger
        aria-label={`${line.label}: ${value}. Change`}
        className="landing-theme-code-value inline-flex items-center gap-1 rounded-xs text-(--a63-text-accent) hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span>
          &quot;<span className="underline decoration-dotted underline-offset-4">{value}</span>
          &quot;
        </span>
        {line.axis === 'brand' ? (
          <span aria-hidden className="inline-block size-2.5 rounded-full bg-primary" />
        ) : null}
        <ChevronDown aria-hidden className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>{line.label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          onValueChange={next => {
            setOpen(false)
            onChoose(String(next))
          }}
          value={value}
        >
          {line.options.map(option => (
            <DropdownMenuRadioItem key={option.id} value={option.id}>
              {option.id === option.name ? option.id : `${option.id} · ${option.name}`}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
