import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from '@atom63/ui-react'
import { ArrowUpRight, ChevronDown, Copy } from 'lucide-react'

export const template = {
  id: 'ask-elsewhere',
  kind: 'block',
  title: 'Ask elsewhere',
  description:
    'A menu that takes a prompt or a page to the assistant a person already uses: copy the full text, or open Claude or ChatGPT with it filled in. Text too long for a link is copied first, and the assistant opens ready for a paste. It says what it copied in a toast, so the app needs a `Toaster`.',
  category: 'chat',
  tags: [
    'open in claude',
    'open in chatgpt',
    'copy page',
    'copy as markdown',
    'ask ai',
    'prompt',
    'context',
    'share',
  ],
  readiness: 'draft',
} as const

export interface Assistant {
  /** The new-chat page. The text goes in its `q` parameter. */
  href: string
  name: string
}

/*
 * Both sites fill the message box from `q` and wait for the person to send it.
 * Neither documents it for the web, and ChatGPT sends at once for someone who
 * is signed out, so check them again before relying on more than that.
 */
const defaultAssistants: readonly Assistant[] = [
  { href: 'https://claude.ai/new', name: 'Claude' },
  { href: 'https://chatgpt.com/', name: 'ChatGPT' },
]

/* The longest link to hand over. Servers start refusing an address at about 8,000 characters. */
const longestLink = 6000

const linkWith = (assistant: Assistant, text: string) =>
  `${assistant.href}?q=${encodeURIComponent(text)}`

async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(done)
  } catch {
    toast.error('Could not copy the text')
  }
}

export interface AskElsewhereProps {
  /** Where the text can go. Claude and ChatGPT by default. */
  assistants?: readonly Assistant[]
  /** The trigger's text. */
  label?: string
  /** What the person takes along: a prompt, or a page as Markdown. */
  text: string
}

export function AskElsewhere({
  assistants = defaultAssistants,
  label = 'Ask elsewhere',
  text,
}: AskElsewhereProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="sm" variant="outline" />}>
        {label}
        <ChevronDown aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => void copy(text, 'Copied')}>
          <Copy aria-hidden />
          Copy full text
        </DropdownMenuItem>
        {assistants.map(assistant => {
          const link = linkWith(assistant, text)
          const fits = link.length <= longestLink
          return (
            <DropdownMenuItem
              key={assistant.name}
              onClick={
                fits ? undefined : () => void copy(text, `Copied. Paste it into ${assistant.name}`)
              }
              render={
                <a href={fits ? link : assistant.href} rel="noopener noreferrer" target="_blank">
                  <ArrowUpRight aria-hidden />
                  {fits ? `Ask in ${assistant.name}` : `Copy and open ${assistant.name}`}
                </a>
              }
            />
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
