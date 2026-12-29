import atom63Styles from '@atom63/styles/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The build ships the CSS of the components the app uses. With one theme, list it to drop the rest:
    // atom63Styles({ themes: ['modern'], clientOnly: true }). Remove clientOnly if you add a server build.
    atom63Styles({ clientOnly: true }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
