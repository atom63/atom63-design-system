// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { ignoreOptionalChunkErrors } from './optional-chunk'

it('keeps only the optional chunk from the listener that reloads the page', () => {
  const stop = ignoreOptionalChunkErrors()
  const reload = vi.fn()
  window.addEventListener('vite:preloadError', reload)
  const fail = (file: string) => {
    const event = new Event('vite:preloadError', { cancelable: true })
    const message = `Failed to fetch dynamically imported module: https://a.test/assets/${file}`
    window.dispatchEvent(Object.assign(event, { payload: new Error(message) }))
  }
  fail('scene-Z6Dbt4Nz.js')
  expect(reload).not.toHaveBeenCalled()
  fail('home-tJw4wOEh.js')
  expect(reload).toHaveBeenCalledOnce()
  window.removeEventListener('vite:preloadError', reload)
  stop()
})
