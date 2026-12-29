import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import postcss from 'postcss'
import { build } from 'vite'

import atom63Styles from '../../vite/index.js'
import { blocksIn, pruneCss } from '../../vite/prune.js'
import { speedUpCss } from '../../vite/speed.js'

const packages = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

const prune = (selector, { blocks = ['a63-Card'], themes } = {}) =>
  pruneCss(`${selector}{color:red}`, { blocks: new Set(blocks), themes }).replace('{color:red}', '')

describe('pruneCss', () => {
  const modern = { themes: ['modern'] }
  const cases = [
    // [what, selector, what is left, options]
    ['a used block, with its parts', '.a63-Card,.a63-Card-header', '.a63-Card,.a63-Card-header'],
    ['an unused block', '.a63-Badge', ''],
    ['a block whose name starts with a used one', '.a63-CardStack', ''],
    ['only the dead part of a list', '.a63-Card,.a63-Badge', '.a63-Card'],
    ['a used block inside an unused one', '.a63-Badge .a63-Card', ''],
    ['a class that is no component', '.a63-root .mdx-page', '.a63-root .mdx-page'],
    ['an :is with one live branch', ':is(.a63-Card,.a63-Badge) p', ':is(.a63-Card,.a63-Badge) p'],
    ['an :is with none', ':where(.a63-Badge,.a63-Tabs) p', ''],
    ['a :has that cannot hold', '.a63-Card:has(>.a63-Badge)', ''],
    ['a :not of an unused block', '.a63-Card:not(.a63-Badge)', '.a63-Card:not(.a63-Badge)'],
    ['every theme when none is listed', '[data-a63-theme=aqua]', '[data-a63-theme=aqua]'],
    ['a listed theme', '[data-a63-theme="modern"].dark', '[data-a63-theme="modern"].dark', modern],
    ['another theme', '[data-a63-theme=aqua] .a63-Card', '', modern],
    [
      'another theme in every branch',
      '.dark:is([data-a63-theme=aqua],[data-a63-theme=aqua] *)',
      '',
      modern,
    ],
    [
      'a rule for the themes that are not listed',
      '[data-a63-theme]:not([data-a63-theme=modern])',
      '',
      modern,
    ],
    [
      'a root with no theme',
      ':root:not([data-a63-theme=aqua])',
      ':root:not([data-a63-theme=aqua])',
      modern,
    ],
    [
      'one theme nested in another',
      '[data-a63-theme=aqua] [data-a63-theme=retro]',
      '[data-a63-theme=aqua] [data-a63-theme=retro]',
      { themes: ['aqua', 'retro'] },
    ],
    [
      'two themes on one element',
      '[data-a63-theme=aqua][data-a63-theme=retro]',
      '',
      { themes: ['aqua', 'retro'] },
    ],
  ]
  for (const [what, selector, expected, options] of cases) {
    it(`${expected ? 'keeps' : 'removes'} ${what}`, () => {
      assert.equal(prune(selector, options), expected)
    })
  }

  it('drops emptied at-rules, but keeps the layer that sets the order', () => {
    const css = '@layer a{@media print{.a63-Badge{color:red}}}@keyframes x{from{color:red}}'
    assert.equal(pruneCss(css, { blocks: new Set() }), '@layer a{}@keyframes x{from{color:red}}')
  })

  it('leaves the published themes as they are for an app that uses all of them', async () => {
    const css = await readFile(path.join(packages, 'styles/src/themes/aqua.css'), 'utf8')
    const all = { blocks: new Set(blocksIn(css)) }
    assert.equal(pruneCss(css, all), css)
    assert.equal(
      pruneCss(css, {
        ...all,
        themes: ['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'],
      }),
      css
    )
    assert.doesNotMatch(
      pruneCss(css, { ...all, themes: ['modern'] }),
      /[^:]\[data-a63-theme='aqua'\]/
    )
  })
})

