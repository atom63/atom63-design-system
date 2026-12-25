import { Button, toast, Toaster } from '@atom63/ui-react'
import { type ComponentProps, useEffect, useId } from 'react'

export default function ToasterDemo(props: ComponentProps<typeof Toaster>) {
  const id = useId()

  useEffect(() => {
    archive(id)
  }, [id])

  return (
    <>
      <Button onClick={() => archive(id)} variant="outline">
        Archive invoices
      </Button>
      <Toaster id={id} position="bottom-center" {...props} />
    </>
  )
}

function archive(toasterId: string) {
  toast.success('3 invoices archived', {
    action: { label: 'Undo', onClick: () => {} },
    description: 'They stay searchable for a year.',
    id: `${toasterId}-archived`,
    toasterId,
  })
}
