import react from '@vitejs/plugin-react'
import { defaultClientConditions } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'

import { sharedTestOptions } from '../../config/vite/vitest-defaults'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Test against workspace source for @atom63/ui-foundation, not its built dist.
    conditions: ['@atom63/source', ...defaultClientConditions],
  },
  test: {
    ...sharedTestOptions,
    environment: 'jsdom',
    // *.browser.test.tsx need a real browser: vitest.browser.config.ts runs them.
    // *.cascade.test.ts drive Chromium from Node: vitest.cascade.config.ts runs them.
    exclude: [...configDefaults.exclude, 'src/**/*.browser.test.tsx', 'src/**/*.cascade.test.ts'],
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
