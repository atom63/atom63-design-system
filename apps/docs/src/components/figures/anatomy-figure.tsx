import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { bindingPartSelectors, type FigureBinding } from '../../lib/figure-selectors'
import { layoutPins, type PartBox, PIN_SIZE, pinColumns, pinsHeight } from './anatomy-layout'
import { demoComponent, ShownDemo } from './demo'
import type { LoadedFigures } from './figure-data'
import type { ComponentFigures } from './figure-types'

function partSelectors(
  slug: string,
  part: string,
  binding: FigureBinding,
  overrides: ComponentFigures['parts']
): string[] {
  const override = overrides?.[part]
  if (override === null) return []
  if (override) return [override]
  const slot = part === 'root' ? slug : `${slug}-${part}`
  return [...bindingPartSelectors(binding, part), `[data-slot="${slot}"]`]
}

/** The first visible element a part's selectors find, the closest selector first. */
function findPart(stage: Element, selectors: readonly string[]): Element | null {
  for (const selector of selectors) {
    for (const element of stage.querySelectorAll(selector)) {
      const box = element.getBoundingClientRect()
      // A rule or a grid line has no thickness of its own.
      if (box.width > 0 || box.height > 0) return element
    }
  }
  return null
}

type Measured = { boxes: PartBox[]; height: number; width: number }

export function AnatomyFigure({
  active,
  loaded,
  numbers,
  onActiveChange,
  slug,
}: {
  active: string | null
  loaded: LoadedFigures
  numbers: ReadonlyMap<string, number>
  onActiveChange: (part: string | null) => void
  slug: string
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = useState<Measured>({ boxes: [], height: 0, width: 0 })

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const origin = stage.getBoundingClientRect()
      const boxes = [...numbers].flatMap(([name, number]): PartBox[] => {
        const selectors = partSelectors(slug, name, loaded.binding, loaded.figures.parts)
        const box = findPart(stage, selectors)?.getBoundingClientRect()
        if (!box) return []
        return [
          {
            height: box.height,
            left: box.left - origin.left,
            name,
            number,
            top: box.top - origin.top,
            width: box.width,
          },
        ]
      })
      const next = { boxes, height: origin.height, width: origin.width }
      setMeasured(current => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    // A popup mounts, and an image or a font arrives, after the first measure.
    const mutate = new MutationObserver(measure)
    const sample = stage.querySelector('[data-figure-sample]')
    if (sample) {
      mutate.observe(sample, { attributes: true, childList: true, subtree: true })
      resize.observe(sample)
    }
    void document.fonts?.ready.then(measure)
    // A popup is measured first where its entry starts, so read it again where it lands.
    stage.addEventListener('transitionend', measure)
    stage.addEventListener('animationend', measure)
    return () => {
      stage.removeEventListener('transitionend', measure)
      stage.removeEventListener('animationend', measure)
      resize.disconnect()
      mutate.disconnect()
    }
  }, [loaded, numbers, slug])

  const pins = useMemo(() => layoutPins(measured.boxes, measured), [measured])
  const columns = pinColumns(measured.boxes, measured.width)

  const Demo = demoComponent(slug)
  const activeBox = measured.boxes.find(box => box.name === active)
  const missing = [...numbers.keys()].filter(part => !measured.boxes.some(box => box.name === part))

  return (
    <div
      className="docs-figure-stage docs-anatomy-stage not-mdx"
      data-anatomy-missing={missing.join(' ')}
      data-anatomy-figure=""
      ref={stageRef}
      style={{ '--docs-anatomy-pins': `${pinsHeight(measured.boxes.length)}px` } as CSSProperties}
    >
      <div
        className="docs-anatomy-sample"
        data-figure-sample=""
        data-zoom={loaded.figures.anatomyZoom}
        inert
      >
        {loaded.figures.anatomy ??
          (Demo ? <ShownDemo Demo={Demo} open={loaded.figures.open} still /> : loaded.figures.base)}
      </div>
      <svg aria-hidden className="docs-anatomy-leaders">
        {pins.map(pin => {
          const x = columns[pin.side] + (pin.side === 'left' ? PIN_SIZE / 2 : -PIN_SIZE / 2)
          return (
            <g data-active={pin.name === active || undefined} key={pin.name}>
              <line x1={x} x2={pin.anchor.x} y1={pin.y} y2={pin.anchor.y} />
              <circle cx={pin.anchor.x} cy={pin.anchor.y} r={2.5} />
            </g>
          )
        })}
        {activeBox ? (
          <rect
            height={activeBox.height + 4}
            width={activeBox.width + 4}
            x={activeBox.left - 2}
            y={activeBox.top - 2}
          />
        ) : null}
      </svg>
      {pins.map(pin => (
        <span
          aria-hidden
          className="docs-anatomy-pin"
          data-active={pin.name === active || undefined}
          key={pin.name}
          onPointerEnter={() => onActiveChange(pin.name)}
          onPointerLeave={() => onActiveChange(null)}
          style={
            {
              '--docs-pin-x': `${columns[pin.side]}px`,
              '--docs-pin-y': `${pin.y}px`,
            } as CSSProperties
          }
        >
          {pin.number}
        </span>
      ))}
    </div>
  )
}
