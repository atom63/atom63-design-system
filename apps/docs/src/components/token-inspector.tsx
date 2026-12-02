import { Switch } from '@atom63/ui-react'
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { ComponentTokens, InspectKind } from 'virtual:atom63-component-tokens'

/** One computed property of the inspected part and the tokens that resolve to its value. */
type Match = { label: string; tokens: string[]; value: string; swatch: boolean }

type Inspection = {
  /** The part's `data-slot`, or its tag when it has none. */
  part: string
  matches: Match[]
}

type Box = { block: number; height: number; inline: number; width: number }

type Probe = {
  kind: InspectKind
  property: string
  label: string
  swatch?: boolean
  /** For sizes, the words a token's name must contain, so a 16px gap is not read as a 16px icon. */
  names?: string[]
}

/** The computed properties a part is read from, with the token kind each one is matched against. */
const PROBES: Probe[] = [
  { kind: 'color', label: 'Background', property: 'background-color', swatch: true },
  { kind: 'color', label: 'Text', property: 'color', swatch: true },
  { kind: 'color', label: 'Border', property: 'border-top-color', swatch: true },
  { kind: 'radius', label: 'Radius', property: 'border-top-left-radius' },
  { kind: 'size', label: 'Height', names: ['height', 'min-size'], property: 'height' },
  {
    kind: 'size',
    label: 'Padding',
    names: ['padding', 'space', 'inset'],
    property: 'padding-inline-start',
  },
  { kind: 'size', label: 'Gap', names: ['gap', 'space'], property: 'column-gap' },
  {
    kind: 'size',
    label: 'Border width',
    names: ['border-width'],
    property: 'border-top-width',
  },
  { kind: 'font-size', label: 'Font size', property: 'font-size' },
  { kind: 'font-weight', label: 'Font weight', property: 'font-weight' },
  { kind: 'line-height', label: 'Line height', property: 'line-height' },
  { kind: 'shadow', label: 'Shadow', property: 'box-shadow' },
]

/** Where each token kind is written on a probe so the browser resolves it to a comparable value. */
const RESOLVE_PROPERTY: Record<InspectKind, string> = {
  color: 'color',
  'font-family': 'font-family',
  'font-size': 'font-size',
  'font-weight': 'font-weight',
  'line-height': 'line-height',
  radius: 'border-top-left-radius',
  shadow: 'box-shadow',
  size: 'width',
}

/** Values that every part has, so a token resolving to them says nothing about this part. */
const EMPTY_VALUES = new Set([
  '',
  '0px',
  'none',
  'normal',
  'auto',
  'rgba(0, 0, 0, 0)',
  'transparent',
])

/**
 * A token that does not hold a value of its kind (a texture string read as a
 * colour) makes the probe inherit instead. The probes' container sets values
 * no token holds, so an inherited value is recognised and dropped.
 */
const SENTINELS = {
  color: 'rgb(1, 2, 3)',
  'font-family': 'a63-token-inspector-sentinel',
  'font-size': '1.23px',
  'font-weight': '123',
  'line-height': '1.37px',
}

const SENTINEL_STYLE = Object.entries(SENTINELS)
  .map(([property, value]) => `${property}:${value};`)
  .join('')

const VOID_ELEMENTS = new Set(['IMG', 'INPUT', 'TEXTAREA', 'SELECT', 'BR', 'HR', 'svg', 'path'])

/**
 * Resolves every candidate token inside the part's own context, so tokens a
 * variant or a theme scopes onto the part resolve as they do there, then keeps
 * the ones whose value equals the part's computed value. All probes go in one
 * batch, so the browser computes styles once.
 */
