import { useEffect, useState } from 'react'
import type { HighlighterCore } from 'shiki/core'

const languageAliases: Record<string, string> = {
  cjs: 'javascript',
  htm: 'html',
  js: 'javascript',
  jsx: 'jsx',
  md: 'markdown',
  mdx: 'markdown',
  mjs: 'javascript',
  shell: 'bash',
  sh: 'bash',
  ts: 'typescript',
  tsx: 'tsx',
  yml: 'yaml',
}

// One dynamic import per grammar, so a page downloads only the languages it shows.
const grammarLoaders = {
  bash: () => import('shiki/langs/bash.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  swift: () => import('shiki/langs/swift.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
}

type SupportedLanguage = keyof typeof grammarLoaders

const allLanguages = Object.keys(grammarLoaders) as SupportedLanguage[]

function isSupportedLanguage(name: string): name is SupportedLanguage {
  return Object.hasOwn(grammarLoaders, name)
}

// The grammars the Markdown grammar hands a fence to, by the names it accepts on the fence. They
// are not `languageAliases`: it reads a `jsx` fence with the JavaScript grammar, for one.
const markdownFenceLanguages: [RegExp, SupportedLanguage][] = [
  [
    /^(?:shell|sh|bash|zsh|bashrc|bash_profile|bash_login|profile|bash_logout|\.textmate_init)$/,
    'bash',
  ],
  [/^css(?:\.erb)?$/, 'css'],
  [/^(?:patch|diff|rej)$/, 'diff'],
  [/^(?:html?|shtml|xhtml|inc|tmpl|tpl|php[345]?|phpt|phtml|aw|ctp)$/, 'html'],
  [/^(?:jsx?|javascript|es6|mjs|cjs|dataviewjs)$/, 'javascript'],
  [/^(?:json5?|sublime-[a-z]+)$/, 'json'],
  [/^swift$/, 'swift'],
  [/^tsx$/, 'tsx'],
  [/^(?:typescript|ts)$/, 'typescript'],
  [/^ya?ml$/, 'yaml'],
]

/** The grammars `code` needs: its own, and in Markdown those of its fences and front matter. */
function languagesIn(code: string, language: SupportedLanguage): SupportedLanguage[] {
  if (language !== 'markdown') {
    return [language]
  }
  const languages = new Set<SupportedLanguage>([language])
  if (code.startsWith('---')) {
    languages.add('yaml')
  }
  for (const [, name = ''] of code.matchAll(/(?:`{3,}|~{3,})\s*(?:\{\.)?([\w.-]+)/g)) {
    const match = markdownFenceLanguages.find(([names]) => names.test(name.toLowerCase()))
    if (match) {
      languages.add(match[1])
    }
  }
  return [...languages]
}

// The highlighter and each grammar load once. A failed load is forgotten, so the next block retries.
let pendingCore: Promise<HighlighterCore> | null = null
let instance: HighlighterCore | null = null
const pendingLanguages = new Map<SupportedLanguage, Promise<void>>()
const loadedLanguages = new Set<SupportedLanguage>()

const MAX_CACHE_ENTRIES = 200
const htmlCache = new Map<string, string>()

function getCore(): Promise<HighlighterCore> {
  pendingCore ??= (async () => {
    // Awaited here, all together: Shiki awaits a promise it is handed only after others, so one
    // that failed meanwhile would be an unhandled rejection, and Shiki keeps a failed wasm load.
    const [{ createHighlighterCore }, { createOnigurumaEngine }, wasm, ...themes] =
      await Promise.all([
        import('shiki/core'),
        import('shiki/engine/oniguruma'),
        import('shiki/wasm'),
        import('shiki/themes/github-dark-dimmed.mjs'),
        // The high-contrast light theme is the only GitHub light theme whose
        // token colors all reach 4.5:1 on every light page surface.
        import('shiki/themes/github-light-high-contrast.mjs'),
      ])
    return createHighlighterCore({ themes, langs: [], engine: createOnigurumaEngine(wasm) })
  })().catch((error: unknown) => {
    pendingCore = null
    throw error
  })
  return pendingCore
}

function loadLanguage(language: SupportedLanguage): Promise<void> {
  let pending = pendingLanguages.get(language)
  if (!pending) {
    // Started together, so the grammar does not wait for the highlighter to arrive.
    pending = Promise.all([getCore(), grammarLoaders[language]()])
      .then(([highlighter, grammar]) => highlighter.loadLanguage(grammar))
      .then(() => {
        loadedLanguages.add(language)
      })
      .catch((error: unknown) => {
        pendingLanguages.delete(language)
        throw error
      })
    pendingLanguages.set(language, pending)
  }
  return pending
}

async function getHighlighter(languages: readonly SupportedLanguage[]): Promise<HighlighterCore> {
  const [highlighter] = await Promise.all([getCore(), ...languages.map(loadLanguage)])
  instance = highlighter
  return highlighter
}

/** The supported languages among `names`; every one when none is named. */
function requestedLanguages(names: readonly string[]): SupportedLanguage[] {
  if (names.length === 0) {
    return allLanguages
  }
  return names.map(toSupportedLanguage).filter(name => name !== undefined)
}

function toSupportedLanguage(lang?: string): SupportedLanguage | undefined {
  const raw = lang
    ?.replace(/^language-/, '')
    .trim()
    .toLowerCase()
  if (!raw) {
    return undefined
  }

  const normalized = languageAliases[raw] ?? raw
  return isSupportedLanguage(normalized) ? normalized : undefined
}

export function normalizeCodeLanguage(lang?: string): string | undefined {
  return toSupportedLanguage(lang)
}

export type ShikiHighlightResult = {
  error: Error | null
  html: string | null
  isLoading: boolean
  language: string | undefined
}

export function useShikiHighlightResult(code: string, lang = 'tsx'): ShikiHighlightResult {
  const [html, setHtml] = useState<string | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const language = toSupportedLanguage(lang)

  useEffect(() => {
    const trimmed = code.trim()
    if (!trimmed) {
      setHtml(null)
      setError(null)
      setIsLoading(false)
      return
    }

    if (!language) {
      setHtml(null)
      setError(null)
      setIsLoading(false)
      return
    }

    const cacheKey = `${language}:${trimmed}`
    const cached = htmlCache.get(cacheKey)
    if (cached) {
      setHtml(cached)
      setError(null)
      setIsLoading(false)
      return
    }

    let active = true
    setHtml(null)
    setError(null)
    setIsLoading(true)

    getHighlighter(languagesIn(trimmed, language))
      .then(h => {
        if (!active) {
          return
        }
        const result = h.codeToHtml(trimmed, {
          lang: language,
          themes: { dark: 'github-dark-dimmed', light: 'github-light-high-contrast' },
          defaultColor: false,
          transformers: [
            {
              pre(node) {
                node.properties['data-theme'] = 'dark light'
              },
            },
          ],
        })
        htmlCache.set(cacheKey, result)
        if (htmlCache.size > MAX_CACHE_ENTRIES) {
          const firstKey = htmlCache.keys().next().value
          if (firstKey !== undefined) {
            htmlCache.delete(firstKey)
          }
        }
        setHtml(result)
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught : new Error('Failed to highlight code block'))
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [code, language])

  return { error, html, isLoading, language }
}

export function useShikiHighlight(code: string, lang = 'tsx'): string | null {
  return useShikiHighlightResult(code, lang).html
}

/** Highlights `code` as TSX, or returns null until `loadHighlighter('tsx')` has finished. */
export function highlightWithLoadedHighlighter(code: string): string | null {
  const highlighter = getLoadedHighlighter('tsx')
  if (!highlighter) {
    return null
  }

  return highlighter.codeToHtml(code, {
    lang: 'tsx',
    themes: { dark: 'github-dark-dimmed', light: 'github-light-high-contrast' },
    defaultColor: false,
  })
}

/**
 * Trigger (or await) the shared shiki highlighter load with the grammars of the named languages.
 * Name the ones you use: with none, all twelve supported grammars load.
 */
export function loadHighlighter(...languages: string[]): Promise<HighlighterCore> {
  return getHighlighter(requestedLanguages(languages))
}

/**
 * The shared highlighter, or null while the grammars of the named languages (all supported ones
 * when none is named) have not finished loading.
 */
export function getLoadedHighlighter(...languages: string[]): HighlighterCore | null {
  return requestedLanguages(languages).every(language => loadedLanguages.has(language))
    ? instance
    : null
}
