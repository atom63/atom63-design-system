import mdx from '@mdx-js/rollup'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import rehypePrettyCode from 'rehype-pretty-code'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { defaultClientConditions, defaultServerConditions, defineConfig, type Plugin } from 'vite'
// From source: the site builds without building ui-react first.
import { buildManifest } from '../../packages/ui-react/src/inform/vite'
import { changelogDataPlugin } from './vite-plugins/changelog-data'
import { componentPlatformsPlugin } from './vite-plugins/component-platforms'
import { llmsTxtPlugin } from './vite-plugins/llms-txt'
import { pageMetaPlugin } from './vite-plugins/page-meta'
import { mdxBlockPropsPlugin } from './vite-plugins/mdx-block-props'
import { remarkRepoDocLinks } from './vite-plugins/repo-docs'

const docsRoot = path.dirname(fileURLToPath(import.meta.url))

/**
 * Stories import their package's whole stylesheet so they render on their own
 * in Storybook. The site already loads the tokens and recipes and generates
 * the utilities, and a second copy, loaded with a component page's preview,
 * re-declares utilities after the site's responsive ones: `.hidden` then beats
 * `md:flex`, and the header loses its section links and search. Stories get an
 * empty stylesheet here instead.
 */
const STORY_STYLESHEETS = new Set(['@atom63/ui-react/styles.css', '@atom63/mdx/styles/index.css'])
const EMPTY_STORY_STYLESHEET = '\0docs-empty-story-stylesheet.css'

function storyStylesheets(): Plugin {
  return {
    enforce: 'pre',
    load: id => (id === EMPTY_STORY_STYLESHEET ? '' : null),
    name: 'docs-story-stylesheets',
    resolveId: (source, importer) =>
      STORY_STYLESHEETS.has(source) && importer?.endsWith('.stories.tsx')
        ? EMPTY_STORY_STYLESHEET
        : null,
  }
}
const workspaceRoot = path.resolve(docsRoot, '../..')

export default defineConfig({
  resolve: {
    // Resolve the workspace @atom63/* packages to source so docs track edits live.
    conditions: ['@atom63/source', ...defaultClientConditions],
    // @mdx-js/react too: repository Markdown under docs/ is compiled outside this
    // app, and its provider import must resolve from here.
    dedupe: ['react', 'react-dom', '@mdx-js/react'],
  },
  // The prerender build (src/entry-server.tsx): bundle the workspace packages
  // from source, as the client does, and load the rest from node_modules.
  ssr: {
    noExternal: [/^@atom63\//],
    resolve: {
      conditions: ['@atom63/source', ...defaultServerConditions],
      externalConditions: ['@atom63/source'],
    },
  },
  plugins: [
    storyStylesheets(),
    TanStackRouterVite({
      quoteStyle: 'single',
      autoCodeSplitting: false,
    }),
    mdx({
      providerImportSource: '@mdx-js/react',
      remarkPlugins: [
        remarkFrontmatter,
        remarkMdxFrontmatter,
        remarkGfm,
        // Repository Markdown published as doc pages; see vite-plugins/repo-docs.ts.
        remarkRepoDocLinks({ pagesDir: path.join(docsRoot, 'src/pages'), workspaceRoot }),
      ],
      rehypePlugins: [
        [
          rehypePrettyCode,
          {
            defaultLang: 'tsx',
            keepBackground: false,
            // Same themes as @atom63/mdx code blocks; see use-shiki-highlight.ts.
            theme: { dark: 'github-dark-dimmed', light: 'github-light-high-contrast' },
          },
        ],
      ],
    }),
    react(),
    tailwindcss(),
    changelogDataPlugin(workspaceRoot),
    componentPlatformsPlugin(workspaceRoot),
    llmsTxtPlugin(docsRoot),
    pageMetaPlugin(docsRoot),
    mdxBlockPropsPlugin(),
    // The build id an open tab compares with the live one (useAppUpdate in routes/__root.tsx).
    buildManifest(),
  ],
  server: {
    port: 6200,
  },
})
