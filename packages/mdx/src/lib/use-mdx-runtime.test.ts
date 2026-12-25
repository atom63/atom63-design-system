// packages/mdx/src/lib/use-mdx-runtime.test.ts
import { render, renderHook, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { compileMdx, type MdxCompileOptions, useMdxRuntime } from './use-mdx-runtime'

async function renderMdx(
  source: string,
  options?: MdxCompileOptions,
  components?: Record<string, unknown>
) {
  const Component = await compileMdx(source, options)
  return render(createElement(Component, { components })).container
}

describe('compileMdx', () => {
  it('compiles valid MDX to a renderable component', async () => {
    const container = await renderMdx('# Hello\n\nWorld')
    expect(container.querySelector('h1')?.textContent).toBe('Hello')
    expect(container.textContent).toContain('World')
  })

  it('passes provided components through', async () => {
    const Component = await compileMdx('<Badge>hi</Badge>')
    const Badge = ({ children }: { children?: unknown }) =>
      createElement('span', { 'data-testid': 'badge' }, children as string)
    const { getByTestId } = render(createElement(Component, { components: { Badge } }))
    expect(getByTestId('badge').textContent).toBe('hi')
  })

  it('rejects on invalid MDX', async () => {
    await expect(compileMdx('<Unclosed>')).rejects.toBeInstanceOf(Error)
  })

  const gfm = '| a | b |\n| - | - |\n| 1 | ~~2~~ |\n\n- [x] done'

  it('reads GitHub Flavored Markdown unless told not to', async () => {
    const container = await renderMdx(gfm)
    expect(container.querySelector('table td del')?.textContent).toBe('2')
    expect(container.querySelector('li input[type="checkbox"]')).toBeChecked()

    const plain = await renderMdx(gfm, { gfm: false })
    expect(plain.querySelector('table, input')).toBeNull()
    expect(plain.textContent).toContain('| a | b |')
  })

  it('reads plain Markdown with format md', async () => {
    const source = 'a < b and {braces}\n\nimport x from y\n\n<b>raw</b>'
    await expect(compileMdx(source)).rejects.toBeInstanceOf(Error)

    const container = await renderMdx(source, { format: 'md' })
    expect(container.textContent).toContain('a < b and {braces}')
    expect(container.textContent).toContain('import x from y')
    expect(container.querySelector('b')).toBeNull()
  })

  it('runs remark and rehype plugins after its own', async () => {
    type Node = { type: string; url?: string; children?: Node[]; tagName?: string }
    const seen: string[] = []
    const container = await renderMdx('| a |\n| - |\n\n[doc](./b.md)', {
      remarkPlugins: [
        () => (tree: Node) => {
          seen.push(...(tree.children ?? []).map(child => child.type))
        },
      ],
      rehypePlugins: [
        () =>
          function visit(node: Node & { properties?: { href?: string } }) {
            if (node.properties?.href) node.properties.href = '/docs/b'
            node.children?.forEach(visit)
          },
      ],
    })
    expect(seen).toEqual(['table', 'paragraph'])
    expect(container.querySelector('a')).toHaveAttribute('href', '/docs/b')
  })
})

describe('compileMdx with allowCode: false', () => {
  const ran = vi.fn()
  const Probe = (props: Record<string, unknown>) =>
    createElement('output', null, JSON.stringify(Object.keys(props).sort()))

  // Each file calls `ran` when its code runs, which the same file with code allowed proves.
  it.each([
    ['ESM', 'export const a = globalThis.ran()\n\nText'],
    ['a flow expression', '{globalThis.ran()}\n\nText'],
    ['a text expression', 'Text {globalThis.ran()}'],
    ['an expression inside a component', '<Probe>Text {globalThis.ran()}</Probe>\n\nText'],
    ['an expression in an attribute', '<Probe a={globalThis.ran()} b="x" />\n\nText'],
    ['an element in an attribute', '<Probe a={<b>{globalThis.ran()}</b>} b="x" />\n\nText'],
    ['a spread in the attributes', '<Probe {...globalThis.ran()} b="x" />\n\nText'],
    ['an inline element', 'Text <Probe a={globalThis.ran()} b="x" />'],
    ['a list item', '- Text\n  - <Probe {...globalThis.ran()} b="x" />'],
    ['a table cell', '| Text |\n| - |\n| {globalThis.ran()} |'],
  ])('does not run %s', async (_, source) => {
    vi.stubGlobal('ran', ran)
    ran.mockReset()
    await renderMdx(source, {}, { Probe })
    expect(ran).toHaveBeenCalled()

    ran.mockReset()
    const container = await renderMdx(source, { allowCode: false }, { Probe })
    expect(ran).not.toHaveBeenCalled()
    expect(container.textContent).toContain('Text')
    if (source.includes('b="x"')) expect(container.textContent).toContain('["b"]')
    vi.unstubAllGlobals()
  })

  it('drops imports without loading them', async () => {
    const container = await renderMdx('import a from "./missing.js"\n\nText', { allowCode: false })
    expect(container.textContent).toBe('Text')
  })

  it('drops scripts, event handler strings and srcdoc pages', async () => {
    const source = `<script async src="https://example.com/x.js"></script>

<my-element onclick="alert(1)" title="kept">Text</my-element>

<iframe srcdoc="<p>page</p>" srcDoc="<p>page</p>" title="kept" />`
    const container = await renderMdx(source, { allowCode: false })
    expect(document.querySelector('script')).toBeNull()
    expect(container.innerHTML).toBe(
      '<my-element title="kept">Text</my-element>\n<iframe title="kept"></iframe>'
    )
  })

  it("keeps the strings a component's own props hold", async () => {
    const source = '<Probe one="1" onLabel="On" />'
    const container = await renderMdx(source, { allowCode: false }, { Probe })
    expect(container.textContent).toBe('["onLabel","one"]')
  })

  it('drops names that reach the Function constructor', async () => {
    const source = '<constructor.constructor />\n\n<Probe.constructor />\n\nText'
    const container = await renderMdx(source, { allowCode: false }, { Probe })
    expect(container.textContent).toBe('Text')
  })

  it('keeps what a host plugin adds', async () => {
    const container = await renderMdx('Text', {
      allowCode: false,
      remarkPlugins: [
        () => (tree: { children: unknown[] }) => {
          tree.children.push({
            type: 'mdxJsxFlowElement',
            name: 'hr',
            attributes: [],
            children: [],
          })
        },
      ],
    })
    expect(container.querySelector('hr')).not.toBeNull()
  })

  // HTML reads attribute names in any case, and the server renderer writes strings the client drops.
  it.each([
    '<iframe SRC="javascript:alert(1)" />',
    '<iframe src="JAVA&#x0A;SCRIPT:alert(1)" />',
    '<a HREF=" javascript:alert(1)">Text</a>',
    '<form><button formaction="javascript:alert(1)">Text</button></form>',
    '<svg><a><animate attributeName="href" values="#;javascript:alert(1)" /></a></svg>',
    '<svg><a xlink:href="javascript:alert(1)" /></svg>',
    '<My-el onclick="alert(1)" onfocus="alert(1)" tabindex="0">Text</My-el>',
    '<X:el onclick="alert(1)">Text</X:el>',
    '<Probe to="javascript:alert(1)" />',
  ])('leaves nothing to run in the server HTML of %s', async source => {
    const Component = await compileMdx(source, { allowCode: false })
    const html = renderToString(createElement(Component, { components: { Probe } }))
    expect(html).not.toMatch(/alert|script|\son|&quot;to&quot;/i)
  })

  it('keeps component text that mentions a javascript: URL', async () => {
    const Say = ({ text }: { text: string }) => createElement('output', null, text)
    const container = await renderMdx(
      '<Say text="Never use javascript: URLs" />',
      { allowCode: false },
      { Say }
    )
    expect(container.textContent).toBe('Never use javascript: URLs')
  })

  // Documented limits: it drops code, it does not sanitize.
  it('leaves URLs to React and to the component that gets them', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const url = 'javascript:alert(1)'
    const container = await renderMdx(
      `[a](${url})\n\n<Link to="data:text/html,x">b</Link>`,
      { allowCode: false },
      { Link: ({ to }: { to: string }) => createElement('output', null, to) }
    )
    expect(container.querySelector('a')?.getAttribute('href')).toContain('React has blocked')
    expect(container.querySelector('output')?.textContent).toBe('data:text/html,x')
    vi.restoreAllMocks()
  })
})

describe('useMdxRuntime', () => {
  it('takes the debounce as a number', async () => {
    const { result } = renderHook(() => useMdxRuntime('# Hi', 1))
    await waitFor(() => expect(result.current.status).toBe('ready'))
  })

  it('compiles once with options written inline, and again when one changes', async () => {
    const plugin = vi.fn()
    const { result, rerender } = renderHook(
      ({ gfm }: { gfm: boolean }) =>
        useMdxRuntime('| a |\n| - |', { debounceMs: 1, gfm, remarkPlugins: [[plugin, {}]] }),
      { initialProps: { gfm: false } }
    )
    await waitFor(() => expect(result.current.status).toBe('ready'))
    rerender({ gfm: false })
    await new Promise(resolve => setTimeout(resolve, 30))
    expect(plugin).toHaveBeenCalledTimes(1)

    const first = result.current.Component
    rerender({ gfm: true })
    await waitFor(() => expect(result.current.Component).not.toBe(first))
    expect(plugin).toHaveBeenCalledTimes(2)
    expect(
      result.current.Component &&
        render(createElement(result.current.Component)).container.querySelector('table')
    ).not.toBeNull()
  })
})
