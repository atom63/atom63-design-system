import { playwright } from '@vitest/browser-playwright'
import react from '@vitejs/plugin-react'
import { defaultClientConditions } from 'vite'
import { defineConfig } from 'vitest/config'

import { sharedTestOptions } from '../../config/vite/vitest-defaults'

// The tests that need a real browser: layout, scrolling and real focus. Only *.browser.test.tsx
// files are collected; `vitest.config.ts` runs the rest in jsdom.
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
      provider: playwright(
        process.env.PW_CHROMIUM
          ? { launchOptions: { executablePath: process.env.PW_CHROMIUM } }
          : undefined
      ),
      headless: true,
      instances: [{ browser: 'chromium' }],
    },
  },
})
