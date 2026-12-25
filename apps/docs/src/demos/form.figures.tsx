import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@atom63/ui-react'
import { useForm } from 'react-hook-form'
import type { ComponentFigures } from '../components/figures/figure-types'

const TAKEN = { address: { message: 'Someone already has this address.', type: 'manual' } }

function Workspace({ taken }: { taken?: boolean }) {
  const form = useForm({
    defaultValues: { address: taken ? 'studio' : 'mina-studio' },
    errors: taken ? TAKEN : undefined,
  })
  return (
    <Form {...form}>
      <form className="w-full max-w-xs">
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Workspace address</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Letters, numbers and dashes.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Workspace taken />,
  base: <Workspace />,
  parts: { control: '[data-slot="input-control"]', root: 'form' },
  stateLayout: 'pair',
  states: { invalid: <Workspace taken /> },
}
