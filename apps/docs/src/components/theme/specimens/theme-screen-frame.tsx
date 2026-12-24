import { useContext } from 'react'
import { PaneContext } from './kit'

/** One full-screen component in a document of its own, at a phone's height. */
export function ThemeScreenFrame({ label, screenId }: { label: string; screenId: string }) {
  const { mode, theme } = useContext(PaneContext)
  return (
    <iframe
      className="h-[30rem] w-full rounded-lg border border-border"
      loading="lazy"
      src={`/preview/screen/${screenId}?theme=${theme}&mode=${mode}`}
      title={`${label} in ${theme}, ${mode}`}
    />
  )
}
