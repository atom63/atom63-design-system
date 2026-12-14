import { defineConfig } from 'tsup'

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/react/index.ts',
    'src/surfaces/index.ts',
    'src/updates/index.ts',
    'src/vite/index.ts',
  ],
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom', '@atom63/ui-react'],
  treeshake: true,
})