describe('speedUpCss', () => {
  const cases = [
    // [what it does, before, after]
    [
      'gives each branch of a last :is() its own selector, which a browser can index',
      '[data-a63-theme=aqua] :is([data-a63-brand],.dark):not(.x .y){--a:1}',
      '[data-a63-theme=aqua] [data-a63-brand]:not(.x .y),[data-a63-theme=aqua] .dark:not(.x .y){--a:1}',
    ],
    [
      'keeps a :where() at no weight',
      ':where(.light,.dark){--a:1}',
      ':where(.light),:where(.dark){--a:1}',
    ],
    ['leaves a list that something else indexes', '.a:is(.b,.c){--a:1}'],
    ['leaves a list with branches of different weight', 'p :is(ul,.b){--a:1}'],
    ['leaves a list that is not on the styled element', ':is(.a,.b) p{--a:1}'],
    ['leaves a list on a pseudo-element', ':is(.a,.b)::before{--a:1}'],
    [
      'joins the pieces a fallback cut a rule into',
      '.a{--a:1}@supports (c){.a{--a:2}}.a{--b:1}@supports (c){.a{--b:2}}.a{--c:1}',
      '.a{--a:1;--b:1;--c:1}@supports (c){.a{--a:2;--b:2}}',
    ],
    [
      'moves an ordinary property past a custom one',
      '.a{--a:1}@supports (c){.a{--a:2}}.a{color:red}',
      '.a{--a:1;color:red}@supports (c){.a{--a:2}}',
    ],
    ['never moves a value ahead of one it overrides', '.a{--a:1}@supports (c){.a{--a:2}}.a{--a:3}'],
    [
      'never moves a shorthand past its longhand',
      '.a{top:0}@supports (c){.a{top:1px}}.a{inset:2px}',
    ],
    ['never joins across another rule', '.a{--a:1}.b{--a:2}.a{--a:3}'],
    ['never joins across a layer', '@layer x{.a{--a:1}}@layer y{.a{--b:1}}'],
    ['leaves keyframes', '@keyframes k{0%{--a:1}0%{--b:1}}'],
  ]
  for (const [what, before, after = before] of cases) {
    it(what, () => assert.equal(speedUpCss(before), after))
  }

  it('leaves no theme rule that a browser tests on every element', async () => {
    const themes = path.join(packages, 'styles/src/themes')
    for (const name of ['modern', 'aqua', 'macos', 'retro', 'terminal', 'windows']) {
      const css = await readFile(path.join(themes, `${name}.css`), 'utf8')
      postcss.parse(speedUpCss(css)).walkRules(({ selectors }) => {
        for (const selector of selectors) assert.doesNotMatch(selector, /\s:(?:is|where)\([^()]*,/)
      })
    }
  })
})

it('every component class in a stylesheet is named whole in the source, where the plugin looks', async () => {
  const styled = new Map()
  const named = new Set()
  for (const name of ['ui-react', 'mdx']) {
    const source = path.join(packages, name, 'src')
    for (const file of await readdir(source, { recursive: true })) {
      const isCss = file.endsWith('.css')
      if (!isCss && (!/\.tsx?$/.test(file) || /\.(test|stories)\./.test(file))) continue
      const text = await readFile(path.join(source, file), 'utf8')
      if (!isCss) for (const block of blocksIn(text)) named.add(block)
      else
        postcss.parse(text).walkRules(rule => {
          for (const block of blocksIn(rule.selector)) styled.set(block, `${name}/src/${file}`)
        })
    }
  }
  assert.ok(styled.size > 150)
  const missing = [...styled].filter(([block]) => !named.has(block))
  assert.deepEqual(missing, [], 'write the block name out: a63-Card-${part}, not a63-${name}')
})

it('finds a class name after an escaped newline', () => {
  assert.deepEqual(blocksIn(String.raw`"card\na63-Badge"`), ['a63-Badge'])
})

describe('atom63Styles in a Vite build', () => {
  // One folder for every build, as in an app: the bundler hashes module paths too, so builds from
  // different folders never share a file name.
  let root
  before(async () => {
    root = await mkdtemp(path.join(import.meta.dirname, '.vite-plugin-test-'))
  })
  after(() => rm(root, { recursive: true, force: true }))

  const css = `
    .a63-Card{color:red}.a63-Badge{color:blue}.a63-Tabs{color:green}.a63-Menu{color:pink}
    [data-a63-theme=aqua]{--x:1}[data-a63-theme=modern]{--x:2}[data-a63-theme=retro]{--x:3}`

  /** Build an app with a lazy chunk that has its own stylesheet, and read back every file. */
  async function buildApp({
    extraCss = '',
    options,
    entry = '',
    lazy = '',
    theme = 'modern',
    plugin = true,
    output,
  } = {}) {
    await writeFile(
      path.join(root, 'index.html'),
      `<html data-a63-theme="${theme}"><div class="a63-Tabs"></div><script type="module" src="./main.js"></script></html>`
    )
    await writeFile(path.join(root, 'main.css'), css + extraCss)
    await writeFile(path.join(root, 'lazy.css'), `.lazy{color:red}${css}`)
    await writeFile(
      path.join(root, 'main.js'),
      `import './main.css'; document.body.className = 'a63-Card-header ${entry}'; import('./lazy.js')`
    )
    await writeFile(
      path.join(root, 'lazy.js'),
      `import './lazy.css'; document.body.title = 'lazy ${lazy}'`
    )
    const result = await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: plugin ? [atom63Styles(options)] : [],
      build: { write: false, manifest: true, rollupOptions: { output } },
    })
    const files = new Map(
      result.output.map(file => [file.fileName, String(file.code ?? file.source)])
    )
    const find = pattern => [...files].find(([name]) => pattern.test(name))
    return { files, find }
  }

  it('keeps what a chunk, the HTML or `keep` names, and drops the rest', async () => {
    const { files, find } = await buildApp({ options: { themes: ['modern'], keep: ['Menu'] } })
    const [, html] = find(/index\.html$/)
    const [, entry] = find(/index-.*\.js$/)
    for (const from of [html, entry]) {
      const text = files.get(from.match(/assets\/[\w-]+\.css/)[0])
      assert.match(text, /a63-Card/)
      assert.match(text, /a63-Tabs/)
      assert.match(text, /a63-Menu/)
      assert.match(text, /modern/)
      assert.doesNotMatch(text, /a63-Badge|aqua/)
    }
  })

  it('names the pruned stylesheets everywhere, and keeps the whole ones for a server build', async () => {
    const whole = await buildApp({ plugin: false })
    const { files } = await buildApp()
    const sheetsOf = map => [...map.keys()].filter(name => name.endsWith('.css'))
    for (const name of sheetsOf(whole.files)) assert.equal(files.get(name), whole.files.get(name))

    const pruned = sheetsOf(files).filter(name => !whole.files.has(name))
    assert.equal(pruned.length, 2)
    const loaders = [...files].filter(([name]) => /\.(?:html|js)$/.test(name))
    const asked = new Set(
      loaders
        .map(([, text]) => text)
        .join()
        .match(/assets\/[\w-]+\.css/g)
    )
    assert.deepEqual([...asked].sort(), pruned.sort())
  })

  it('ships the pruned stylesheets alone with `clientOnly`, and names no file that is gone', async () => {
    const whole = await buildApp({ plugin: false })
    const both = await buildApp()
    const { files } = await buildApp({ options: { clientOnly: true } })
    const gone = [...whole.files.keys()].filter(name => name.endsWith('.css'))
    assert.equal(gone.length, 2)
    const kept = [...both.files].filter(([name]) => !gone.includes(name))
    assert.deepEqual([...files].sort(), kept.sort())
    const text = [...files.values()].join()
    for (const name of gone)
      assert.ok(!text.includes(path.basename(name)), `${name} is still named`)
    for (const [name] of text.matchAll(/assets\/[\w-]+\.css/g)) assert.ok(files.has(name), name)
  })

  it('stops a server build of an app that is `clientOnly`, and no other', async () => {
    const server = options =>
      build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [atom63Styles(options)],
        build: { write: false, ssr: 'main.js' },
      })
    await buildApp()
    await server()
    await assert.rejects(server({ clientOnly: true }), /Remove `clientOnly`/)
  })

  it('gives a file a new name whenever its content differs, so a cache cannot mix two builds', async () => {
    const seen = new Map()
    const builds = [
      { plugin: false },
      {},
      { options: { themes: ['modern'] } },
      { options: { keep: ['Menu'] } },
      { options: { clientOnly: true } },
      { entry: 'a63-Badge' },
      { lazy: 'a63-Badge' },
    ]
    for (const options of builds) {
      const { files } = await buildApp(options)
      for (const [name, text] of files) {
        if (!/-[\w-]{8}\.(css|js)$/.test(name)) continue
        assert.equal(seen.get(name) ?? text, text, `${name} has two contents`)
        seen.set(name, text)
      }
    }
  })

  it('leaves a name with no hash alone', async () => {
    const output = { assetFileNames: 'assets/app-settings-[name][extname]' }
    const { find } = await buildApp({ output })
    const [, text] = find(/^assets\/app-settings-index\.css$/)
    assert.doesNotMatch(text, /a63-Badge/)
  })

  it('refuses to leave out the theme the page starts in', async () => {
    const options = { themes: ['modern', 'retro'] }
    await buildApp({ options, theme: 'retro' })
    await assert.rejects(buildApp({ options, theme: 'aqua' }), /data-a63-theme="aqua"/)
  })

  it('reads the starting theme from the html element only', async () => {
    const theme = 'modern"><!-- data-a63-theme="aqua" --><i title="'
    await buildApp({ options: { themes: ['modern'] }, theme })
  })

  it('refuses to drop a theme of the app itself', async () => {
    const extraCss = '[data-a63-theme=acme]{--x:3}'
    await assert.rejects(buildApp({ options: { themes: ['modern'] }, extraCss }), /acme/)
    const { files } = await buildApp({ options: { themes: ['modern', 'acme'] }, extraCss })
    assert.match([...files.values()].join(), /acme/)
    await buildApp({ extraCss })
  })

  it('refuses a theme no stylesheet has, and an empty list', async () => {
    await assert.rejects(buildApp({ options: { themes: ['modern', 'mordern'] } }), /mordern/)
    assert.throws(() => atom63Styles({ themes: [] }), /needs a theme/)
  })

  it('leaves a stylesheet whole when it cannot give it a new name', async () => {
    const output = { assetFileNames: 'assets/[hash]/[name][extname]' }
    const { find } = await buildApp({ output })
    assert.match(find(/index\.css$/)[1], /a63-Badge/)
  })
})
