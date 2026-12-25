import atom63Styles from '@atom63/styles/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The build ships the CSS of the components and themes the app uses. Add a theme here to use it.
    atom63Styles({ themes: ['modern'] }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
