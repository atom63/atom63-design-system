import { Card, CardAction, CardContent, CardHeader, CardTitle, CopyButton } from '@atom63/ui-react'

import { AskElsewhere } from '../ask-elsewhere/ask-elsewhere'

export const template = {
  id: 'prompt-card',
  kind: 'block',
  title: 'Prompt card',
  description:
    'A prompt a reader can take away: its name, the full text as written, a copy button, and a menu that opens it in the assistant they already use.',
  category: 'chat',
  tags: ['prompt', 'copy prompt', 'prompt library', 'ask ai', 'article', 'lesson', 'snippet'],
  readiness: 'draft',
} as const

export interface PromptCardProps {
  /** Heading level for the title, one below the heading the card sits under. */
  headingLevel?: 2 | 3 | 4
  /** The prompt, exactly as it is copied. Line breaks are kept. */
  prompt: string
  title: string
}

export function PromptCard({ headingLevel = 3, prompt, title }: PromptCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle aria-level={headingLevel} lineClamp={3} role="heading">
          {title}
        </CardTitle>
        <CardAction>
          <div className="gap-tight flex items-center">
            <CopyButton label="Copy prompt" value={prompt} />
            <AskElsewhere text={prompt} />
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="bg-muted text-foreground rounded-md p-3 text-sm leading-relaxed break-words whitespace-pre-wrap">
          {prompt}
        </p>
      </CardContent>
    </Card>
  )
}
