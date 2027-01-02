import type { ThemeId } from '@atom63/ui-react/theme'
import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../turn'
import { ControlPicture, useControlCanvas } from './control-canvas'
import { KNOB_MATERIALS, KNOB_STEP, knobAngle, LOOKS, knobPoster } from './looks'
import { useSpring } from './spring'

const SPRING = { damping: 30, rest: { distance: 0.05, speed: 1 }, stiffness: 620 }

interface Turn {
  from: number
  last: number
  moved: boolean
  sum: number
}

/** The homepage's Look control: drag around it, press it for the next look, or use the arrow keys. */
export function LookKnob({
  appearance,
  look,
  onChange,
}: {
  appearance: string
  look: ThemeId
  onChange: (look: ThemeId) => void
}) {
  const count = LOOKS.length
  const index = Math.max(
    0,
    LOOKS.findIndex(({ id }) => id === look)
  )
  const dial = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const held = useRef<Turn | null>(null)
  const current = useRef(index)
  current.current = index

  const { canvas, drawn, redraw } = useControlCanvas(look, appearance, () => ({
    control: 'knob',
    value: spring.at(),
  }))
  const spring = useSpring(knobAngle(index), SPRING, redraw)

  useEffect(() => {
    if (!held.current) spring.to(knobAngle(index))
  }, [index, spring])

  // The names run under a mark, like the scale of a tuner.
  const isPlaced = useRef(false)
  useEffect(() => {
    const scale = band.current
    const name = scale?.children[index]
    if (!scale || !(name instanceof HTMLElement)) return
    const place = (behavior: ScrollBehavior) =>
      scale.scrollTo({
        behavior,
        left: name.offsetLeft + name.offsetWidth / 2 - scale.clientWidth / 2,
      })
    place(isPlaced.current && !prefersReducedMotion() ? 'smooth' : 'instant')
    isPlaced.current = true
    scale.dataset.placed = ''
    const observer = new ResizeObserver(() => place('instant'))
    observer.observe(name)
    observer.observe(scale)
    return () => observer.disconnect()
  }, [index, look])

  const choose = (next: number) => {
    const option = LOOKS[Math.min(count - 1, Math.max(0, next))]
    if (option && option.id !== look) onChange(option.id)
  }

  /** The angle of the pointer around the knob, in degrees from the top. */
  const angleOf = (event: PointerEvent) => {
    const box = dial.current?.getBoundingClientRect()
    if (!box) return 0
    // The knob is seen from a little below, so its middle is above the middle of its box.
    return (
      (Math.atan2(
        event.clientX - box.x - box.width / 2,
        box.y + box.height * 0.46 - event.clientY
      ) *
        180) /
      Math.PI
    )
  }

  const onPointerMove = (event: PointerEvent) => {
    const grip = held.current
    if (!grip) return
    const angle = angleOf(event)
    let delta = angle - grip.last
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    grip.last = angle
    grip.sum += delta
    if (Math.abs(grip.sum) > 4) grip.moved = true
    const position = Math.min(count - 0.6, Math.max(-0.4, grip.from + grip.sum / KNOB_STEP))
    const nearest = Math.round(position)
    const away = position - nearest
    // It clings to each look and gives way halfway to the next.
    spring.to(knobAngle(nearest + Math.sign(away) * 0.5 * (Math.abs(away) * 2) ** 2.6))
    choose(nearest)
  }

  const release = () => {
    held.current = null
    spring.to(knobAngle(current.current))
  }

  const onPointerUp = () => {
    const grip = held.current
    if (!grip) return
    release()
    if (!grip.moved) choose(index === count - 1 ? 0 : index + 1)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowDown: index - 1,
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      End: count - 1,
      Home: 0,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    choose(next)
  }

  return (
    <div className="landing-control landing-look">
      <div
        aria-label="Look"
        aria-valuemax={count}
        aria-valuemin={1}
        aria-valuenow={index + 1}
        aria-valuetext={LOOKS[index]?.name}
        className="landing-dial"
        onKeyDown={onKeyDown}
        onPointerCancel={release}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          held.current = { from: index, last: angleOf(event), moved: false, sum: 0 }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={dial}
        role="slider"
        tabIndex={0}
      >
        <ControlPicture canvas={canvas} drawn={drawn} look={look} poster={knobPoster(look)} />
      </div>
      <div aria-hidden className="landing-scale">
        <div className="landing-scale-names scrollbar-none overflow-x-auto" ref={band}>
          {LOOKS.map(({ id, name }) => (
            <button
              data-on={id === look || undefined}
              key={id}
              onClick={() => onChange(id)}
              tabIndex={-1}
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="landing-control-label">Look</p>
      <p className="landing-control-note">{KNOB_MATERIALS[look]}. Nothing moves.</p>
    </div>
  )
}
