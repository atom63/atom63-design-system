import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaultClientConditions } from 'vite'
import { defineConfig } from 'vitest/config'

import { sharedTestOptions } from '../../config/vite/vitest-defaults'
import { componentPlatformsPlugin } from './vite-plugins/component-platforms'

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export default defineConfig({
  // Component pages import the platform data the docs build generates.
  plugins: [componentPlatformsPlugin(workspaceRoot)],
  resolve: {
    conditions: ['@atom63/source', ...defaultClientConditions],
  },
  test: {
    ...sharedTestOptions,
    environment: 'jsdom',
    globals: true,
  },
})
