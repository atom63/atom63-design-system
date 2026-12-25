import {
  type SidebarNavTreeTone,
  sidebarNavTreeContract,
  sidebarNavTreeTones,
  themes,
} from '@atom63/ui-foundation'
import {
  Sidebar,
  SidebarContent,
  SidebarNavCollapsibleItem,
  SidebarNavGroup,
  SidebarNavLinkItem,
  SidebarNavSubLinkItem,
  SidebarNavSubList,
  SidebarProvider,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CreditCard, FileText, Inbox, LineChart } from 'lucide-react'
import { forwardRef, useState } from 'react'
import type { ComponentProps } from 'react'

const meta = {
  title: 'UI React/SidebarNavTree',
  component: SidebarNavGroup,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SidebarNavGroup>

export default meta
// Render-only stories: they build their own props, so no required args apply.
type Story = StoryObj

function Tree({ tone }: { tone?: SidebarNavTreeTone }) {
  const [open, setOpen] = useState(true)
  return (
    <SidebarProvider>
      <Sidebar aria-label={`${tone ?? 'default'} navigation`} collapsible="none">
        <SidebarContent>
          <SidebarNavGroup label="Getting started">
            <SidebarNavLinkItem isActive tone={tone}>
              <a href="#intro">Introduction</a>
            </SidebarNavLinkItem>
            <SidebarNavLinkItem tone={tone}>
              <a href="#install">Installation</a>
            </SidebarNavLinkItem>
            <SidebarNavCollapsibleItem
              label="Components"
              link={<a href="#components">Components</a>}
              onOpenChange={setOpen}
              open={open}
              tone={tone}
            >
              <SidebarNavSubList>
                <SidebarNavSubLinkItem tone={tone}>
                  <a href="#button">Button</a>
                </SidebarNavSubLinkItem>
                <SidebarNavSubLinkItem isActive tone={tone}>
                  <a href="#sidebar">Sidebar</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

export const Playground: Story = {
  render: ({ tone }: { tone?: SidebarNavTreeTone }) => <Tree tone={tone} />,
}

function SectionOnlyTree() {
  const [open, setOpen] = useState(true)
  return (
    <SidebarProvider>
      <Sidebar collapsible="none">
        <SidebarContent>
          <SidebarNavGroup label="Articles">
            <SidebarNavCollapsibleItem label="Foundations" onOpenChange={setOpen} open={open}>
              <SidebarNavSubList>
                <SidebarNavSubLinkItem isActive>
                  <a href="#tokens">Tokens as decisions</a>
                </SidebarNavSubLinkItem>
                <SidebarNavSubLinkItem>
                  <a href="#themes">Themes</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

/** Sections without a page of their own: the whole row is the toggle. */
export const SectionWithoutLink: Story = {
  render: () => <SectionOnlyTree />,
}

function FoldingTree() {
  const [payments, setPayments] = useState(false)
  const [reporting, setReporting] = useState(true)
  return (
    <SidebarProvider>
      <Sidebar collapsible="none">
        <SidebarContent>
          <SidebarNavGroup collapsible label="Workspace">
            <SidebarNavLinkItem isActive>
              <a href="#inbox">
                <Inbox aria-hidden />
                <span>Inbox</span>
              </a>
            </SidebarNavLinkItem>
            <SidebarNavLinkItem>
              <a href="#docs">
                <FileText aria-hidden />
                <span>Documents</span>
              </a>
            </SidebarNavLinkItem>
          </SidebarNavGroup>
          <SidebarNavGroup collapsible label="Products">
            <SidebarNavCollapsibleItem
              icon={<CreditCard aria-hidden />}
              label="Payments"
              onOpenChange={setPayments}
              open={payments}
            >
              <SidebarNavSubList>
                <SidebarNavSubLinkItem>
                  <a href="#transactions">Transactions</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
            <SidebarNavCollapsibleItem
              icon={<LineChart aria-hidden />}
              label="Reporting"
              onOpenChange={setReporting}
              open={reporting}
            >
              <SidebarNavSubList>
                <SidebarNavSubLinkItem isActive>
                  <a href="#overview">Overview</a>
                </SidebarNavSubLinkItem>
                <SidebarNavSubLinkItem>
                  <a href="#reports">Reports</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
          </SidebarNavGroup>
          <SidebarNavGroup collapsible defaultOpen={false} label="Try">
            <SidebarNavLinkItem>
              <a href="#import">Import</a>
            </SidebarNavLinkItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

/** Group labels that fold their group, and section rows with icons. */
export const CollapsibleGroups: Story = {
  render: () => <FoldingTree />,
}

/* A router-style link, as a routing library ships one. It spreads the props it
   receives onto the anchor and forwards its ref, so an item can pass it its
   class, data attributes and ref. A wrapper that drops them loses the styling. */
const RouterLink = forwardRef<HTMLAnchorElement, ComponentProps<'a'> & { to: string }>(
  function RouterLink({ children, to, ...props }, ref) {
    return (
      <a ref={ref} href={to} {...props}>
        {children}
      </a>
    )
  }
)

function LinkPropsTree() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="none">
        <SidebarContent>
          <SidebarNavGroup label="Props">
            <SidebarNavLinkItem href="#inbox" icon={<Inbox aria-hidden />} isActive>
              Inbox
            </SidebarNavLinkItem>
            <SidebarNavLinkItem href="#docs" icon={<FileText aria-hidden />}>
              Documents
            </SidebarNavLinkItem>
          </SidebarNavGroup>
          <SidebarNavGroup label="Router link">
            <SidebarNavLinkItem
              icon={<CreditCard aria-hidden />}
              render={<RouterLink to="#payments" />}
            >
              Payments
            </SidebarNavLinkItem>
            <SidebarNavLinkItem>
              <RouterLink to="#reporting">
                <LineChart aria-hidden />
                <span>Reporting</span>
              </RouterLink>
            </SidebarNavLinkItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

/**
 * Pass `href` and `icon` and the item renders the anchor. For a router link, pass
 * it as `render`, or as the child: either way the component must spread the props
 * it receives onto the element it renders and forward its ref.
 */
export const LinkProps: Story = {
  render: () => <LinkPropsTree />,
}

function CompactTree() {
  const [open, setOpen] = useState(true)
  return (
    <SidebarProvider style={{ minHeight: 0 }}>
      <Sidebar collapsible="none" role="none">
        <SidebarContent>
          <SidebarNavGroup label="Docs">
            <SidebarNavLinkItem isActive>
              <a href="#intro">Introduction</a>
            </SidebarNavLinkItem>
            <SidebarNavCollapsibleItem
              label="Components"
              link={<a href="#components">Components</a>}
              onOpenChange={setOpen}
              open={open}
            >
              <SidebarNavSubList>
                <SidebarNavSubLinkItem isActive>
                  <a href="#sidebar">Sidebar</a>
                </SidebarNavSubLinkItem>
              </SidebarNavSubList>
            </SidebarNavCollapsibleItem>
          </SidebarNavGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

/* tone sets the active row: neutral (the default) is a full neutral plate with
   primary text, accent is accent text on a clear row. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {sidebarNavTreeTones.map(tone => (
        <div key={tone} style={{ width: 260 }}>
          <Tree tone={tone} />
        </div>
      ))}
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              data-testid="theme-row"
              style={{
                alignItems: 'flex-start',
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--a63-text-primary)',
                display: 'flex',
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <div style={{ width: 240 }}>
                <CompactTree />
              </div>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
  // Each theme x mode row stays compact, so all eight fit in the capture.
  play: ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll('[data-testid="theme-row"]')
    if (rows.length !== themes.length * 2) {
      throw new Error(`Expected ${themes.length * 2} theme rows, got ${rows.length}`)
    }
    for (const row of rows) {
      const { height } = row.getBoundingClientRect()
      if (height >= 400) throw new Error(`Expected a compact theme row, got ${height}px`)
    }
  },
}

export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <UIProvider designLanguage="web" input="pointer">
        <EndpointTree label="Web" />
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <EndpointTree label="iOS touch" />
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <EndpointTree label="Compact extension" />
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(sidebarNavTreeContract, null, 2)}
    </pre>
  ),
}

function EndpointTree({ label }: { label: string }) {
  return (
    <div
      style={{
        background: 'var(--a63-surface-panel)',
        color: 'var(--a63-text-primary)',
        display: 'grid',
        gap: 8,
        padding: 12,
        width: 280,
      }}
    >
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
      <CompactTree />
    </div>
  )
}
