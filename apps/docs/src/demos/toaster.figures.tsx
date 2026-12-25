import { toast, Toaster } from '@atom63/ui-react'
import { useEffect, useId } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

function Notice({ full }: { full?: boolean }) {
  const toasterId = useId()
  useEffect(() => {
    toast.success('3 invoices archived', {
      duration: Infinity,
      id: toasterId,
      toasterId,
      ...(full && {
        action: { label: 'Undo', onClick: () => {} },
        cancel: { label: 'Keep', onClick: () => {} },
        closeButton: true,
        description: 'They stay searchable for a year.',
      }),
    })
    return () => {
      toast.dismiss(toasterId)
    }
  }, [full, toasterId])
  return (
    <Toaster containerAriaLabel={`Example ${toasterId}`} id={toasterId} position="bottom-center" />
  )
}

const NOTICE = (
  <OpenStage height={112}>
    <Notice />
  </OpenStage>
)

export const figures: ComponentFigures = {
  anatomy: (
    <OpenStage height={144}>
      <Notice full />
    </OpenStage>
  ),
  base: NOTICE,
  open: { height: 288, props: { duration: Infinity } },
  // The region is a fixed list whose toasts are out of its flow, so it has no height.
  parts: { root: null },
  stateLayout: 'wide',
  states: {
    dismissing: null,
    'reduced-motion': null,
    visible: NOTICE,
  },
}
