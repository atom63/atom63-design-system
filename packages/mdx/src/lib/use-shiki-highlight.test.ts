import { renderHook, waitFor } from '@testing-library/react'
import { createHighlighterCore } from 'shiki/core'
import { createOnigurumaEngine } from 'shiki/engine/oniguruma'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const themes = { dark: 'github-dark-dimmed', light: 'github-light-high-contrast' }

const samples: Record<string, string> = {
  bash: 'for f in *.ts; do echo "$f" | grep -v test; done # list',
  css: '.a { color: oklch(0.6 0.1 200); &:hover { inset: 0 } }',
  diff: '--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new',
  html: '<style>.a { color: red }</style><script>const a = `x${1}`</script><p class="a">hi</p>',
  javascript: 'export const a = async () => /x+/g.test(`${await b}`)',
  json: '{ "a": [1, true, null, "x"] }',
  jsx: 'const A = () => <B c={1} {...d}>text</B>',
  swift: 'struct A: View { @State var b = 1; var body: some View { Text("\\(b)") } }',
  tsx: 'const A = <T,>(p: Props<T>) => <B<T> {...p} />',
  typescript: 'type A<T> = T extends `a${infer U}` ? U : never',
  yaml: 'a: &x\n  - b: "c" # d\n  - *x',
}

const fences = [
  ...['bash', 'sh', 'shell', 'zsh', 'css', 'diff', 'patch', 'html', 'htm', 'xhtml', 'php'],
  ...['js', 'jsx', 'mjs', 'javascript', 'JS', 'json', 'json5', 'swift', 'ts', 'typescript'],
  ...['tsx', 'yml', 'yaml', 'md', 'markdown', 'python', 'text', '{.js .numbered}'],
]
const bodyOf = (fence: string) =>
  samples[
    { js: 'javascript', sh: 'bash', ts: 'typescript', yml: 'yaml' }[fence] ?? fence.toLowerCase()
  ] ?? samples.javascript
const markdown = (names: string[]) =>
  ['---', 'title: "A"', '---', '# Hi *there* <b>x</b>']
    .concat(
      names.map(name => `~~~${name}\n${bodyOf(name)}\n~~~\n\n> \`\`\` ${name}\n> const a = 1`)
    )
    .join('\n')

/** What the highlighter gave when it loaded every grammar at the start. */
const eager = createHighlighterCore({
  themes: [
    import('shiki/themes/github-dark-dimmed.mjs'),
    import('shiki/themes/github-light-high-contrast.mjs'),
  ],
  langs: [
    import('shiki/langs/tsx.mjs'),
    import('shiki/langs/typescript.mjs'),
    import('shiki/langs/javascript.mjs'),
    import('shiki/langs/jsx.mjs'),
    import('shiki/langs/css.mjs'),
    import('shiki/langs/diff.mjs'),
    import('shiki/langs/html.mjs'),
    import('shiki/langs/bash.mjs'),
    import('shiki/langs/json.mjs'),
    import('shiki/langs/markdown.mjs'),
    import('shiki/langs/swift.mjs'),
    import('shiki/langs/yaml.mjs'),
  ],
  engine: createOnigurumaEngine(import('shiki/wasm')),
})

const expected = async (code: string, lang: string) =>
  (await eager).codeToHtml(code, {
    lang,
    themes,
    defaultColor: false,
    transformers: [
      {
        pre(node) {
          node.properties['data-theme'] = 'dark light'
        },
      },
    ],
  })

// Each test starts from a highlighter that has loaded nothing.
let shiki: typeof import('./use-shiki-highlight')
beforeEach(async () => {
  vi.resetModules()
  shiki = await import('./use-shiki-highlight')
})

async function highlight(code: string, lang: string) {
  const { result } = renderHook(() => shiki.useShikiHighlightResult(code, lang))
  await waitFor(() => expect(result.current.html).not.toBeNull(), { timeout: 5000 })
  return result.current.html
}

describe('useShikiHighlightResult', () => {
  it.each(Object.entries(samples))('loads only the grammar of a %s block', async (lang, code) => {
    expect(await highlight(code, lang)).toBe(await expected(code, lang))

    expect(shiki.getLoadedHighlighter(lang)).not.toBeNull()
    const others = Object.keys(samples).filter(name => name !== lang)
    expect(others.filter(name => shiki.getLoadedHighlighter(name))).toEqual([])
  })

  it.each(fences)('highlights a %s fence inside Markdown as before', async fence => {
    const code = markdown([fence])
    expect(await highlight(code, 'md')).toBe(await expected(code, 'markdown'))
  })

  it('highlights Markdown whose fences ask for grammars that arrive later', async () => {
    await highlight('# plain', 'md')
    const code = markdown(fences)
    expect(await highlight(code, 'md')).toBe(await expected(code, 'markdown'))
  })
})

describe('loadHighlighter', () => {
  it('loads every supported language when none is named', async () => {
    const highlighter = await shiki.loadHighlighter()
    for (const [lang, code] of Object.entries(samples)) {
      expect(highlighter.codeToHtml(code, { lang, themes })).toContain('--shiki-dark')
    }
    expect(shiki.getLoadedHighlighter()).toBe(highlighter)
  })

  it('loads TSX alone for the editor, whatever a code block loaded before', async () => {
    await highlight('a {}', 'css')
    expect(shiki.highlightWithLoadedHighlighter('<A />')).toBeNull()

    await shiki.loadHighlighter('tsx')
    expect(shiki.highlightWithLoadedHighlighter('<A />')).toContain('class="shiki')
    expect(shiki.getLoadedHighlighter()).toBeNull()
  })
})