function inspect(element: Element, recipe: readonly string[], data: ComponentTokens): Inspection {
  const host =
    VOID_ELEMENTS.has(element.tagName) || !(element instanceof HTMLElement)
      ? element.parentElement
      : element
  const style = getComputedStyle(element)
  const part = element.getAttribute('data-slot') ?? element.tagName.toLowerCase()
  if (!host) {
    return { matches: [], part }
  }

  const candidates = [...recipe, ...data.public.filter(token => !recipe.includes(token))]
  const probes = document.createElement('span')
  probes.setAttribute('aria-hidden', 'true')
  probes.style.cssText = `position:absolute;inset-block-start:0;inset-inline-start:0;visibility:hidden;pointer-events:none;contain:strict;width:0;height:0;${SENTINEL_STYLE}`
  const resolved: { node: HTMLSpanElement; token: string; kind: InspectKind }[] = []
  for (const token of candidates) {
    const kind = data.kinds[token]
    if (!kind) continue
    const node = document.createElement('span')
    node.style.cssText = 'position:absolute;display:block;border-style:solid;'
    node.style.setProperty(RESOLVE_PROPERTY[kind], `var(${token})`)
    probes.append(node)
    resolved.push({ kind, node, token })
  }
  host.append(probes)
  const values = resolved.map(({ kind, node, token }) => ({
    kind,
    token,
    value: getComputedStyle(node).getPropertyValue(RESOLVE_PROPERTY[kind]),
  }))
  probes.remove()
  const sentinels = new Set(Object.values(SENTINELS))

  const hasBorder = Number.parseFloat(style.getPropertyValue('border-top-width')) > 0
  const matches: Match[] = []
  for (const probe of PROBES) {
    if (probe.property === 'border-top-color' && !hasBorder) continue
    const value = style.getPropertyValue(probe.property)
    if (EMPTY_VALUES.has(value)) continue
    const equal = values.filter(
      candidate =>
        candidate.kind === probe.kind &&
        candidate.value === value &&
        !sentinels.has(candidate.value) &&
        (!probe.names || probe.names.some(name => candidate.token.includes(name)))
    )
    const fromRecipe = equal.filter(candidate => recipe.includes(candidate.token))
    const tokens = (fromRecipe.length > 0 ? fromRecipe : equal).map(candidate => candidate.token)
    if (tokens.length > 0) {
      matches.push({ label: probe.label, swatch: Boolean(probe.swatch), tokens, value })
    }
  }
  return { matches, part }
}

/** The preview panel and the docs' own layout wrappers inside it carry no component tokens. */
function isLayoutWrapper(target: Element, stage: Element): boolean {
  return (
    target === stage ||
    target.parentElement === stage ||
    target.hasAttribute('data-preview-profile') ||
    target.hasAttribute('data-component-preview-stage') ||
    target.parentElement?.hasAttribute('data-component-preview-stage') === true
  )
}

/**
 * A label or icon inside a control paints nothing of its own, so pointing at
 * it inspects the nearest part around it that has a fill or a border.
 */
function paintedPart(target: Element, stage: Element): Element {
  let part = target
  while (part.parentElement && !isLayoutWrapper(part.parentElement, stage)) {
    const style = getComputedStyle(part)
    const painted =
      !EMPTY_VALUES.has(style.backgroundColor) ||
      Number.parseFloat(style.borderTopWidth) > 0 ||
      style.boxShadow !== 'none'
    if (painted) break
    part = part.parentElement
  }
  return part
}

/**
 * Wraps a component preview with an "Inspect tokens" switch. While it is on,
 * hovering, tapping or focusing a part of the preview outlines the part and
 * lists the `--a63-*` tokens that paint it: the ones from the component's
 * recipe first, and the public tokens for parts painted by utilities.
 */
