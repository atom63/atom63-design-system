import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { FORCE_ATTRIBUTE, type FigureBinding, stateTarget } from '../../lib/figure-selectors'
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
      const chosen = stage.querySelector('[data-figure-target]')
      const element = chosen ?? stage.querySelector(target.on.join(', '))
      if (element) for (const pseudo of target.pseudo) forceState(element, pseudo, stage)
      // The state may belong to a component inside (the Input of a Combobox), which this binding
      // does not name: the sample says so with `data-figure-target="composed"`.
      const composed =
        chosen?.getAttribute('data-figure-target') === 'composed' && target.pseudo.length > 0
      setDrawn(composed || stage.querySelector(target.matches.join(', ')) !== null)
    }
    apply()
    // A popup mounts a moment after its trigger, and some states set an attribute later still.
    const observer = new MutationObserver(records => {
      if (records.some(record => record.attributeName !== FORCE_ATTRIBUTE)) apply()
    })
    observer.observe(stage, { attributes: true, childList: true, subtree: true })
    return () => observer.disconnect()
  }, [binding, name])

  return (
    <div
      className="docs-figure-stage docs-state-stage not-mdx"
      data-state-drawn={drawn ?? undefined}
      data-state-stage={name}
      inert
      ref={ref}
    >
      {children}
    </div>
  )
}
