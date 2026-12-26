import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/controls/index.ts', 'src/react/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'zustand'],
  treeshake: true,
})
