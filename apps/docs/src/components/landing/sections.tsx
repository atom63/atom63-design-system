import {
  Button,
  CopyButton,
  DialogFooter,
  Kbd,
  KbdGroup,
  NumberField,
  PropertyRow,
  ScrollArea,
  SegmentedControl,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  UIProvider,
} from '@atom63/ui-react'
import { Chart } from '@atom63/ui-react/chart'
import { Window, WindowBody, WindowTitleBar } from '@atom63/ui-react/desktop'
import {
  BRAND_OPTIONS,
  type BrandId,
  type OsSystem,
  THEME_OPTIONS,
  type ThemeId,
} from '@atom63/ui-react/theme'
import { Link } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { pathForDoc, pathForSlug } from '../../lib/doc-routing'
import { site } from '../../lib/site-meta'
import { HABIT_ROWS, HABITS, type HabitRow } from './habits'
import { INSTALL_COMMAND, LINKS } from './links'
import { NewTabLink } from './new-tab-link'
import { PACKAGE_PARTS } from './package-parts'

const noop = () => {}
const HABIT_ITEMS = HABITS.map(({ id, name }) => ({ label: name, value: id }))

type Mode = 'dark' | 'light'
type Density = 'comfortable' | 'compact'

/** A part of the page in its own look or mode: tokens follow the attribute, Tailwind's `dark:` the class. */
function scopeClass(mode: Mode, className: string): string {
  return `${mode} ${className}`
}

