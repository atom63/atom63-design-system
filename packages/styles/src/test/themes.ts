// The theme registry (one folder per theme in packages/design/tokens/themes), read at build time,
// so every check that walks the themes covers a new theme folder without being edited.

interface ThemeEntry {
  name: string
  summary: string
  default?: true
  modeSplit: boolean
}

const folders = import.meta.glob<ThemeEntry>('../../../design/tokens/themes/*/theme.json', {
  eager: true,
  import: 'default',
})

/** Every theme, the default first and the rest by id (the order of the generated registry). */
export const themes = Object.entries(folders)
  .map(([file, entry]) => ({ ...entry, id: file.split('/').at(-2) ?? '' }))
  .sort(
    (a, b) => Number(b.default === true) - Number(a.default === true) || a.id.localeCompare(b.id)
  )

/** The theme ids, the default first. */
export const themeIds: readonly string[] = themes.map(theme => theme.id)
