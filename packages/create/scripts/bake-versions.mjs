/**
 * Runs before `pnpm pack` and `pnpm publish`: writes versions.json, the
 * dependency versions a generated app installs, from this repo, so the
 * published starter needs no repo to read them from.
 */
import process from 'node:process'

import { bakeVersions } from '../src/generate.mjs'

const versions = bakeVersions()
process.stdout.write(`Wrote versions.json (${Object.keys(versions).length} packages).\n`)
