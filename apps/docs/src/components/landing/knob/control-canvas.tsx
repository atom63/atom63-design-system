import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KnobLook } from './looks'
import type { ControlState, drawControl } from './scene'

type Draw = typeof drawControl

let scene: Promise<Draw> | undefined
let drawModel: Draw | undefined

/** The model and three.js, asked for once and only after the page is up. */
function loadScene(): Promise<Draw> {
  scene ??= import('./scene').then(module => {
    drawModel = module.drawControl
    return module.drawControl
  })
  return scene
}

/** Draws a control's model on its canvas. `redraw` is for the frames between renders. */
export function useControlCanvas(
  look: KnobLook,
  /** Anything else that changes the picture, such as the mode, which sets the ink of Terminal. */
  appearance: string,
  state: () => ControlState
): { canvas: RefObject<HTMLCanvasElement | null>; drawn: boolean; redraw: () => void } {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const latest = useRef({ look, state })
  latest.current = { look, state }

  const redraw = useCallback(() => {
    const element = canvas.current
    if (!element || !drawModel) return
    const { look: current, state: read } = latest.current
    if (drawModel(element, current, read(), getComputedStyle(element).color)) setDrawn(true)
  }, [])

  useLayoutEffect(redraw, [appearance, look, redraw])

  useEffect(() => {
    let live = true
    const draw = () => {
      if (live) redraw()
    }
    // A failed load (offline, an old tab after a deploy) leaves the picture in place.
    void loadScene().then(draw, () => {})
    // Terminal is set in Geist Mono.
    void document.fonts.load('600 12px "Geist Mono"').then(draw, () => {})
    const observer = new ResizeObserver(draw)
    if (canvas.current) observer.observe(canvas.current)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [redraw])

  return { canvas, drawn, redraw }
}

/** The canvas over its picture. The picture goes once the model is drawn, in the same place. */
export function ControlPicture({
  canvas,
  drawn,
  look,
  poster,
}: {
  canvas: RefObject<HTMLCanvasElement | null>
  drawn: boolean
  look: KnobLook
  poster: string
}) {
  return (
    <>
      {!drawn && (
        // Terminal's picture is a stencil, so it takes the ink of the page like the model does.
        <span
          aria-hidden
          className="landing-poster"
          data-stencil={look === 'terminal' || undefined}
          style={{ '--poster': `url(${poster})` } as React.CSSProperties}
        />
      )}
      <canvas aria-hidden data-drawn={drawn || undefined} ref={canvas} />
    </>
  )
}
