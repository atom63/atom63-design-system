import type { StoryModule } from '../components/component-reference-page'

/* Each template's stories and source, keyed by template id (its folder name). */
const storyModules = import.meta.glob<StoryModule>(
  '../../../../packages/templates/src/{pages,blocks}/*/*.stories.tsx'
)
const sources = import.meta.glob<string>(
  [
    '../../../../packages/templates/src/{pages,blocks}/*/*.tsx',
    '!**/*.stories.tsx',
    '!**/*.test.tsx',
  ],
  { import: 'default', query: '?raw' }
)

function templateId(path: string): string | null {
  const match = /\/(?:pages|blocks)\/([^/]+)\/([^/]+?)(?:\.stories)?\.tsx$/.exec(path)
  return match && match[1] === match[2] ? match[1] : null
}

function byTemplateId<T>(modules: Record<string, T>): Map<string, T> {
  const entries = Object.entries(modules).flatMap(([path, value]) => {
    const id = templateId(path)
    return id ? [[id, value] as const] : []
  })
  return new Map(entries)
}

export const templateStoryLoaders = byTemplateId(storyModules)
export const templateSourceLoaders = byTemplateId(sources)
