/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** This build's id, from the buildManifest plugin (vite.config.ts). */
  readonly A63_BUILD_ID: string
}

declare module '*.css' {
  const content: Record<string, string>
  export default content
}

declare module '*.mdx' {
  import type { ComponentType } from 'react'

  const Component: ComponentType
  export default Component
}
