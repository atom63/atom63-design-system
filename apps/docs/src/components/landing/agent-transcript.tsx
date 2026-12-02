import { Sparkles, SquareTerminal, User } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { TRANSCRIPT } from './agent-transcript-data'

const STEPS = [
  {
    title: 'Ask for a kit',
    body: 'atom63 build answers with the closest page template, its blocks, the components they use and the rules.',
  },
  {
    title: 'Copy the template',
    body: 'atom63 copy writes the page and every block it uses into the project, ready to adapt.',
  },
  {
    title: 'Check each token',
    body: 'atom63 token says what a token is for and whether it is public, before the agent reads it.',
  },
] as const

/**
 * The landing page's agent section: three steps on the start side, and the
 * session that follows them in a transcript beside it.
 */
export function AgentTranscript() {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="grid items-start gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-12"
    >
      <div className="flex flex-col gap-6 text-center lg:pt-2 lg:text-start">
        <div className="flex flex-col gap-2">
          <h2 className="text-title-1 text-balance text-foreground" id={titleId}>
            How an agent builds with it
          </h2>
          <p className="text-balance text-muted-foreground">
            The <code>atom63</code> CLI and MCP server answer from the index the packages ship, so
            an agent composes reviewed parts instead of guessing them.
          </p>
        </div>
        <ol className="m-0 flex list-none flex-col gap-4 p-0 text-start">
          {STEPS.map((step, index) => (
            <li className="flex gap-3" key={step.title}>
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs text-foreground tabular-nums"
              >
                {index + 1}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-medium text-foreground">{step.title}</span>
                <span className="text-sm text-muted-foreground">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Transcript />
    </section>
  )
}

function Transcript() {
  const { build, copy, token } = TRANSCRIPT

  return (
    <figure className="landing-agent-transcript m-0 flex min-w-0 flex-col gap-4 rounded-xl bg-muted p-4 text-start md:p-5">
      <figcaption className="font-mono text-xs text-muted-foreground">
        A coding agent with the atom63 MCP server · output trimmed
      </figcaption>
      <Turn icon={<User aria-hidden />} label="You">
        <p className="m-0 text-foreground">{TRANSCRIPT.prompt}</p>
      </Turn>
      <Tool command={build.command}>
        <Output label="Pages">
          <Name>{build.page.id}</Name> {build.page.summary}
        </Output>
        <Output label="Blocks">
          <Name>{build.block.id}</Name> {build.block.summary}
        </Output>
        <Output label="Components">
          {build.components.map((component, index) => (
            <span key={component}>
              {index > 0 ? ', ' : null}
              <Name>{component}</Name>
            </span>
          ))}
          , …
        </Output>
      </Tool>
      <Tool command={copy.command}>
        {copy.files.map(file => (
          <span className="block" key={file}>
            <span className="text-muted-foreground">wrote </span>
            {file}
          </span>
        ))}
      </Tool>
      <Tool command={token.command}>
        <Name>{token.name}</Name> <span className="text-muted-foreground">{token.detail}</span>
      </Tool>
      <Turn icon={<Sparkles aria-hidden />} label="Agent">
        <p className="m-0 text-foreground">
          {TRANSCRIPT.reply.split(/(--a63-[a-z-]+)/).map((part, index) =>
            part.startsWith('--a63-') ? (
              <code className="font-mono text-[0.9em] whitespace-nowrap" key={index}>
                {part}
              </code>
            ) : (
              part
            )
          )}
        </p>
      </Turn>
    </figure>
  )
}

function Turn({ children, icon, label }: { children: ReactNode; icon: ReactNode; label: string }) {
  return (
    <div className="flex gap-3 text-sm leading-6">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-muted-foreground [&_svg]:size-3.5">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {children}
      </div>
    </div>
  )
}

function Tool({ children, command }: { children: ReactNode; command: string }) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-lg bg-background font-mono text-xs leading-5">
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5 text-foreground">
        <SquareTerminal aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <code className="min-w-0 break-words">{command}</code>
      </div>
      <div className="overflow-x-auto px-3 ps-[2.125rem] pb-3 text-foreground">{children}</div>
    </div>
  )
}

function Output({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span className="block">
      <span className="text-muted-foreground">{label}: </span>
      {children}
    </span>
  )
}

function Name({ children }: { children: ReactNode }) {
  return <span className="text-(--a63-text-accent)">{children}</span>
}
