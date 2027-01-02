import { createThemeProvider } from '@atom63/ui-react/theme'

/** Where the reader's light or dark is kept. index.html reads it too, before the first paint. */
export const MODE_STORAGE_KEY = 'ds-theme'

export const { ThemeProvider, useTheme } = createThemeProvider({
  storageKey: MODE_STORAGE_KEY,
  defaultTheme: 'dark',
  modes: ['light', 'dark', 'system'],
  viewTransition: false,
})
