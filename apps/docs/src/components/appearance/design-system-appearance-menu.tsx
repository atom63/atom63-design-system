import { AppearanceMenu, type AppearanceSectionId } from '@atom63/ui-react/theme'
import { useSiteAppearance } from './site-appearance'

/** The docs surface exposes these axes; mode comes from the theme-context. */
const DS_SECTIONS: readonly AppearanceSectionId[] = [
  'mode',
  'theme',
  'brand',
  'surface',
  'surfaceTint',
  'typeScale',
  'radius',
]

export function DesignSystemAppearanceMenu() {
  const { controller } = useSiteAppearance()

  return (
    <AppearanceMenu
      autoBrand={false}
      controller={controller}
      description="Adjust the docs surface, accent, type, and density."
      sections={DS_SECTIONS}
      showTrigger={false}
      title="Appearance"
    />
  )
}
