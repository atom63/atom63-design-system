import { Button, ChatComposer, type ChatComposerProps } from '@atom63/ui-react'
import { Plus } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

/** Focus goes to the field, not to the form around it. */
function markField(form: HTMLFormElement | null) {
  form?.querySelector('textarea')?.setAttribute('data-figure-target', 'composed')
}

function Composer(props: ChatComposerProps) {
  return (
    <ChatComposer
      attach={
        <Button aria-label="Add a photo or file" shape="round" size="icon-sm" variant="ghost">
          <Plus aria-hidden />
        </Button>
      }
      className="w-full"
      label="Message"
      placeholder="Ask about your trip"
      ref={markField}
      {...props}
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Composer
      footnote="AI can make mistakes. Check times before you book."
      onQuoteRemove={() => {}}
      quote="Half Dome needs a permit from May to October."
    />
  ),
  base: <Composer />,
  parts: {
    attach: '[data-slot="chat-composer-attach"]',
    submit: '.a63-ChatComposer-submit',
  },
  stateLayout: 'pair',
  states: {
    disabled: <Composer disabled placeholder="Chat is back at 9:00" />,
    multiline: (
      <Composer
        defaultValue={'Find a table for four on Friday.\nSomewhere near the river, not too loud.'}
      />
    ),
    streaming: <Composer status="streaming" />,
  },
}
