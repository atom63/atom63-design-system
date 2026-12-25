import { ChatStep, ChatSteps } from '@atom63/ui-react'

export default function ChatStepsDemo() {
  return (
    <ChatSteps className="w-full max-w-sm" defaultOpen label="Planning your weekend">
      <ChatStep description="Free from Friday 18:00 to Sunday night">Read your calendar</ChatStep>
      <ChatStep description="14 trains from $38">Searched trains to Portland</ChatStep>
      <ChatStep description="Near the river, under $180" status="running">
        Comparing hotels
      </ChatStep>
      <ChatStep status="pending">Write the plan</ChatStep>
    </ChatSteps>
  )
}
