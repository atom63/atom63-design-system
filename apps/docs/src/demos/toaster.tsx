import { Button, toast, Toaster } from '@atom63/ui-react'
import { type ComponentProps, useState } from 'react'

const INVOICES = [
  { client: 'Atelier Nord', total: '€2,475' },
  { client: 'Casa Verde', total: '€1,840' },
  { client: 'Porto Prints', total: '€310' },
]

export default function ToasterDemo(props: ComponentProps<typeof Toaster>) {
  const [archived, setArchived] = useState<string[]>([])

  function archive(client: string) {
    setArchived(clients => [...clients, client])
    toast.success(`${client} archived`, {
      action: {
        label: 'Undo',
        onClick: () => setArchived(clients => clients.filter(name => name !== client)),
      },
      description: 'It stays searchable for a year.',
    })
  }

  return (
    <>
      <ul className="m-0 grid w-full max-w-sm list-none grid-cols-1 divide-y divide-border p-0 text-sm">
        {INVOICES.filter(({ client }) => !archived.includes(client)).map(({ client, total }) => (
          <li className="flex items-center gap-group py-item" key={client}>
            <span className="flex-1 font-medium text-foreground">{client}</span>
            <span className="text-muted-foreground tabular-nums">{total}</span>
            <Button onClick={() => archive(client)} size="sm" variant="outline">
              Archive
            </Button>
          </li>
        ))}
      </ul>
      <Toaster position="bottom-center" {...props} />
    </>
  )
}
