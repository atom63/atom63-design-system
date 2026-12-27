/** The parts of a Vite plugin this one uses, so the package needs no dependency on Vite. */
export interface BuildManifestPlugin {
  name: string
  config: () => { define: Record<string, string> }
  generateBundle: (this: {
    emitFile: (file: { type: 'asset'; fileName: string; source: string }) => unknown
  }) => void
}

export interface BuildManifestOptions {
  /**
   * The build id. Default: the commit on Vercel (`VERCEL_GIT_COMMIT_SHA`, so redeploying
   * one commit does not prompt open tabs), else `GITHUB_SHA`, else the build time.
   */
  buildId?: string
  /** The manifest's file name in the build output. Default `build-manifest.json`. */
  fileName?: string
}

// The one Node global this module reads; the package's types stay free of Node's.
declare const process: { env: Record<string, string | undefined> }

/** The build id the plugin picks when none is given. */
export function defaultBuildId(env: Record<string, string | undefined> = process.env): string {
  const commit = env.VERCEL_GIT_COMMIT_SHA || env.GITHUB_SHA
  return commit ? commit.slice(0, 12) : Date.now().toString(36)
}

/**
 * Stamps each build with an id: defines `import.meta.env.A63_BUILD_ID` for the client and
 * writes `{ "buildId": … }` to `/build-manifest.json`, which `watchForUpdates` compares.
 * Serve the manifest uncached (`Cache-Control: max-age=0, must-revalidate`).
 */
export function buildManifest(options: BuildManifestOptions = {}): BuildManifestPlugin {
  const buildId = options.buildId ?? defaultBuildId()
  const fileName = options.fileName ?? 'build-manifest.json'
  return {
    name: 'atom63-build-manifest',
    config() {
      return { define: { 'import.meta.env.A63_BUILD_ID': JSON.stringify(buildId) } }
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName, source: JSON.stringify({ buildId }) })
    },
  }
}
