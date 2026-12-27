import { AgentRegion, Button, ChatStatus, Input, Label, Switch } from '@atom63/ui-react'
import { Hand } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

const steps = ['the project name', 'the weekly digest']

export default function AgentRegionDemo() {
  const [controls, setControls] = useState<readonly Element[]>([])
  const [step, setStep] = useState(0)
  const [working, setWorking] = useState(true)
  const collect = useCallback((form: HTMLDivElement | null) => {
    if (form) setControls([...form.querySelectorAll('[data-step]')])
  }, [])

  useEffect(() => {
    if (!working) return
    const timer = setInterval(() => setStep(now => (now + 1) % steps.length), 2000)
    return () => clearInterval(timer)
  }, [working])

  return (
    <div className="flex w-full max-w-sm flex-col gap-group">
      <AgentRegion
        className="flex flex-col gap-group"
        onTakeOver={working ? () => setWorking(false) : undefined}
        ref={collect}
        target={working ? controls[step] : null}
      >
        <div className="flex flex-col gap-item">
          <Label htmlFor="agent-region-name">Project name</Label>
          <Input data-step defaultValue="Atlas" id="agent-region-name" />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="agent-region-digest">Weekly digest</Label>
          <Switch data-step defaultChecked id="agent-region-digest" />
        </div>
      </AgentRegion>
      <ChatStatus
        action={
          <Button onClick={() => setWorking(!working)} size="sm" variant="outline">
            {working ? 'Take over' : 'Let it go on'}
          </Button>
        }
        icon={working ? undefined : <Hand />}
        status={working ? 'working' : 'stopped'}
      >
        {working ? `Checking ${steps[step]}` : 'You took over'}
      </ChatStatus>
    </div>
  )
}
