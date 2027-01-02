import type { OsSystem, ThemeId } from '@atom63/ui-react/theme'
import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react'
import { HABITS } from '../habits'
import { ControlPicture, useControlCanvas } from './control-canvas'
import { switchPoster } from './looks'
import { useSpring } from './spring'

const SPRING = {
  damping: 34,
  rest: { distance: 0.003, speed: 0.05 },
  stiffness: 900,
  stop: { bounce: 0.22, max: 1, min: -1 },
}

/** The homepage's Habits control: slide it, press it, or use the arrow keys. */
export function HabitsSwitch({
  appearance,
  label,
  look,
  note,
  onChange,
  os,
}: {
  appearance: string
  /** Shown under it. Without one the name is for a screen reader only. */
  label?: string
  look: ThemeId
  note: string
  onChange: (os: OsSystem) => void
  os: OsSystem
}) {
  const isOn = os === 'windows'
  const held = useRef<{ from: number; moved: boolean; reach: number; x: number } | null>(null)
  const end = isOn ? 1 : -1

  const { canvas, drawn, redraw } = useControlCanvas(look, appearance, () => ({
    control: 'switch',
    value: spring.at(),
  }))
  const spring = useSpring(end, SPRING, redraw)

  useEffect(() => {
    if (!held.current) spring.to(end)
  }, [end, spring])

  const choose = (on: boolean) => {
    if (on !== isOn) onChange(on ? 'windows' : 'macos')
  }

  const onPointerMove = (event: PointerEvent) => {
    const grip = held.current
    if (!grip) return
    const distance = event.clientX - grip.x
    if (Math.abs(distance) > 4) grip.moved = true
    if (grip.moved) spring.to(Math.max(-1, Math.min(1, grip.from + distance / grip.reach)))
  }

  const onPointerUp = (event: PointerEvent) => {
    const grip = held.current
    held.current = null
    if (!grip) return
    const on = grip.moved ? grip.from + (event.clientX - grip.x) / grip.reach > 0 : !isOn
    spring.to(on ? 1 : -1)
    choose(on)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ' ': !isOn,
      ArrowLeft: false,
      ArrowRight: true,
      Enter: !isOn,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    choose(next)
  }

  return (
    <div className="landing-control landing-habits">
      <div
        aria-checked={isOn}
        aria-label="Windows habits"
        className="landing-throw"
        onKeyDown={onKeyDown}
        onPointerCancel={() => {
          held.current = null
          spring.to(end)
        }}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          held.current = {
            from: spring.at(),
            moved: false,
            reach: event.currentTarget.clientWidth * 0.175,
            x: event.clientX,
          }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        role="switch"
        tabIndex={0}
      >
        <ControlPicture
          canvas={canvas}
          drawn={drawn}
          look={look}
          poster={switchPoster(look, isOn)}
        />
      </div>
      <div aria-hidden className="landing-ends" data-on={isOn || undefined}>
        {HABITS.map(({ id, name }) => (
          <button
            data-on={id === os || undefined}
            key={id}
            onClick={() => onChange(id)}
            tabIndex={-1}
            type="button"
          >
            {name}
          </button>
        ))}
      </div>
      {label && <p className="landing-control-label">{label}</p>}
      <p className="landing-control-note">{note}</p>
    </div>
  )
}
