import { react } from '@atom63/eslint-config/react'

/*
 * @atom63/desktop — the window of a desktop app and its system controls.
 * React package with a tsconfig, so the shared preset runs type-aware.
 */
export default react({ tsconfigRootDir: import.meta.dirname })
