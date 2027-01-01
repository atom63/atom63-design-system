import { CodeBlock } from '@atom63/mdx/blocks'
import { templateCatalog, type TemplateEntry } from '@atom63/templates'
import {
  Badge,
  Button,
  CopyButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  SegmentedControl,
  Tabs,
  TabsList,
  TabsContent,
  TabsTrigger,
} from '@atom63/ui-react'
import { resolveTheme, THEME_OPTIONS } from '@atom63/ui-react/theme'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useSiteAppearance } from './appearance/site-appearance'
import { templateSourceLoaders } from '../lib/template-stories'
import { useTheme } from '../theme'
import { clsx } from 'clsx'

const REGISTRY = 'https://system.atom63.io/r/'

const VIEWPORTS = {
  desktop: { label: 'Desktop', width: '100%' },
  tablet: { label: 'Tablet', width: '768px' },
  phone: { label: 'Phone', width: '390px' },
} as const

type Viewport = keyof typeof VIEWPORTS

const viewportItems = Object.entries(VIEWPORTS).map(([value, { label }]) => ({ label, value }))

function isViewport(value: string): value is Viewport {
  return value in VIEWPORTS
}

function useTemplateSource(id: string, enabled: boolean): string | null {
  const [source, setSource] = useState<string | null>(null)

  useEffect(() => {
    const load = templateSourceLoaders.get(id)
    if (!enabled || !load || source !== null) return
    let active = true
    void load().then(text => {
      if (active) setSource(text)
    })
    return () => {
      active = false
    }
  }, [enabled, id, source])

  return source
}

/** A template description marks code with backticks, as Markdown does; render those spans as inline code. */
function DescriptionText({ text }: { text: string }) {
  return text.split('`').map((part, index) =>
    index % 2 === 1 ? (
      <code
        className="mdx-inline-code px-1 py-0.5 font-mono text-xs leading-snug font-medium"
        // A fixed split of a static string: the order never changes.
        key={index}
      >
        {part}
      </code>
    ) : (
      part
    )
  )
}

/** The `<html>` attribute that applies a theme preset, as an app writes it. */
export function themePresetCode(theme: string): string {
  return `<html data-a63-theme="${theme}">`
}

function themeName(theme: string): string {
  return THEME_OPTIONS.find(option => option.id === theme)?.name ?? theme
}

