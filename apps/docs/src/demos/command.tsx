import {
  Button,
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandShortcut,
  Kbd,
} from '@atom63/ui-react'
import { CalendarDays, FilePlus, type LucideIcon, UserPlus, Users } from 'lucide-react'
import type { ComponentProps } from 'react'

type Action = { icon: LucideIcon; shortcut: string; value: string }
type Group = { items: Action[]; label: string }

const GROUPS: Group[] = [
  {
    items: [
      { icon: FilePlus, shortcut: '⌘N', value: 'New invoice' },
      { icon: UserPlus, shortcut: '⌘⇧N', value: 'Add a client' },
    ],
    label: 'Actions',
  },
  {
    items: [
      { icon: Users, shortcut: 'G C', value: 'Clients' },
      { icon: CalendarDays, shortcut: 'G S', value: 'Schedule' },
    ],
    label: 'Go to',
  },
]

export default function CommandDemo(props: ComponentProps<typeof CommandDialog>) {
  return (
    <CommandDialog {...props}>
      <CommandDialogTrigger
        render={
          <Button variant="outline">
            Search <Kbd>⌘K</Kbd>
          </Button>
        }
      />
      <CommandDialogPopup>
        <Command items={GROUPS}>
          <CommandInput placeholder="Type a command or search" />
          <CommandPanel>
            <CommandEmpty>Nothing matches.</CommandEmpty>
            <CommandList>
              {({ items, label }: Group) => (
                <CommandGroup items={items} key={label}>
                  <CommandGroupLabel>{label}</CommandGroupLabel>
                  <CommandCollection>
                    {({ icon: Icon, shortcut, value }: Action) => (
                      <CommandItem key={value} value={value}>
                        <Icon aria-hidden className="size-4" />
                        <span className="min-w-0 flex-1 truncate">{value}</span>
                        <CommandShortcut>{shortcut}</CommandShortcut>
                      </CommandItem>
                    )}
                  </CommandCollection>
                </CommandGroup>
              )}
            </CommandList>
          </CommandPanel>
          <CommandFooter>
            <span className="flex items-center gap-item">
              <Kbd>↑↓</Kbd> Move
            </span>
            <span className="flex items-center gap-item">
              <Kbd>↵</Kbd> Run
            </span>
          </CommandFooter>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  )
}
