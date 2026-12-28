import {
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
  Kbd,
} from '@atom63/ui-react'
import { FilePlus, UserPlus, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import CommandDemo from './command'

const COMMANDS = [
  { icon: FilePlus, name: 'New invoice', shortcut: '⌘N' },
  { icon: UserPlus, name: 'Add a client', shortcut: '⌘⇧N' },
  { icon: Users, name: 'Open clients', shortcut: 'G C' },
]

function Row({
  disabled,
  highlighted,
  index,
}: {
  disabled?: boolean
  highlighted?: boolean
  index: number
}) {
  const { icon: Icon, name, shortcut } = COMMANDS[index]
  return (
    <CommandItem data-highlighted={highlighted ? '' : undefined} disabled={disabled} value={name}>
      <Icon aria-hidden className="size-4" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <CommandShortcut>{shortcut}</CommandShortcut>
    </CommandItem>
  )
}

function Palette({
  disabled,
  empty,
  highlight = false,
  parts,
}: {
  disabled?: boolean
  empty?: boolean
  highlight?: boolean
  parts?: boolean
}) {
  return (
    <Command
      autoHighlight={false}
      defaultValue={empty ? 'Payroll' : undefined}
      items={empty ? [] : COMMANDS.map(({ name }) => name)}
    >
      <CommandInput
        // eslint-disable-next-line jsx-a11y/no-autofocus -- turns the default autofocus off
        autoFocus={false}
        data-figure-target=""
        endAddon={parts ? <Kbd>Esc</Kbd> : undefined}
        placeholder="Type a command"
      />
      <CommandPanel>
        <CommandEmpty>No command matches.</CommandEmpty>
        {empty ? null : (
          <CommandList>
            <CommandGroup>
              {parts ? <CommandGroupLabel>Actions</CommandGroupLabel> : null}
              <Row highlighted={highlight} index={0} />
              <Row disabled={disabled} index={1} />
            </CommandGroup>
            {parts ? <CommandSeparator /> : null}
            <Row index={2} />
          </CommandList>
        )}
      </CommandPanel>
      {parts ? (
        <CommandFooter>
          <span className="flex items-center gap-item">
            <Kbd>↵</Kbd> Run
          </span>
        </CommandFooter>
      ) : null}
    </Command>
  )
}

function OpenPalette({ height, parts }: { height: number; parts?: boolean }) {
  return (
    <OpenStage height={height} scrim="Command">
      <CommandDialog modal={false} open>
        <CommandDialogPopup initialFocus={false}>
          <Palette highlight parts={parts} />
        </CommandDialogPopup>
      </CommandDialog>
    </OpenStage>
  )
}

const inline = (palette: ReactNode) => <div className="w-full">{palette}</div>

export const figures: ComponentFigures = {
  anatomy: <OpenPalette height={480} parts />,
  base: inline(<Palette />),
  open: { height: 540, props: { defaultOpen: true, modal: false }, scrim: 'Command' },
  // The empty message takes the place of the results.
  parts: { empty: null, placeholder: '.a63-Command-input' },
  stateLayout: 'pair',
  states: {
    closed: <CommandDemo />,
    disabled: inline(<Palette disabled />),
    empty: inline(<Palette empty />),
    ending: null,
    highlighted: inline(<Palette highlight />),
    open: <OpenPalette height={360} />,
    starting: null,
  },
}
