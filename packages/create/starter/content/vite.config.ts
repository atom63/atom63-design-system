import atom63Styles from '@atom63/styles/vite'
import mdx from '@mdx-js/rollup'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    // MDX first, so its output goes through the React plugin like any other component.
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
      }),
    },
    react({ include: /\.(mdx|tsx?)$/ }),
    tailwindcss(),
    // The build ships the CSS of the components the app uses. With one theme, list it to drop the rest:
    // atom63Styles({ themes: ['modern'], clientOnly: true }). Remove clientOnly if you add a server build.
    atom63Styles({ clientOnly: true }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
