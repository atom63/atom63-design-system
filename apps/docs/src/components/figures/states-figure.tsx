import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { type FigureBinding, stateTarget } from '../../lib/figure-selectors'
import { enableForcedStates, forceState } from '../../lib/forced-states'

/**
 * One state, drawn: the sample with the state on it. `data-state-drawn` says whether an element
 * answers to the binding's selector for the state; the docs' browser check fails on `false`.
 */
export function StateStage({
  binding,
  children,
  name,
}: {
  binding: FigureBinding
  children: ReactNode
  name: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState<boolean | null>(null)

  useLayoutEffect(() => {
    const stage = ref.current
    const target = stateTarget(binding, name)
    if (!stage || !target) return
    enableForcedStates()
    const apply = () => {
      const element =
        stage.querySelector('[data-figure-target]') ?? stage.querySelector(target.on.join(', '))
      if (element) for (const pseudo of target.pseudo) forceState(element, pseudo, stage)
      setDrawn(stage.querySelector(target.matches.join(', ')) !== null)
    }
    apply()
    // A popup mounts a moment after its trigger.
    const observer = new MutationObserver(apply)
    observer.observe(stage, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [binding, name])

  return (
    <div
      className="docs-figure-stage docs-state-stage"
      data-state-drawn={drawn ?? undefined}
      data-state-stage={name}
      inert
      ref={ref}
    >
      {children}
    </div>
  )
}
