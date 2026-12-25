// packages/mdx/src/lib/use-mdx-runtime.ts
import type { CompileOptions } from '@mdx-js/mdx'
import type { ComponentType } from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { dropCode } from './drop-code'

export type MdxComponent = ComponentType<{ components?: Record<string, unknown> }>
type EvaluateMdx = (
  source: string,
  options: Record<string, unknown>
) => Promise<{ default: MdxComponent }>

// @mdx-js/mdx evaluate is loaded dynamically
let evaluatePromise: Promise<EvaluateMdx> | null = null
function loadEvaluate() {
  if (!evaluatePromise) {
    evaluatePromise = import('@mdx-js/mdx').then(m => m.evaluate as unknown as EvaluateMdx)
  }
  return evaluatePromise
}

export interface MdxCompileOptions {
  /**
   * `md` reads the source as plain Markdown: `<` and `{` are text, and raw HTML is left out.
   * @default 'mdx'
   */
  format?: 'md' | 'mdx'
  /**
   * GitHub Flavored Markdown: tables, task lists, strikethrough, footnotes and bare links.
   * @default true
   */
  gfm?: boolean
  /**
   * `false` renders a file without running code written in it: `import` and `export`, `{expressions}`,
   * expressions and spreads in JSX attributes, `<script>`, `srcdoc`, `javascript:` URLs in JSX
   * attributes, and the `on…` attributes of HTML elements are dropped. Components keep the other props
   * written as plain strings.
   *
   * It is not an HTML sanitizer. The file still picks which of your components and HTML elements
   * render and with what strings, so it can load an iframe, an image or a stylesheet. A Markdown link
   * keeps its URL: React blocks a `javascript:` one on an `<a>`, not in a component you map `a` to.
   * @default true
   */
  allowCode?: boolean
  /** Remark plugins, run after GFM and after `allowCode` has dropped the file's own code. */
  remarkPlugins?: CompileOptions['remarkPlugins']
  /** Rehype plugins, for example to map a document's relative links to the host's routes. */
  rehypePlugins?: CompileOptions['rehypePlugins']
}

/**
 * Compile an MDX string to a React component at runtime. Lazy-loads the MDX
 * compiler so it never enters the base bundle. The returned component renders
 * inside an `<MDXProvider>` (or accepts a `components` prop) for scope.
 */
export async function compileMdx(
  source: string,
  {
    allowCode = true,
    format = 'mdx',
    gfm = true,
    rehypePlugins,
    remarkPlugins,
  }: MdxCompileOptions = {}
): Promise<MdxComponent> {
  const [evaluate, runtime, mdxReact, remarkGfm] = await Promise.all([
    loadEvaluate(),
    import('react/jsx-runtime'),
    import('@mdx-js/react'),
    gfm ? import('remark-gfm').then(m => m.default) : undefined,
  ])
  const mod = await evaluate(source, {
    ...(runtime as Record<string, unknown>),
    useMDXComponents: mdxReact.useMDXComponents,
    baseUrl: import.meta.url,
    format,
    remarkPlugins: [
      ...(remarkGfm ? [remarkGfm] : []),
      ...(allowCode ? [] : [dropCode]),
      ...(remarkPlugins ?? []),
    ],
    rehypePlugins,
  })
  return mod.default
}

export interface MdxRuntimeResult {
  Component: MdxComponent | null
  error: Error | null
  status: 'idle' | 'compiling' | 'ready' | 'error'
}

export interface MdxRuntimeOptions extends MdxCompileOptions {
  /** How long the source must rest before it compiles, in milliseconds. @default 300 */
  debounceMs?: number
}

/**
 * Debounced runtime compile of an MDX string. Keeps the last successfully
 * compiled component while compiling and on error, so a transient typo never
 * blanks the preview.
 *
 * A number is the debounce alone. The plugins may be written inline: the next
 * compile reads the latest ones, and changing them alone does not recompile.
 */
export function useMdxRuntime(
  source: string,
  options: number | MdxRuntimeOptions = {}
): MdxRuntimeResult {
  const { debounceMs = 300, ...compileOptions }: MdxRuntimeOptions =
    typeof options === 'number' ? { debounceMs: options } : options
  const { allowCode, format, gfm } = compileOptions
  const compile = useEffectEvent((text: string) => compileMdx(text, compileOptions))
  const [state, setState] = useState<MdxRuntimeResult>({
    Component: null,
    error: null,
    status: 'idle',
  })
  const lastGood = useRef<MdxComponent | null>(null)
  const reqId = useRef(0)

  useEffect(() => {
    const trimmed = source.trim()
    if (!trimmed) {
      setState({ Component: null, error: null, status: 'idle' })
      return
    }
    const id = ++reqId.current
    setState(s => ({ ...s, status: 'compiling' }))
    const timer = setTimeout(() => {
      compile(trimmed)
        .then(Component => {
          if (id !== reqId.current) return
          lastGood.current = Component
          setState({ Component, error: null, status: 'ready' })
        })
        .catch((e: unknown) => {
          if (id !== reqId.current) return
          setState({
            Component: lastGood.current,
            error: e instanceof Error ? e : new Error(String(e)),
            status: 'error',
          })
        })
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [source, debounceMs, allowCode, format, gfm])

  return state
}
