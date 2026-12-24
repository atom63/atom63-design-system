import type { ThemeSpecimenGroup } from './kit'
import { ThemeScreenFrame } from './theme-screen-frame'
import { themeScreens } from './screens'

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'full-screen',
    title: 'Full screen',
    specimens: themeScreens.map(({ covers, id, label }) => ({
      covers,
      label,
      Specimen: () => <ThemeScreenFrame label={label} screenId={id} />,
    })),
  },
]

export default groups
