import type { Plugin } from 'vite'

export interface Atom63StylesOptions {
  /**
   * Every theme the app can show, nested ones included. The others are left out of the build.
   * Leave it out to keep all four.
   */
  themes?: ('modern' | 'aqua' | 'retro' | 'terminal')[]
  /**
   * Components to keep although no client JavaScript or HTML entry names them, such as one only the
   * server renders: `['Card', 'Badge']`. The name is the block in its class, `a63-Card`.
   */
  keep?: string[]
}

/**
 * Ship only the Atom63 CSS an app uses. In a client build, it removes the recipes of components no
 * chunk names, and the themes left out of `themes`. The dev server is untouched.
 */
export default function atom63Styles(options?: Atom63StylesOptions): Plugin
