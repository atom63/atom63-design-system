import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import '../../../styles/src/index.css'
import '../../../ui-react/src/styles/recipes.css'
import '../styles.css'
import { WidgetSurface } from '../primitives'
import { WidgetStateFeedback } from '../state'
import { WidgetHostErrorFallback } from '../runtime'

function Tile({
  size,
  children,
}: {
  size: 'small' | 'medium' | 'large'
  children: React.ReactNode
}) {
  const w = size === 'small' ? 256 : 528
  const h = size === 'large' ? 528 : 256
  return (
    <div style={{ inlineSize: w, blockSize: h, ['--widget-u' as string]: '1px' }}>
      <WidgetSurface
        size={size}
        className="a63-WidgetSurface"
        style={{ inlineSize: '100%', blockSize: '100%' }}
      >
        {children}
      </WidgetSurface>
    </div>
  )
}

it('shoots', async () => {
  const host = document.createElement('div')
  host.id = 'shot'
  host.style.cssText =
    'display:flex;gap:24px;padding:24px;background:var(--a63-surface-page);inline-size:max-content'
  document.body.append(host)
  flushSync(() =>
    createRoot(host).render(
      <>
        <Tile size="small">
          <WidgetStateFeedback
            size="small"
            state="empty"
            copy={{
              title: 'Nothing played yet',
              description: 'Songs you play on Spotify show up here.',
            }}
          />
        </Tile>
        <Tile size="small">
          <WidgetStateFeedback
            size="small"
            state="error"
            copy={{ title: 'Could not load', description: 'x' }}
            onRetry={() => undefined}
          />
        </Tile>
        <Tile size="medium">
          <WidgetHostErrorFallback
            size="medium"
            title="Weather"
            message="This widget stopped working."
            onRetry={() => undefined}
          />
        </Tile>
      </>
    )
  )
  await page.viewport(1400, 900)
  await new Promise(r => setTimeout(r, 500))
  await page.screenshot({ path: `./${import.meta.env.VITE_DUMP}.png`, element: host })
  expect(host.childElementCount).toBe(3)
})