export function TokenInspector({ children, slug }: { children: ReactNode; slug: string }) {
  const [enabled, setEnabled] = useState(false)
  const [data, setData] = useState<ComponentTokens | null>(null)
  const [inspection, setInspection] = useState<Inspection | null>(null)
  const [box, setBox] = useState<Box | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const pending = useRef<number | null>(null)
  const panelId = useId()
  const switchId = useId()

  useEffect(() => {
    if (!enabled || data) return
    let cancelled = false
    void import('virtual:atom63-component-tokens').then(module => {
      if (!cancelled) setData(module.default)
    })
    return () => {
      cancelled = true
    }
  }, [data, enabled])

  useEffect(() => {
    if (!enabled) {
      setInspection(null)
      setBox(null)
    }
  }, [enabled])

  useEffect(
    () => () => {
      if (pending.current !== null) cancelAnimationFrame(pending.current)
    },
    []
  )

  const track = useCallback(
    (target: EventTarget | null) => {
      const root = frame.current
      if (!enabled || !data || !root || !(target instanceof Element)) return
      const stage = target.closest('.doc-example-preview')
      if (!stage || !root.contains(stage) || isLayoutWrapper(target, stage)) return
      const part = paintedPart(target, stage)
      if (pending.current !== null) cancelAnimationFrame(pending.current)
      pending.current = requestAnimationFrame(() => {
        pending.current = null
        const outer = root.getBoundingClientRect()
        const rect = part.getBoundingClientRect()
        const rtl = getComputedStyle(root).direction === 'rtl'
        setBox({
          block: rect.top - outer.top,
          height: rect.height,
          inline: rtl ? outer.right - rect.right : rect.left - outer.left,
          width: rect.width,
        })
        setInspection(inspect(part, data.components[slug] ?? [], data))
      })
    },
    [data, enabled, slug]
  )

  return (
    <div
      className="token-inspector my-6 flex flex-col gap-2"
      data-inspecting={enabled ? '' : undefined}
    >
      <div className="flex justify-end">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Switch
            aria-controls={panelId}
            checked={enabled}
            id={switchId}
            onCheckedChange={setEnabled}
            size="sm"
          />
          <label htmlFor={switchId}>Inspect tokens</label>
        </div>
      </div>
      <div
        className="relative"
        onFocusCapture={event => track(event.target)}
        onPointerOverCapture={event => track(event.target)}
        ref={frame}
      >
        {children}
        <div
          aria-hidden
          className="token-inspector-outline pointer-events-none absolute rounded-xs"
          data-visible={enabled && box ? '' : undefined}
          style={
            box
              ? {
                  blockSize: box.height,
                  insetBlockStart: box.block,
                  insetInlineStart: box.inline,
                  inlineSize: box.width,
                }
              : undefined
          }
        />
      </div>
      <div className="token-inspector-panel" data-open={enabled ? '' : undefined} id={panelId}>
        <div className="min-h-0 overflow-hidden">
          <div aria-live="polite" className="rounded-xl bg-muted px-4 py-3 text-sm">
            <InspectionResult data={data} inspection={inspection} />
          </div>
        </div>
      </div>
    </div>
  )
}

function InspectionResult({
  data,
  inspection,
}: {
  data: ComponentTokens | null
  inspection: Inspection | null
}) {
  if (!data) {
    return <p className="m-0 text-muted-foreground">Loading tokens…</p>
  }
  if (!inspection) {
    return (
      <p className="m-0 text-muted-foreground">
        Hover, tap or focus a part of the preview to see the tokens that paint it.
      </p>
    )
  }
  return (
    <>
      <p className="m-0 mb-2 text-xs text-muted-foreground">
        <code className="font-mono text-foreground">{inspection.part}</code>
      </p>
      {inspection.matches.length === 0 ? (
        <p className="m-0 text-muted-foreground">
          No token resolves to this part&apos;s values; it takes its look from the parts around it.
        </p>
      ) : (
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
          {inspection.matches.map(match => (
            <div className="contents" key={match.label}>
              <dt className="text-muted-foreground">{match.label}</dt>
              <dd className="m-0 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                {match.swatch ? (
                  <span
                    aria-hidden
                    className="token-inspector-swatch size-3.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: match.value }}
                  />
                ) : null}
                {match.tokens.slice(0, 3).map(token => (
                  <code className="font-mono text-xs break-all text-foreground" key={token}>
                    {token}
                  </code>
                ))}
                {match.tokens.length > 3 ? (
                  <span className="text-xs text-muted-foreground">
                    +{match.tokens.length - 3} more
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}
