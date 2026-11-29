import { defineConfig } from '@playwright/test'

/**
 * Screenshots of the docs pages people land on, compared against committed
 * Linux baselines. Run on a built site (`pnpm --filter @atom63/docs build`).
 * Baselines are made and compared only in the pinned Playwright container,
 * because font rendering differs across operating systems: CI's `docs-visual`
 * job compares, and the "Visual regression" workflow regenerates them.
 */
export default defineConfig({
  testDir: '.',
  // `.visual.ts`, so Vitest's `*.spec.ts` pattern leaves these files alone.
  testMatch: '*.visual.ts',
  outputDir: './__results__',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never', outputFolder: './__report__' }]]
    : 'list',
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:6310',
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 },
  },
  webServer: {
    command: 'pnpm exec vite preview --port 6310 --strictPort --host 127.0.0.1',
    cwd: '..',
    url: 'http://127.0.0.1:6310',
    reuseExistingServer: !process.env.CI,
  },
})