function ThemeMenu({
  label,
  onChange,
  value,
}: {
  label: string
  onChange: (theme: string) => void
  value: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <DropdownMenu onOpenChange={setOpen} open={open}>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={`${label} theme: ${themeName(value)}. Change`}
            size="sm"
            tone="muted"
            type="button"
            variant="ghost"
          />
        }
      >
        {themeName(value)}
        <ChevronDown aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          onValueChange={next => {
            setOpen(false)
            onChange(String(next))
          }}
          value={value}
        >
          {THEME_OPTIONS.map(option => (
            <DropdownMenuRadioItem key={option.id} value={option.id}>
              {option.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function TemplateShowcase({ entry }: { entry: TemplateEntry }) {
  const titleId = useId()
  const { isDark } = useTheme()
  const { controller } = useSiteAppearance()
  // Each template starts in the site's theme and can switch on its own.
  const [theme, setTheme] = useState<string | null>(null)
  const activeTheme = theme ?? resolveTheme(controller.state)
  const frame = useRef<HTMLIFrameElement>(null)
  const [tab, setTab] = useState('preview')
  const [viewport, setViewport] = useState<Viewport>('desktop')
  const source = useTemplateSource(entry.id, tab === 'code')
  const installCommand = `npx shadcn@latest add ${REGISTRY}${entry.id}.json`
  const frameHeight = entry.kind === 'page' ? 'h-[40rem]' : 'h-[32rem]'
  // The frame loads in the theme it was first given; later changes restyle it in place.
  const [initialTheme] = useState(activeTheme)

  const applyFrameTheme = () => {
    frame.current?.contentDocument?.documentElement.setAttribute('data-a63-theme', activeTheme)
  }

  useEffect(applyFrameTheme)

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="m-0 text-headline text-foreground" id={titleId}>
            {entry.title}
          </h3>
          <Badge size="sm" variant={entry.readiness === 'ready' ? 'success' : 'muted'}>
            {entry.readiness === 'ready' ? 'Ready' : 'Draft'}
          </Badge>
        </div>
        <p className="m-0 max-w-3xl text-sm text-muted-foreground">
          <DescriptionText text={entry.description} />
        </p>
      </div>
      <Tabs onValueChange={value => setTab(String(value))} value={tab}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label={`${entry.title} view`}>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <div className="flex flex-wrap items-center gap-2">
            {tab === 'preview' ? (
              <SegmentedControl
                aria-label={`${entry.title} preview width`}
                className="hidden md:flex"
                items={viewportItems}
                onValueChange={value => {
                  if (isViewport(value)) setViewport(value)
                }}
                size="sm"
                value={viewport}
              />
            ) : null}
            <ThemeMenu label={entry.title} onChange={setTheme} value={activeTheme} />
            <Button
              nativeButton={false}
              render={
                <a
                  aria-label={`Open ${entry.title} full screen in a new tab`}
                  href={`/preview/${entry.id}?theme=${activeTheme}`}
                  rel="noopener"
                  target="_blank"
                />
              }
              size="sm"
              tone="muted"
              variant="ghost"
            >
              Full screen
              <ArrowUpRight aria-hidden />
            </Button>
          </div>
        </div>
        <TabsContent value="preview">
          <div className="flex justify-center overflow-hidden rounded-xl bg-muted p-2">
            <iframe
              className={clsx(
                frameHeight,
                'max-w-full rounded-lg bg-background transition-[width] duration-300 motion-reduce:transition-none'
              )}
              // The frame reads the site's mode when it loads, so reload it when the mode changes.
              key={isDark ? 'dark' : 'light'}
              loading="lazy"
              onLoad={applyFrameTheme}
              ref={frame}
              src={`/preview/${entry.id}?theme=${initialTheme}`}
              style={{ width: VIEWPORTS[viewport].width }}
              title={`${entry.title} preview`}
            />
          </div>
        </TabsContent>
        <TabsContent value="code">
          {source === null ? (
            <p className="m-0 p-4 text-sm text-muted-foreground" role="status">
              Loading the source…
            </p>
          ) : (
            <CodeBlock code={source} lang="tsx" maxHeight="max-h-[40rem]" />
          )}
        </TabsContent>
      </Tabs>
      <div className="flex max-w-full flex-wrap items-center gap-2">
        <div className="flex max-w-full items-center gap-2 rounded-lg bg-muted py-1 ps-3 pe-1 font-mono text-xs text-muted-foreground">
          <code className="truncate">{installCommand}</code>
          <CopyButton
            aria-label={`Copy the command that adds ${entry.title}`}
            value={installCommand}
          />
        </div>
        <div className="flex max-w-full items-center gap-2 rounded-lg bg-muted py-1 ps-3 pe-1 font-mono text-xs text-muted-foreground">
          <code className="truncate">{themePresetCode(activeTheme)}</code>
          <CopyButton
            aria-label={`Copy the ${themeName(activeTheme)} theme preset`}
            value={themePresetCode(activeTheme)}
          />
        </div>
      </div>
    </section>
  )
}

/* The template catalog from @atom63/templates, each one live with its source. */
export function TemplateGallery({ kind }: { kind: TemplateEntry['kind'] }) {
  const entries = templateCatalog.filter(entry => entry.kind === kind)
  return (
    <div className="not-prose my-6 flex flex-col gap-12" data-mdx-width="bleed">
      {entries.map(entry => (
        <TemplateShowcase entry={entry} key={entry.id} />
      ))}
    </div>
  )
}
