import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
export default defineConfig({
  root: process.env.WROOT,
  test: {
    include: [`src/__dump/${process.env.WTEST ?? 'dump'}.browser.test.tsx`],
    browser: {
      enabled: true,
      provider: playwright({ launchOptions: { executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] } }),
      headless: true,
      viewport: { width: 1400, height: 900 },
      instances: [{ browser: 'chromium' }],
    },
  },
})
