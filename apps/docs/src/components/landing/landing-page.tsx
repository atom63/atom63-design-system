import { themes, type Theme } from '@atom63/ui-foundation'
import {
  Atom63Theme,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  SegmentedControl,
} from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Bot, Layers, SwatchBook } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { pathForDoc, pathForSlug } from '../../lib/doc-routing'
import { useTheme } from '../../theme'
import { ShowcaseCards } from './showcase-cards'

const installCommand = 'pnpm add @atom63/styles@beta @atom63/ui-react@beta react-hook-form'

const themeLabels: Record<Theme, string> = {
  aqua: 'Aqua',
  modern: 'Modern',
  retro: 'Retro',
  terminal: 'Terminal',
}

const themeItems = themes.map(theme => ({ label: themeLabels[theme], value: theme }))

function isTheme(value: string): value is Theme {
  return (themes as readonly string[]).includes(value)
}

/**
 * The site's front page: what Atom63 is, a live composition of its
 * components under every bundled theme, and the ways in.
 */
export function LandingPage() {
  return (
    <div className="landing mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 pt-16 pb-24 md:px-8 md:pt-24">
      <Hero />
      <Showcase />
      <Pillars />
      <ClosingCallToAction />
    </div>
  )
}

function Hero() {
  return (
    <header className="flex flex-col items-center gap-6 text-center">
      <Badge variant="outline">Public beta</Badge>
      <h1 className="max-w-4xl text-display-large text-balance text-foreground md:text-display-hero">
        The design system for AI products
      </h1>
      <p className="max-w-2xl text-lg text-balance text-muted-foreground">
        Tokens, components and patterns for chat, agents and everything around them, in React,
        SwiftUI and Figma. Built for people, and for the coding agents that write UI with them.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          nativeButton={false}
          render={<Link to={pathForSlug('start-installation')} />}
          size="lg"
        >
          Get started
          <ArrowRight aria-hidden />
        </Button>
        <Button
          nativeButton={false}
          render={<Link to={pathForDoc('components')} />}
          size="lg"
          variant="outline"
        >
          Browse components
        </Button>
      </div>
      <div className="flex max-w-full items-center gap-2 rounded-lg bg-muted py-1 ps-4 pe-1 font-mono text-sm text-muted-foreground">
        <code className="truncate">{installCommand}</code>
        <CopyButton aria-label="Copy the install command" value={installCommand} />
      </div>
    </header>
  )
}

function Showcase() {
  // The nested theme boundary takes the site's resolved mode, so only the theme changes.
  const { isDark } = useTheme()
  const [theme, setTheme] = useState<Theme>('modern')
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-title-1 text-foreground" id={titleId}>
          One system, four themes
        </h2>
        <p className="max-w-xl text-balance text-muted-foreground">
          These are the real components. Switch the theme: every color, radius and material follows,
          and nothing in the components changes.
        </p>
      </div>
      <SegmentedControl
        aria-label="Theme"
        items={themeItems}
        onValueChange={value => {
          if (isTheme(value)) setTheme(value)
        }}
        value={theme}
      />
      <Atom63Theme
        className="landing-showcase w-full rounded-2xl bg-muted p-3 md:p-6"
        mode={isDark ? 'dark' : 'light'}
        theme={theme}
      >
        <ShowcaseCards />
      </Atom63Theme>
      <Button
        nativeButton={false}
        render={<Link to={pathForDoc('themes', 'theme-builder')} />}
        variant="outline"
      >
        Build your own theme
        <ArrowRight aria-hidden />
      </Button>
    </section>
  )
}

function Pillars() {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-8">
      <h2 className="text-center text-title-1 text-foreground" id={titleId}>
        Why Atom63
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Pillar
          icon={<Bot aria-hidden />}
          link={{ label: 'Set up an agent', to: pathForSlug('start-ai-agents') }}
          title="Agents ask before they write"
        >
          The <code>atom63</code> CLI and MCP server answer which template, component, props and
          tokens to use, from the same index the packages ship. Agents compose reviewed parts
          instead of guessing.
        </Pillar>
        <Pillar
          icon={<Layers aria-hidden />}
          link={{ label: 'See the architecture', to: pathForSlug('architecture-overview') }}
          title="One source, three renderers"
        >
          DTCG tokens and one component contract drive React, SwiftUI and Figma variables. A
          decision made once reaches web, iOS and design files without being restated.
        </Pillar>
        <Pillar
          icon={<SwatchBook aria-hidden />}
          link={{ label: 'Explore themes', to: pathForSlug('theme-overview') }}
          title="Themes are axes, not forks"
        >
          Theme, brand, mode and density are independent axes. Change one and every component
          follows, so a product can look like itself without new component variants.
        </Pillar>
      </div>
    </section>
  )
}

function Pillar({
  children,
  icon,
  link,
  title,
}: {
  children: ReactNode
  icon: ReactNode
  link: { label: string; to: string }
  title: string
}) {
  return (
    <Card variant="filled">
      <CardHeader className="flex-col items-start gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-background text-foreground [&_svg]:size-5">
          {icon}
        </span>
        <h3>
          <CardTitle>{title}</CardTitle>
        </h3>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-muted-foreground">{children}</p>
        <Link
          className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-ring"
          to={link.to}
        >
          {link.label}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </CardContent>
    </Card>
  )
}

function ClosingCallToAction() {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col items-center gap-4 text-center">
      <h2 className="text-title-1 text-foreground" id={titleId}>
        Start building
      </h2>
      <p className="max-w-xl text-balance text-muted-foreground">
        Install the beta, wrap your app in <code>Atom63Theme</code>, and render your first component
        in a few minutes.
      </p>
      <Button
        nativeButton={false}
        render={<Link to={pathForSlug('start-installation')} />}
        size="lg"
      >
        Read the installation guide
        <ArrowRight aria-hidden />
      </Button>
    </section>
  )
}
