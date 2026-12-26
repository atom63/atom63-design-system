import { drawerContract, themes } from '@atom63/ui-foundation'
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useEffect, useState } from 'react'

const meta = {
  title: 'UI React/Drawer',
  component: Drawer,
  argTypes: {
    direction: { control: 'inline-radio', options: drawerContract.directions },
  },
  args: { direction: 'bottom' },
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

function DrawerDemo({ portalContainer }: { portalContainer?: HTMLElement | null }) {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
      <DrawerContent portalProps={{ container: portalContainer }}>
        <DrawerHeader>
          <DrawerTitle>Appearance</DrawerTitle>
          <DrawerDescription>Drag the handle down to dismiss.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          The drawer body owns scrolling and keeps the header and actions anchored.
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="primary">Done</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

type ProviderProps = Omit<ComponentProps<typeof UIProvider>, 'children'>

function ReviewCell({ label, providerProps }: { label: string; providerProps: ProviderProps }) {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null)

  return (
    <UIProvider {...providerProps}>
      <div
        ref={setPortalContainer}
        style={{
          alignItems: 'center',
          background: 'var(--a63-surface-panel)',
          borderRadius: 'var(--radius-lg)',
          color: 'var(--a63-text-primary)',
          display: 'flex',
          gap: 12,
          padding: '0.75rem',
        }}
      >
        <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 112 }}>
          {label}
        </span>
        <DrawerDemo portalContainer={portalContainer} />
      </div>
    </UIProvider>
  )
}

export const Playground: Story = {
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Appearance</DrawerTitle>
          <DrawerDescription>Drag the handle down to dismiss.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody style={{ color: 'var(--a63-text-secondary)' }}>
          The sheet is a raised overlay surface. Content scrolls inside.
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="primary">Done</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
}

/** The drawer open as an app shows it: modal, over the whole page. */
export const Open: Story = {
  render: args => (
    <Drawer {...args} defaultOpen>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Appearance</DrawerTitle>
          <DrawerDescription>Drag the handle down to dismiss.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody style={{ color: 'var(--a63-text-secondary)' }}>
          The sheet is a raised overlay surface. Content scrolls inside.
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="primary">Done</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
}

/** `gutter` sets how far this drawer stops from the top of the screen (6rem by default). */
export const Gutter: Story = {
  render: args => (
    <Drawer {...args} defaultOpen>
      <DrawerContent gutter="max(3rem, var(--a63-safe-area-top, 0px))">
        <DrawerHeader>
          <DrawerTitle>Project detail</DrawerTitle>
          <DrawerDescription>This sheet stops 3rem from the top.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody style={{ color: 'var(--a63-text-secondary)' }}>
          Set the gutter per drawer with the prop, or for every drawer with the --a63-drawer-gutter
          variable.
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  ),
}

/** A dock that stays on screen above overlays, and the inset the app sets for it. */
function BottomDock() {
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--a63-overlay-inset-bottom', '5.5rem')
    return () => {
      root.style.removeProperty('--a63-overlay-inset-bottom')
    }
  }, [])
  return (
    <div
      aria-hidden
      style={{
        background: 'var(--a63-surface-overlay)',
        borderRadius: 'var(--radius-full)',
        bottom: '1.5rem',
        boxShadow: 'var(--a63-elevation-3)',
        color: 'var(--a63-text-secondary)',
        fontSize: 13,
        height: '3.25rem',
        insetInline: 0,
        lineHeight: '3.25rem',
        marginInline: 'auto',
        position: 'fixed',
        textAlign: 'center',
        width: '16rem',
        zIndex: 'var(--a63-layer-chrome)',
      }}
    >
      Persistent dock
    </div>
  )
}

/** An app whose dock stays on screen sets `--a63-overlay-inset-bottom` on `:root`
    (5.5rem here); the drawer's content then ends above the dock. */
export const BottomInset: Story = {
  render: args => (
    <>
      <BottomDock />
      <Drawer {...args} defaultOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Project detail</DrawerTitle>
            <DrawerDescription>The footer sits above the dock, not under it.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody style={{ color: 'var(--a63-text-secondary)' }}>
            Dialogs, alert dialogs and sheets read the same token.
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="primary">Done</Button>} />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  ),
}

/* A persistent bottom sheet over a map or photo: modal={false} keeps the page
   usable behind it, and snapPoints let it rest at a peek height or open fully. */
export const PersistentSheet: Story = {
  render: () => (
    <div
      style={{
        background: 'var(--a63-surface-muted)',
        borderRadius: 'var(--radius-xl)',
        color: 'var(--a63-text-secondary)',
        height: 420,
        padding: 16,
        maxWidth: '100%',
        width: 360,
      }}
    >
      The map stays usable behind the sheet.
      <Drawer defaultOpen modal={false} snapPoints={['148px', 1]}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Choose a ride</DrawerTitle>
            <DrawerDescription>Drag up for all options.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody style={{ color: 'var(--a63-text-secondary)' }}>
            Standard · 4 min away
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  ),
}

/* The four drawer directions. */
export const Directions: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12 }}>
      {drawerContract.directions.map(direction => (
        <Drawer direction={direction} key={direction}>
          <DrawerTrigger render={<Button variant="secondary">{direction}</Button>} />
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{direction} drawer</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>Direction: {direction}</DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
}

/* Right-to-left: `left` and `right` are screen edges, so a left drawer still
   docks to the left edge, slides in from it and swipes back towards it, while
   its content reads right to left. */
export const RightToLeft: Story = {
  render: () => {
    const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null)
    return (
      <UIProvider dir="rtl" lang="ar" ref={setPortalContainer}>
        <Drawer defaultOpen direction="left">
          <DrawerTrigger render={<Button variant="secondary">فتح الدرج</Button>} />
          <DrawerContent portalProps={{ container: portalContainer }}>
            <DrawerHeader>
              <DrawerTitle>المظهر</DrawerTitle>
              <DrawerDescription>اسحب نحو الحافة اليسرى للإغلاق.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>يقرأ المحتوى من اليمين إلى اليسار.</DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="primary">تم</Button>} />
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </UIProvider>
    )
  },
}

/*
 * The drawer content renders in a portal (raised overlay surface), so a matrix of
 * open sheets would stack over the whole page rather than read per-theme. The
 * always-visible, in-flow part is the trigger, so each theme cell renders a live
 * drawer whose trigger shows the token-driven chrome across all 4 DS themes.
 */
export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <ReviewCell
            key={`${theme}-${mode}`}
            label={`${theme} / ${mode}`}
            providerProps={{ mode, theme }}
          />
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <ReviewCell
        label="Web"
        providerProps={{ density: 'comfortable', designLanguage: 'web', input: 'pointer' }}
      />
      <ReviewCell
        label="iOS touch"
        providerProps={{ density: 'comfortable', designLanguage: 'ios', input: 'touch' }}
      />
      <ReviewCell
        label="Compact extension"
        providerProps={{
          density: 'compact',
          designLanguage: 'web',
          input: 'pointer',
          surface: 'mauve',
        }}
      />
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(drawerContract, null, 2)}
    </pre>
  ),
}
