/** The shared scans, run once per file whichever rules read them. */
import { scanSource } from '../core/craft.mjs'
import { findSyntaxEscapes } from '../core/escapes.mjs'
import { findUnlabelledIconControls } from '../core/labels.mjs'
import { findWarnings } from '../core/warnings.mjs'
import { knownTokens, roles, tiers } from './data.mjs'
import { perFile } from './define.mjs'

export const escapesOf = perFile(text => findSyntaxEscapes(text))
export const craftOf = perFile(text => scanSource(text, { knownTokens, roles, tiers }))
export const warningsOf = perFile(text => findWarnings(text))
export const unlabelledOf = perFile(text => findUnlabelledIconControls(text))