export function HabitsSection({
  onChange,
  os,
}: {
  onChange: (os: OsSystem) => void
  os: OsSystem
}) {
  return (
    <section className="landing-section landing-ways">
      <div className="landing-side">
        <h2>What changes between Mac and Windows</h2>
        <p>
          Set <code>os</code> once. Windows, menus, dialogs, lists and shortcuts follow it, in any
          look.
        </p>
        <SegmentedControl
          aria-label="Habits"
          items={HABIT_ITEMS}
          onValueChange={next => onChange(next as OsSystem)}
          value={os}
        />
      </div>
      <Table className="landing-ways-table" data-os={os}>
        <TableHeader>
          <TableRow>
            <TableHead>What you do</TableHead>
            <TableHead>Mac</TableHead>
            <TableHead>Windows</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {HABIT_ROWS.map(({ name, on }) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell>
                <Habit value={on.macos} />
              </TableCell>
              <TableCell>
                <Habit value={on.windows} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}

function Habit({ value }: { value: HabitRow['on'][OsSystem] }) {
  if (typeof value === 'string') return value
  return (
    <KbdGroup>
      {value.map(({ label, name }) => (
        <Kbd aria-label={name} key={name}>
          {label}
        </Kbd>
      ))}
    </KbdGroup>
  )
}

interface PrintSettings {
  border: boolean
  copies: number
  margin: number
  size: string
}

const PAPER = ['S', 'M', 'L'].map(size => ({ label: size, value: size }))

/** The same window once in every look the system has. They share one set of values. */
export function LooksSection({
  look,
  mode,
  onChange,
  os,
}: {
  look: ThemeId
  mode: Mode
  onChange: (look: ThemeId) => void
  os: OsSystem
}) {
  const [print, setPrint] = useState<PrintSettings>({
    border: true,
    copies: 2,
    margin: 12,
    size: 'M',
  })
  const patch = (next: Partial<PrintSettings>) => setPrint(current => ({ ...current, ...next }))

  return (
    <section className="landing-looks">
      <div className="landing-head">
        <h2>The same window in every look</h2>
        <p>
          Only <code>theme</code> is different.
        </p>
      </div>
      <ScrollArea
        aria-label="The same window in every look"
        orientation="horizontal"
        role="group"
        viewportClassName="landing-strip-viewport"
      >
        <div className="landing-strip">
          {THEME_OPTIONS.map(({ id, name }) => (
            <div className="landing-card" key={id}>
              <UIProvider
                className={scopeClass(mode, 'landing-wall landing-card-wall')}
                data-look={id}
                mode={mode}
                os={os}
                theme={id}
              >
                <Window active role="group">
                  <WindowTitleBar
                    onClose={noop}
                    onMaximize={noop}
                    onMinimize={noop}
                    title="Print"
                  />
                  <PrintForm onChange={patch} value={print} />
                </Window>
              </UIProvider>
              <div className="landing-card-foot">
                <h3>{name}</h3>
                {id === look ? (
                  <span>This page</span>
                ) : (
                  <Button
                    aria-label={`Use ${name} for this page`}
                    edge="end"
                    onClick={() => onChange(id)}
                    size="sm"
                    tone="muted"
                    variant="ghost"
                  >
                    Use this look
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </section>
  )
}

function PrintForm({
  onChange,
  value,
}: {
  onChange: (next: Partial<PrintSettings>) => void
  value: PrintSettings
}) {
  const id = useId()
  return (
    <div className="landing-print">
      <PropertyRow label="Size">
        <SegmentedControl
          aria-label="Size"
          fullWidth
          items={PAPER}
          onValueChange={size => onChange({ size })}
          value={value.size}
        />
      </PropertyRow>
      <PropertyRow label="Margin" value={`${value.margin} mm`}>
        <Slider
          aria-label="Margin"
          max={40}
          min={0}
          onValueChange={margin => onChange({ margin })}
          value={value.margin}
        />
      </PropertyRow>
      <PropertyRow label="Copies">
        <NumberField
          aria-label="Copies"
          max={99}
          min={1}
          onValueChange={copies => onChange({ copies: copies ?? 1 })}
          value={value.copies}
        />
      </PropertyRow>
      <PropertyRow label="Border" labelFor={id} orientation="horizontal">
        <Switch checked={value.border} id={id} onCheckedChange={border => onChange({ border })} />
      </PropertyRow>
      <DialogFooter variant="bare">
        <Button variant="outline">Cancel</Button>
        <Button variant="primary">Print</Button>
      </DialogFooter>
    </div>
  )
}

export function Os63Section() {
  return (
    <section>
      <div className="landing-head landing-head-row">
        <div>
          <h2>OS63, a desktop built with Atom63</h2>
          <p>It runs in the browser.</p>
        </div>
        <Button nativeButton={false} render={<NewTabLink href={LINKS.os63} />} variant="outline">
          Open OS63
        </Button>
      </div>
      <img
        alt="OS63 in dark mode: a file browser, the Settings window open on Appearance, and a dock"
        className="landing-os63"
        height={1600}
        loading="lazy"
        src="/landing/os63.webp"
        width={2560}
      />
    </section>
  )
}

const BRANDS = BRAND_OPTIONS.filter(({ id }) => id !== 'auto')
const DENSITIES = [
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Compact', value: 'compact' },
]
const MODES = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const ROOFS = [
  { label: 'North roof', values: [82, 64, 71, 48, 39, 22] },
  { label: 'South roof', values: [61, 70, 52, 57, 31, 28] },
]

export function TuneSection({ look, mode, os }: { look: ThemeId; mode: Mode; os: OsSystem }) {
  const [tune, setTune] = useState<{ brand: BrandId; density: Density; mode?: Mode }>({
    brand: 'green',
    density: 'comfortable',
  })
  // The window follows the page's mode until someone sets its own.
  const tunedMode = tune.mode ?? mode

  return (
    <section className="landing-section landing-tune">
      <div className="landing-side">
        <h2>Set the brand color, density and mode</h2>
        <p>Three more props. They work in every look.</p>
        <div className="landing-tune-set">
          <PropertyRow label="Brand color">
            <div aria-label="Brand color" className="landing-hues" role="group">
              {BRANDS.map(({ id, name }) => (
                <UIProvider
                  brand={id}
                  className={scopeClass(mode, 'landing-hue')}
                  key={id}
                  mode={mode}
                  theme={look}
                >
                  <button
                    aria-label={name}
                    aria-pressed={tune.brand === id}
                    onClick={() => setTune(current => ({ ...current, brand: id }))}
                    type="button"
                  />
                </UIProvider>
              ))}
            </div>
          </PropertyRow>
          <PropertyRow label="Density">
            <SegmentedControl
              aria-label="Density"
              fullWidth
              items={DENSITIES}
              onValueChange={density =>
                setTune(current => ({ ...current, density: density as Density }))
              }
              value={tune.density}
            />
          </PropertyRow>
          <PropertyRow label="Mode">
            <SegmentedControl
              aria-label="Mode"
              fullWidth
              items={MODES}
              onValueChange={next => setTune(current => ({ ...current, mode: next as Mode }))}
              value={tunedMode}
            />
          </PropertyRow>
        </div>
      </div>
      <UIProvider
        brand={tune.brand}
        className={scopeClass(tunedMode, 'landing-tune-view')}
        density={tune.density}
        mode={tunedMode}
        os={os}
        theme={look}
      >
        <Window active>
          <WindowTitleBar onClose={noop} onMaximize={noop} onMinimize={noop} title="Rainfall" />
          <WindowBody className="landing-rain">
            <Chart
              categories={MONTHS}
              categoryLabel="Month"
              formatTick={String}
              formatValue={value => `${value} mm`}
              label="Rainfall by month, sample data"
              series={ROOFS}
              type="bar"
            />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roof</TableHead>
                  <TableHead align="end">Total</TableHead>
                  <TableHead align="end">Wettest</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ROOFS.map(({ label, values }) => (
                  <TableRow key={label}>
                    <TableCell>{label}</TableCell>
                    <TableCell align="end">
                      {values.reduce((sum, value) => sum + value, 0)} mm
                    </TableCell>
                    <TableCell align="end">{MONTHS[values.indexOf(Math.max(...values))]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </WindowBody>
        </Window>
      </UIProvider>
    </section>
  )
}

export function PackageSection() {
  return (
    <section className="landing-section landing-parts">
      <h2>What is in the package</h2>
      <div className="landing-parts-lists">
        {PACKAGE_PARTS.map(({ name, parts }) => (
          <div key={name}>
            <h3>{name}</h3>
            <ul>
              {parts.map(({ label, page }) => (
                <li key={label}>
                  <Link to={pathForSlug(page)}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Button
        nativeButton={false}
        render={<Link to={pathForDoc('components')} />}
        variant="outline"
      >
        Browse the components
      </Button>
    </section>
  )
}

export function StartSection({ look, os }: { look: ThemeId; os: OsSystem }) {
  const provider = `<UIProvider theme="${look}" os="${os}">`
  const before = `import '@atom63/ui-react/styles.css'
import { Button, UIProvider } from '@atom63/ui-react'

export function App() {
  return (
    `
  const after = `
      <Button variant="primary">Save</Button>
    </UIProvider>
  )
}`
  return (
    <section className="landing-section landing-start">
      <div className="landing-side">
        <h2>Start with one provider</h2>
        <p>Needs React 19.2. It is a public beta, so APIs still change.</p>
        <div className="landing-actions">
          <Button
            nativeButton={false}
            render={<Link to={pathForSlug('start-installation')} />}
            size="lg"
            variant="primary"
          >
            Get started
          </Button>
          <Button
            nativeButton={false}
            render={<NewTabLink href={site.repository} />}
            size="lg"
            variant="outline"
          >
            GitHub
          </Button>
        </div>
      </div>
      <div className="landing-codes">
        <CodeBlock label="Copy the install command" value={INSTALL_COMMAND}>
          {INSTALL_COMMAND}
        </CodeBlock>
        <CodeBlock label="Copy the code" value={`${before}${provider}${after}`}>
          {before}
          <b>{provider}</b>
          {after}
        </CodeBlock>
      </div>
    </section>
  )
}

function CodeBlock({
  children,
  label,
  value,
}: {
  children: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="landing-code">
      <ScrollArea className="landing-code-scroll" orientation="horizontal">
        <pre>
          <code>{children}</code>
        </pre>
      </ScrollArea>
      <span className="landing-code-copy">
        <CopyButton label={label} size="icon-sm" value={value} variant="ghost" />
      </span>
    </div>
  )
}
