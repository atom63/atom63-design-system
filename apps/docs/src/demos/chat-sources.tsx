import { ChatMessage, ChatSource, ChatSources } from '@atom63/ui-react'

export default function ChatSourcesDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-item">
      <ChatMessage from="assistant">
        Yes, you need a permit for Half Dome from May to October. The lottery opens on 1 March.
      </ChatMessage>
      <ChatSources defaultOpen label="Used 3 sources">
        <ChatSource
          href="https://www.nps.gov/yose/planyourvisit/hdpermits.htm"
          title="Half Dome permits for day hikers"
        />
        <ChatSource
          href="https://www.recreation.gov/permits/234652"
          title="Half Dome cables lottery"
        />
        <ChatSource description="PDF, page 12" title="Yosemite trail guide" />
      </ChatSources>
    </div>
  )
}
