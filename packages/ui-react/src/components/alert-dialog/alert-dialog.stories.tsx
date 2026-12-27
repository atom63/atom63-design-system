import { alertDialogContract, osSystems, platformCommands, themes } from '@atom63/ui-foundation'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Dialog,
  KbdGroup,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, type ReactNode, type RefObject, useRef } from 'react'

const meta = {
  title: 'UI React/AlertDialog',
  component: AlertDialog,
  decorators: [
    Story => (
      <div style={{ display: 'flex', gap: 24, padding: 48 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

function VariantIcon({ variant }: { variant: (typeof alertDialogContract.variants)[number] }) {
  if (variant === 'success') {
    return <CheckCircle2 aria-hidden />
  }
  if (variant === 'default' || variant === 'info') {
    return <Info aria-hidden />
  }
  return <AlertTriangle aria-hidden />
}

/* A labelled stage cell. It paints its own panel surface so the label reads
   against the cell's theme and mode, not the light page behind the story. */
const cellStyle: CSSProperties = {
  background: 'var(--a63-surface-panel)',
  borderRadius: 'var(--radius-lg)',
  color: 'var(--a63-text-primary)',
  display: 'grid',
  gap: 6,
  padding: 12,
}

/*
 * A fixed-height box that holds one open overlay. The transform makes the box
 * the containing block of the popup's fixed-position backdrop and viewport, and
 * --a63-viewport-height sizes them to the box, so the overlay lays out as it
 * would over a short window.
 */
function OverlayStage({
  children,
  height = 320,
}: {
  children: (container: RefObject<HTMLDivElement | null>) => ReactNode
  height?: number
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={containerRef}
      style={
        {
          '--a63-viewport-height': `${height}px`,
          background: 'var(--a63-surface-page)',
          blockSize: height,
          borderRadius: 'var(--radius-lg)',
          color: 'var(--a63-text-primary)',
          overflow: 'hidden',
          position: 'relative',
          transform: 'translateZ(0)',
        } as CSSProperties
      }
    >
      {children(containerRef)}
    </div>
  )
}

/*
 * One alert dialog popup, open on load inside a stage, for the matrix stories.
 * An alert dialog is always modal, and two open modal dialogs each hide the
 * other from assistive tech, so these cells mount the same AlertDialogContent
 * under a non-modal Dialog root (the alert dialog root is a Dialog root with
 * `modal` forced on). The Confirm story shows the real modal alert dialog.
 */
function StagedAlert({
  label,
  variant,
}: {
  label: string
  variant: (typeof alertDialogContract.variants)[number]
}) {
  return (
    <div style={cellStyle}>
      <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)' }}>{label}</span>
      <OverlayStage>
        {container => (
          <Dialog defaultOpen modal={false}>
            <AlertDialogContent initialFocus={false} portalProps={{ container }} variant={variant}>
              <AlertDialogHeader>
                <AlertDialogMedia>
                  <VariantIcon variant={variant} />
                </AlertDialogMedia>
                <AlertDialogTitle>{variant} alert</AlertDialogTitle>
                <AlertDialogDescription>
                  This popup uses the “{variant}” variant to carry its semantic tone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant={variant === 'error' ? 'destructive' : 'primary'}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </Dialog>
        )}
      </OverlayStage>
    </div>
  )
}

export const Playground: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline">Delete project</Button>} />
      <AlertDialogContent variant="error">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <VariantIcon variant="error" />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the project and all of its files. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

export const Confirm: Story = {
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <VariantIcon variant="default" />
          </AlertDialogMedia>
          <AlertDialogTitle>Publish changes?</AlertDialogTitle>
          <AlertDialogDescription>Your changes will go live immediately.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction variant="primary">Publish</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

/** Every semantic popup variant, open. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
      {alertDialogContract.variants.map(variant => (
        <StagedAlert key={variant} label={variant} variant={variant} />
      ))}
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={theme + mode} mode={mode} theme={theme}>
            <StagedAlert label={`${theme} / ${mode}`} variant="error" />
          </UIProvider>
        ))
      )}
    </div>
  ),
}

/*
 * The same file deletion in each theme with each system's habits: Windows leads with the action
 * and macOS ends with it, and the shortcut is the system's own. `os` is independent of the theme.
 */
export const Systems: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
        inlineSize: 'min(46rem, 100vw - 6rem)',
      }}
    >
      {themes.flatMap(theme =>
        osSystems.map(os => (
          <UIProvider key={theme + os} mode="light" os={os} theme={theme}>
            <div style={cellStyle}>
              <span
                style={{
                  alignItems: 'center',
                  color: 'var(--a63-text-secondary)',
                  display: 'flex',
                  fontSize: 12,
                  gap: 8,
                  justifyContent: 'space-between',
                }}
              >
                {theme} / {os}
                <KbdGroup keys={platformCommands.delete} />
              </span>
              <OverlayStage height={240}>
                {container => (
                  <Dialog defaultOpen modal={false}>
                    <AlertDialogContent
                      initialFocus={false}
                      mobilePlacement="center"
                      portalProps={{ container }}
                      size="sm"
                    >
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete 3 files?</AlertDialogTitle>
                        <AlertDialogDescription>You can’t undo this.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
                        <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </Dialog>
                )}
              </OverlayStage>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

/* The same confirmation pattern reviewed against target host contexts. */
export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
      {[
        {
          label: 'Web',
          props: { density: 'comfortable', designLanguage: 'web', input: 'pointer' } as const,
        },
        {
          label: 'iOS touch',
          props: { density: 'comfortable', designLanguage: 'ios', input: 'touch' } as const,
        },
        {
          label: 'Compact extension',
          props: {
            density: 'compact',
            designLanguage: 'web',
            input: 'pointer',
            surface: 'mauve',
          } as const,
        },
      ].map(endpoint => (
        <UIProvider key={endpoint.label} {...endpoint.props}>
          <StagedAlert label={endpoint.label} variant="error" />
        </UIProvider>
      ))}
    </div>
  ),
}

/*
 * A confirmation that belongs to one region: `container` covers only the panel,
 * traps focus in the popup and leaves the page around it in reach and scrolling.
 */
function ContainedPanel() {
  const panelRef = useRef<HTMLDivElement>(null)
  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        inlineSize: '100%',
      }}
    >
      <div style={cellStyle}>
        <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>Page</span>
        <span>The page outside the panel stays in reach.</span>
      </div>
      <div
        ref={panelRef}
        style={{
          ...cellStyle,
          blockSize: 360,
          isolation: 'isolate',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>Chat panel</span>
        <AlertDialog container={panelRef} defaultOpen>
          <AlertDialogContent initialFocus={false} size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear chat history?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes every message in this chat.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive">Clear</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

export const Contained: Story = {
  /* A contained alert dialog traps focus without making the page inert, so Base UI
     brackets the popup with aria-hidden focus-guard spans that hand focus straight
     on to the next real target; axe's aria-hidden-focus rule skips only those
     guards, and still runs on the rest. */
  parameters: {
    a11y: {
      config: {
        rules: [
          {
            id: 'aria-hidden-focus',
            selector: '[aria-hidden="true"]:not([data-base-ui-focus-guard])',
          },
        ],
      },
    },
  },
  render: () => <ContainedPanel />,
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(alertDialogContract, null, 2)}
    </pre>
  ),
}
