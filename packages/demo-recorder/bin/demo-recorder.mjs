#!/usr/bin/env node
// Runs the TypeScript CLI (and the project's demo.config.ts) through tsx, so neither needs a build step.
import { register } from 'tsx/esm/api'

register()
await import('../src/cli.ts')
