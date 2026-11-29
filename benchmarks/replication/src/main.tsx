import './styles.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { screens } from './screens'

/*
 * The harness: ?screen=<id>&theme=<theme>&mode=<light|dark>. It sets the
 * theme and mode on <html> and renders one screen with nothing around it, so
 * a screenshot shows only what the screen built from the design system.
 */
const params = new URLSearchParams(window.location.search)
const themes = ['modern', 'aqua', 'retro', 'terminal']
const theme = themes.find(value => value === params.get('theme')) ?? 'modern'
const mode = params.get('mode') === 'dark' ? 'dark' : 'light'
const html = document.documentElement
html.dataset.a63Theme = theme
html.dataset.a63Mode = mode
html.classList.toggle('dark', mode === 'dark')
html.classList.toggle('light', mode === 'light')

const id = params.get('screen')
const Screen = screens.find(screen => screen.id === id)?.Component

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    {Screen ? (
      <Screen />
    ) : (
      <main className="p-6">
        <h1 className="text-xl font-semibold">Replication benchmark</h1>
        <ul className="mt-4 list-disc ps-6">
          {screens.map(screen => (
            <li key={screen.id}>
              <a className="underline" href={`?screen=${screen.id}`}>
                {screen.id}
              </a>
            </li>
          ))}
        </ul>
      </main>
    )}
  </StrictMode>
)
