import type { Plugin } from 'vite'

export interface Atom63StylesOptions {
  /**
   * Every theme the app can show, nested ones and its own included. The others are left out of the
   * build. Leave it out to keep them all, as an app that lets people pick a theme has to.
   */
  themes?: ('modern' | 'aqua' | 'macos' | 'retro' | 'terminal' | 'windows' | (string & {}))[]
  /**
   * Components to keep although no client JavaScript or HTML entry names them, such as one only the
   * server renders: `['Card', 'Badge']`. The name is the block in its class, `a63-Card`.
   */
  keep?: string[]
  /**
   * The app has no server build, as an app served from its `index.html`. The whole stylesheet is then
   * left out of the build, which otherwise keeps it beside the pruned one for a server that links it
   * by its own name (`import href from './app.css?url'`). A server build with this set stops.
   */
  clientOnly?: boolean
}

/**
 * Ship only the Atom63 CSS an app uses. In a client build, it removes the recipes of components no
 * chunk names, and the themes left out of `themes`, and writes the rest so a browser matches it
 * faster. The dev server is untouched.
 */
export default function atom63Styles(options?: Atom63StylesOptions): Plugin
