import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMeta,
  ItemTitle,
  LoadMoreTrigger,
  type LoadMoreTriggerState,
} from '@atom63/ui-react'
import { useEffect, useState } from 'react'

const PAYMENTS = [
  { amount: '€4.20', name: 'Corner coffee', when: 'Today, 8:52' },
  { amount: '€38.00', name: 'Rialto cinema', when: 'Yesterday' },
  { amount: '€112.40', name: 'Night train', when: '14 May' },
  { amount: '€19.90', name: 'Harbour books', when: '12 May' },
  { amount: '€64.00', name: 'Dinner with Theo', when: '9 May' },
]

export default function LoadMoreTriggerDemo() {
  const [state, setState] = useState<Exclude<LoadMoreTriggerState, 'custom'>>('failed')

  useEffect(() => {
    if (state !== 'loading') return
    const request = setTimeout(() => setState('exhausted'), 1500)
    return () => clearTimeout(request)
  }, [state])

  return (
    <div className="w-full max-w-sm">
      <ItemGroup>
        {PAYMENTS.slice(0, state === 'exhausted' ? 5 : 3).map(({ amount, name, when }) => (
          <Item key={name} size="sm">
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>{when}</ItemDescription>
            </ItemContent>
            <ItemMeta>{amount}</ItemMeta>
          </Item>
        ))}
      </ItemGroup>
      <LoadMoreTrigger
        exhaustedMessage="That is every payment"
        failedMessage="Couldn’t load earlier payments"
        loadingMessage="Loading earlier payments…"
        onRetry={() => setState('loading')}
        state={state}
      />
    </div>
  )
}
