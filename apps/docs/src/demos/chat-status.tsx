import { Button, ChatStatus } from '@atom63/ui-react'
import * as React from 'react'

const work = ['Reading the settings page', 'Changing who can see it', 'Checking contrast']

export default function ChatStatusDemo() {
  const [startedAt, setStartedAt] = React.useState(() => Date.now())
  const [stopped, setStopped] = React.useState(false)
  const [step, setStep] = React.useState(0)

  React.useEffect(() => {
    if (stopped) return
    const timer = setInterval(() => setStep(now => (now + 1) % work.length), 2500)
    return () => clearInterval(timer)
  }, [stopped])

  return (
    <div className="w-full max-w-sm">
      <ChatStatus
        action={
          <Button
            onClick={() => {
              if (stopped) setStartedAt(Date.now())
              setStopped(!stopped)
            }}
            size="sm"
            variant="outline"
          >
            {stopped ? 'Continue' : 'Stop'}
          </Button>
        }
        startedAt={startedAt}
        status={stopped ? 'stopped' : 'working'}
      >
        {stopped ? 'You stopped the work' : (work[step] ?? '')}
      </ChatStatus>
    </div>
  )
}
