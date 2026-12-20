import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { expect, it } from 'vitest'
import { commands } from 'vitest/browser'
import '../../../styles/src/index.css'
import '../styles.css'
import {
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardTitle,
  WidgetSurface,
  WidgetText,
  WidgetAvatar,
} from '../primitives'
import { WidgetStateFeedback } from '../state'
import { WidgetHostErrorFallback, WidgetHostLoadingShell, WidgetHostedShell } from '../runtime'
import { WidgetGrid } from '../layout'
import { WidgetImage } from '../widget-image'

const SIZES = ['small', 'medium', 'large'] as const
const ROLES = [
  'chrome',
  'label',
  'body',
  'name',
  'title',
  'headline',
  'stat',
  'display',
  'displayCompact',
] as const
const PROPS = [
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
  'text-transform',
  'color',
  'padding-top',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'row-gap',
  'column-gap',
  'width',
  'height',
  'margin-top',
  'margin-bottom',
  'background-color',
  'border-top-width',
  'border-top-color',
  'border-top-left-radius',
  'opacity',
  'text-align',
  'max-width',
  'min-height',
]

function Fixture() {
  return (
    <div>
      <div style={{ inlineSize: 600 }}>
        <WidgetGrid>
          <div />
          <div />
          <div />
        </WidgetGrid>
        <WidgetGrid columns={4} gap={8}>
          <div />
          <div />
        </WidgetGrid>
      </div>
      {[1, 0.734375].map(u =>
        SIZES.map(size => (
          <div
            key={`${u}${size}`}
            style={{ ['--widget-u' as string]: `${u}px`, inlineSize: 400, blockSize: 400 }}
          >
            <WidgetSurface size={size}>
              <WidgetCard size={size}>
                <WidgetCardHeader>
                  <WidgetCardTitle icon={<svg />}>GitHub</WidgetCardTitle>
                  <span>end</span>
                </WidgetCardHeader>
                <WidgetCardContent>
                  {ROLES.map(role => (
                    <WidgetText key={role} variant={role}>
                      {role}
                    </WidgetText>
                  ))}
                  <WidgetText variant="body" tone="muted">
                    muted
                  </WidgetText>
                </WidgetCardContent>
              </WidgetCard>
            </WidgetSurface>
            {(['loading', 'empty', 'error'] as const).map(state => (
              <WidgetStateFeedback
                key={state}
                size={size}
                state={state}
                copy={{ title: 'Could not load', description: 'Something went wrong' }}
                onRetry={() => undefined}
              />
            ))}
            <WidgetHostErrorFallback size={size} />
            <WidgetHostLoadingShell size={size} />
            <WidgetHostedShell size={size} contentKey="a" title="Title">
              content
            </WidgetHostedShell>
            <WidgetImage src="" alt="" />
            <WidgetAvatar size="md" src="" alt="A" />
          </div>
        ))
      )}
    </div>
  )
}

it('dumps', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  flushSync(() => createRoot(host).render(<Fixture />))
  await new Promise(r => setTimeout(r, 300))
  const out: Record<string, Record<string, string>> = {}
  const all = host.querySelectorAll<HTMLElement>('*')
  all.forEach((el, i) => {
    const cs = getComputedStyle(el)
    const key = `${i} ${el.tagName.toLowerCase()} ${(el.getAttribute('class') ?? '')
      .split(/\s+/)
      .filter(c => c.startsWith('a63-'))
      .join('.')} ${el.dataset.slot ?? ''}`
    out[key] = Object.fromEntries(PROPS.map(p => [p, cs.getPropertyValue(p)]))
  })
  await commands.writeFile(
    `./src/__dump/${import.meta.env.VITE_DUMP ?? 'out'}.json`,
    JSON.stringify(out, null, 1)
  )
  expect(all.length).toBeGreaterThan(10)
})
