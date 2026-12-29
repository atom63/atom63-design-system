import { playwright } from '@vitest/browser-playwright'
import react from '@vitejs/plugin-react'
import { defaultClientConditions } from 'vite'
import { defineConfig } from 'vitest/config'
import type { BrowserCommand } from 'vitest/node'

import { sharedTestOptions } from '../../config/vite/vitest-defaults'

/** Turns the reader's reduced-motion setting on, or back to the browser's own with `null`. */
const emulateReducedMotion: BrowserCommand<[value: 'reduce' | null]> = async (context, value) => {
  if (context.provider.name !== 'playwright') return
  await context.page.emulateMedia({ reducedMotion: value })
}

// The tests that need a real browser: layout, scrolling and real focus. Only *.browser.test.tsx
// files are collected; `vitest.config.ts` runs the rest in jsdom. `test:browser` runs them in
// Chromium, `test:cross-browser` in Firefox and WebKit.
export default defineConfig({
  plugins: [react()],
  resolve: {
    conditions: ['@atom63/source', ...defaultClientConditions],
  },
  test: {
    ...sharedTestOptions,
    globals: true,
    include: ['src/**/*.browser.test.tsx'],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      commands: { emulateReducedMotion },
      instances: [
        {
          browser: 'chromium',
          // Playwright hides scrollbars; showing them tests what Windows draws.
          provider: playwright({
            launchOptions: {
              ignoreDefaultArgs: ['--hide-scrollbars'],
              ...(process.env.PW_CHROMIUM && { executablePath: process.env.PW_CHROMIUM }),
            },
          }),
        },
        { browser: 'firefox' },
        { browser: 'webkit' },
      ],
    },
  },
})
