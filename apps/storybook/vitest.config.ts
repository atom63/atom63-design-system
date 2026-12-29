import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaultClientConditions, defaultServerConditions } from 'vite'
import { defineConfig } from 'vitest/config'

import { sharedTestOptions } from '../../config/vite/vitest-defaults'
import { CRAFT_PROJECT, CraftBaselineReporter, craftCommands } from './craft/node'
import { visualCommands } from './visual/commands'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Playwright hides scrollbars, and so does a Mac with a trackpad. Windows shows them, and they take
// room there, so the screenshots do too: a stray native scrollbar is seen before it ships.
const showScrollbars = { ignoreDefaultArgs: process.env.VIS_HIDE ? [] : ['--hide-scrollbars'] }

// `storybook`: every story becomes a browser test that renders it (and runs
// its play function, if any) in Chromium.
// `visual`: the same stories, each compared against a committed screenshot.
// `craft`: the same stories, each checked for the runtime craft rules
// (craft/rules.ts); `craft-rules` tests those rules on fixtures.
// See
// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    ...sharedTestOptions,
    // The craft reporter checks and rewrites the runtime craft baseline.
    reporters: ['default', new CraftBaselineReporter()],
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: CRAFT_PROJECT,
          setupFiles: ['./.storybook/craft.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            commands: craftCommands,
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'craft-rules',
          include: ['craft/**/*.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        extends: true,
        // Workspace packages load from source, as they do in Storybook.
        resolve: { conditions: ['@atom63/source', ...defaultServerConditions] },
        ssr: { resolve: { conditions: ['@atom63/source', ...defaultServerConditions] } },
        test: {
          name: 'ssr',
          environment: 'node',
          include: ['ssr/**/*.test.tsx'],
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'cross-browser',
          // Render-only in Firefox and WebKit; axe runs in the Chromium project.
          setupFiles: ['./.storybook/render-only.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'firefox' }, { browser: 'webkit' }],
          },
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
            // A story tagged `no-visual` holds no baseline: its capture would be another
            // story's pixels (see README, "One baseline per picture").
            tags: { exclude: ['no-visual'] },
          }),
        ],
        test: {
          name: 'visual',
          setupFiles: ['./.storybook/visual.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            // The tester iframe is scaled down to fit this outer page, so make the
            // page large enough that captures stay at 1:1, even for a story that
            // visual.setup.ts grows to its full height.
            provider: playwright({
              launchOptions: showScrollbars,
              contextOptions: { reducedMotion: 'reduce', viewport: { width: 1280, height: 10000 } },
            }),
            instances: [{ browser: 'chromium', viewport: { width: 1280, height: 800 } }],
            commands: visualCommands,
            expect: {
              toMatchScreenshot: {
                comparatorName: 'pixelmatch',
                // The default 0.1 lets a border drift from grey 90% to 83%. This one catches a
                // step of the neutral ramp; baselines are taken and compared in one container.
                comparatorOptions: { allowedMismatchedPixels: 20, threshold: 0.02 },
                // One flat folder of `<story id>-<browser>-<platform>.png`, next to
                // this config rather than next to the story files in ui-react.
                resolveScreenshotPath: ({ arg, browserName, platform, ext, root }) =>
                  `${root}/visual/__screenshots__/${arg}-${browserName}-${platform}${ext}`,
                resolveDiffPath: ({ arg, browserName, platform, ext, root }) =>
                  `${root}/visual/__diff__/${arg}-${browserName}-${platform}${ext}`,
              },
            },
          },
        },
      },
      {
        extends: true,
        // `invariants`: every axis value a component contract lists, rendered
        // through the component's Playground story in both directions and modes
        // (invariants/contract-axes.test.ts). Loads stories like `a11y`.
        plugins: [react(), tailwindcss()],
        resolve: {
          conditions: ['@atom63/source', ...defaultClientConditions],
          dedupe: ['react', 'react-dom'],
        },
        test: {
          name: 'invariants',
          include: ['invariants/**/*.test.ts'],
          setupFiles: ['./.storybook/a11y.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            commands: visualCommands,
          },
        },
      },
      {
        extends: true,
        // `a11y`: the APG pattern contracts in @atom63/ui-foundation, played
        // against the stories bound to them (a11y/patterns.test.ts). Stories
        // load as portable stories with the Storybook preview applied, so this
        // project builds them the way main.ts does.
        plugins: [react(), tailwindcss()],
        resolve: {
          conditions: ['@atom63/source', ...defaultClientConditions],
          dedupe: ['react', 'react-dom'],
        },
        test: {
          name: 'a11y',
          include: ['a11y/**/*.test.ts'],
          setupFiles: ['./.storybook/a11y.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
