import { ChatComposer, ChatSuggestions } from '@atom63/ui-react'
import { useState } from 'react'

const PROMPTS = ['Plan a rainy Sunday', 'Dinner under $80', 'Pack one carry-on']

export default function ChatSuggestionsDemo() {
  const [value, setValue] = useState('')
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-group">
      <ChatSuggestions onSelect={setValue} suggestions={PROMPTS} />
      <ChatComposer
        label="Message"
        onValueChange={setValue}
        placeholder="Ask anything"
        value={value}
      />
    </div>
  )
}
