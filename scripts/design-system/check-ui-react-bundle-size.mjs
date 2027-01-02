import { gzipSync } from 'node:zlib'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { build as viteBuild } from 'vite'

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const distDirectory = path.join(workspaceRoot, 'packages/ui-react/dist')
// Three checks. The first is the combined gzip of every published JS file. The
// second, below it, is what a consumer pays for one import from the root. The
// third is the same per-import cost for @atom63/mdx entries.
//
// Combined gzip of every published JS entry. The media lightbox lives on
// `./media` (~23 kB gzip of its own), and has grown deliberately: 64 kB was the
// pre-lightbox kit budget, 72 kB was the budget before its motion pass, and 74
// before the gesture and loading work. What that ~2 kB bought, in order of
// size: a body scroll lock that outlives the overlay (the only thing that stops
// a trackpad's coast scrolling the page it uncovers), aspect detection so the
// enlarged photo has a placeholder before it loads, and a trailing-window
// velocity tracker shared by the gesture hooks.
//
// 76 kB held 70.6 kB of actual output. Splitting the lightbox into composable
// parts took that to 78.7 kB — +8.1 kB, the largest single jump this budget has
// absorbed — so it moves to 82. The growth is the new public surface, not
// duplication: the monolith is gone, and `./media/lightbox` is a 0.3 kB barrel
// over a shared chunk. What the 8 kB bought is 22 parts that each carry their
// own accessibility and a Base UI `render` prop, three contexts split by change
// frequency so a swipe cannot re-render every chrome part of every slide, and
// three internal registries wiring parts to each other. That is the cost of the
// lightbox's look becoming replaceable rather than fixed; a second consumer now
// composes its own chrome instead of forking the component.
//
// 82 kB held 81.0 kB. Image-backed surfaces take it to 83.9, so it moves to 84.
// The +2.9 kB is `ProgressiveBlur` and dominant-colour extraction, previously
// private to atom63.io and now shared because a package-owned surface (the
// timeline gallery) needs them and cannot import from an app. Most of it is the
// extraction: a pixel-bucketing pass, HSL conversion both ways, and a binary
// search that caps a tint's relative luminance so white text clears AA over any
// hue. It is plain ESM with no side effects, so a consumer that never tints an
// image tree-shakes all of it — this budget measures published output, which is
// the number that can only be checked once.
//
// 84 kB held 85.7 kB when this check moved into the design-system repository:
// `Atom63Theme` (3b61f6c) and the `./preview` entry (fb98662) landed after the
// extraction, while the check still lived in atom63-vite, and shipped in
// 0.2.0-beta.3 at that size. The budget re-baselines at 86 kB from here.
//
// 86 kB held 85.8 kB. Generating custom brand ramps in OKLCH takes it to 86.6,
// so it moves to 87. The +0.8 kB is OKLCH to sRGB conversion both ways and a
// binary search that lowers chroma until each step fits the sRGB gamut. It buys
// ramps where every hue has the same perceived lightness per step, so a custom
// brand meets WCAG AA like the built-in ones; the HSL ramps it replaces fell to
// 1.7:1 for yellow and green brands.
//
// 87 kB held 87.2 kB once Dialog and Accordion gained small wrapper roots. The
// +0.2 kB is two React contexts: Dialog passes `modal` to its popup so it can
// set `aria-modal`, and Accordion items pass their panel id to the trigger so
// a collapsed header keeps `aria-controls` (APG). The budget moves to 88.
//
// 88 kB held 87.2 kB. Paging the media lightbox with a sliding track instead of
// a crossfade takes it to 90.1, so it moves to 91. The +1.9 kB in the shared
// lightbox chunk is the track itself: a spring-settled position that a press
// can catch and a key press can retarget, rubber-band edges, a release rule
// that pages by distance or velocity and catches a flick that reversed, and
// trackpad swipes that follow the fingers 1:1 while still turning one page per
// gesture. It replaces the crossfade stack and a swipe hook that only decided a
// direction. The +1.1 kB in `./media` is the preset's touch tap: a single tap,
// held back for the double-tap window, shows or hides the controls instead of
// closing the viewer, and the chrome hook gained the toggle that tap drives.
//
// 91 kB held 91.0 kB, with no headroom left. Two accessibility fixes take it to
// 91.25, so it moves to 92. About 0.15 kB is SidebarProvider leaving Cmd/Ctrl+B
// to text fields and rich-text editors, its `keyboardShortcut` opt-out and the
// controlled-state cookie rule. About 0.09 kB is ScrollableList reading its
// scroll offset from the start edge, so its chevrons work right-to-left.
//
// 92 kB held 92.0 kB, with no headroom left. Button's indicator and Avatar's
// shape and ring take it to 92.2, so it moves to 93. The +0.2 kB is the
// indicator's dot or capped count, its accessible text joined to the label or
// aria-label, and the two Avatar data attributes; the case studies found the
// unread badge in 9 runs and the avatar variants in 14.
//
// 93 kB held 92.2 kB. Rating and CarouselDots add 0.8 kB, taking it to 93.0
// with no room for the next change, so it moves to 94. Rating is a
// read-only image or a radio group of stars with half fills; CarouselDots
// subscribes to Embla's snap list. The case studies found star ratings in 4
// runs and page dots in 6.
//
// 94 kB held 93.0 kB. The chat set (ChatMessage and ChatMessageList,
// ChatComposer, ChatTypingIndicator, ChatSteps and ChatStep) adds 1.6 kB,
// taking it to 94.6, so it moves to 95. Most of it is the composer: its own
// or the host's value, Enter to send outside an input method's composition,
// and the send button that turns into stop. Six case runs hand-built chat.
// With the filled and elevated cards and the raised button it holds 94.8.
//
// 95 kB held 94.9 kB. The composer's inline layout takes it to 95.3, so it
// moves to 96. The +0.4 kB is the `layout` axis, the check that turns the one
// pill row into a block once the text wraps (and back once it is shorter), and
// the voice button with its icon that an empty composer shows when the host
// passes `onVoice`. The ai-chat case study's reference composer is one row with
// a solid voice button; ours was two rows with a disabled send.
//
// 96 kB held 95.3 kB. Amount adds 0.4 kB, taking it to 95.6 with no room
// for the next change, so it moves to 97. It is the formatted amount split into
// runs with Intl formatToParts (the fraction drawn small and raised) and its
// single accessible label. No web run in case study round 5 drew a hero balance
// or amount in a display role.
//
// 97 kB held the earlier releases. Message takes it to 97.2 kB, so it moves to
// 98. The addition is the person-to-person thread: MessageList, Message (the
// directional bubble with run positions, a meta row and four delivery status
// icons) and MessageEvent. chat-thread scored 72 web / 62 iOS in case study
// round 12 because the AI chat components do not model this thread.
//
// 98 kB held 97.7 kB. Accessibility and API fixes from the readiness review
// take it to 99.0, so it moves to 100. Most of the +1.3 kB is Field linking its
// description and error to the control (ids, a registry context and the
// aria-describedby merge); the rest is ScrollableList keeping its chevrons
// mounted and handing focus across, LoadMoreTrigger's persistent live region,
// SearchField and SegmentedControl forwarding refs and props, and Sidebar's
// inert collapsed panel and aria-current.
//
// 100 kB held 97.3 kB as the sum of each file's own gzip. The root entry then
// moved to one build file per component so a consumer's bundler can drop the
// ones it does not import (see the per-import budgets below). That splits the
// output from 14 files into about 170, and gzipping each file on its own
// charges every one of them a fresh dictionary: the sum went to 141.3 kB with
// no new code. The check now gzips all the files as one stream, with source map
// comments removed, which measured 92.1 kB before the split and 97.8 kB after.
// The +5.7 kB is the import and export lines between the files. The budget
// stays at 100 kB.
//
// 100 kB held 98.5 kB. The art-landing parts take it to 100.1, so it moves to
// 102. ArtPlate and Image's native <picture> path (srcSet, sizes and
// art-directed sources) add 1.2 kB; LayeredScene, its copy, stage and inert
// foreground cut-out add 0.4 kB. They are what a plate-first landing page or a
// portfolio hero needs, and a consumer that does not import them drops them.
// 102 kB held 100.1 kB. Chart takes it to 103.1, so it moves to 104. The
// +3.0 kB is a dependency-free SVG chart: line, area and bar marks with a tick
// scale, the pointer and arrow-key category picker, the tooltip and live
// readout, and the data table and its toggle. It ships on its own entry,
// `@atom63/ui-react/chart`, like `./calendar`; this total counts every entry,
// so the subpath does not lower it. A consumer that does not import Chart
// drops it.
// Merged with Table sorting (#335), which Chart reuses, the total is 104.0 kB; the
// budget keeps about 2% headroom at 106.
// Readiness fix round 6 (#348-#353: Popover anchors, Toaster hydration and
// slots, Select keyboard handling, Item list semantics, Chart empty, loading
// and touch states) brings the total to 106.7-107.1 kB; the budget keeps about 1%
// headroom at 108.
// 108 kB held 108.0 kB (110,567 bytes), 25 bytes under. DestinationLink dropping
// its default underline (#362) changes no built byte count, but it renames two
// content-hashed chunks, which re-sorts the stream this check gzips and
// measures 111,003 bytes. The total moves a few hundred bytes on any rename, so
// the budget moves to 109 to leave room for that noise.
// 109 kB held 108.4 kB. Giving every client component a `'use client'` it
// keeps through the build (Chart, Card, Badge, Frame, InputOTP, ScrollableList,
// Image, and the layout's Container, Page and grid chrome) takes it to 110.0,
// so it moves to 111. Nearly all of the +1.6 kB is the layout entry splitting
// into one file per module, as the root does, so its client modules land apart
// from the server-safe ones; the rest is the directive lines themselves.
// 111 kB held 110.0 kB. MediaLightbox treating `render` items as pages (#413:
// the chrome insets measured from the controls and dock, the pinned chrome
// hold, and the zoom guard) takes it to 111.1, so it moves to 112.
// ItemGroupLabel,
// ItemGroupDescription and ItemMedia `hue` take it to 112.2, so it moves to 113.
// The AppearancePanel theme preview cards and type scale readout (#460), on top
// of AppView `barDividers` and the TabBar badge, take it to 113.1, so it moves
// to 114.
// 114 kB held 113.1 kB. NumberField, PropertyRow and MediaTile (three new
// components with their recipes) and AppView `resizable` (the resize handles
// and their width hook) take it to 116.2, so it moves to 117.
// The appearance panel's colour sliders (ColorSliderControl and
// ColorRangeControl) take it to 117.0, so it moves to 118.
// Prose and FileDropzone (two new components; Prose's scroll-focus observer
// and FileDropzone's drag handling and accept filter) take it to 118.6-118.9,
// so it moves to 120.
// Replaceable icon slots, the icon-only Button name check and UIProvider
// `labels` (the built-in words, now read from context) take it to 120.4, so it
// moves to 122.
// MediaLightbox's consumer fixes (#544, #514, #406: the image error state with
// Retry, the render box's measured touch axes, the nested-layer key filter and
// the phone chevrons) on top of those take it to 122.1, and MediaTile's check
// and VideoThumbnail's poster (#576) to 122.4, so it moves to 123.
// PageTitle (a new component: the sticky bar, the large title and its
// collapse observer) takes it to 123.2, so it moves to 125.
// ChatConversation and ChatSuggestions (two new components: the transcript's
// follow-the-bottom scroll and jump button, and the suggestion pills) take it
// to 125.6, so it moves to 127.
// The invisible 44px touch target on every control (#833) takes it to 127.1,
// and AlertDialog's `container` (a contained, non-page-modal confirm: a context
// and the Dialog root in trap-focus mode) to 127.2, so it moves to 128.
// ChatApproval, ChatSources and ChatAttachment (three new components for the
// agent's approval, source and file parts: the focus hand-off to the answer,
// the collapsible source list and the file chip with its type names) take it
// to 129.2, so it moves to 130.
// Component motion moving into packages/design (#856) takes it from 129.7 to
// 130.2, so it moves to 131. The springs, tweens and curves were already in
// the bundle as literals inside each component; the +0.5 kB is the module
// boundary around them: one generated module per component (each lands in
// its own component's chunk, so no component carries another's motion), the
// export and import lines between chunks, and the property reads that replace
// inline numbers. It buys one source for every spring and duration, which
// check:single-source guards. The modules carry values only; the reasons stay
// in packages/design/motion/component-motion.json.
// Meter, Toolbar, CheckboxGroup and Combobox (four new components; Combobox is
// most of it: its field for one value and for several, the chips with their
// remove buttons and the menu rows with a check) take it to 131.9, so it moves
// to 133.
// DatePicker (the trigger drawn with Select's recipe, the Calendar in a
// Popover, and Popover's new `width` axis) takes it to 133.0, so it moves to
// 134.
// The habits of the chosen system (`os`) take it from 133.5 to 134.9, so it moves to 136: the
// footer that puts its actions in the system's order, the shortcut drawn and answered from one
// definition, and the context both read. The conventions themselves are data in ui-foundation.
// ChatStatus (the words' swap, the seconds it counts and an icon per status) and FeedbackState's two
// new states take it to 136.4, so it moves to 137.
// The chat components' `sm` size and the composer's icon swap take it to 137.6, so it moves to 138.
// ChatChange (the row, its details and the hold that shows how it was), the composer's quote and
// the phone keyboard's inset take it to 138.9, so it moves to 140.
// AgentRegion (the marker that travels and follows its target, and the take-over) takes it to 140.1, so
// it moves to 141.
// The inform, widgets and desktop packages became entries of this one (`./inform`, `./widgets`,
// `./desktop`). Their published files moved here from tarballs of their own and take it to 167.1, so
// it moves to 168. The root imports none of them: the per-import budgets below have not moved.
// `useListSelection` in `./desktop` (ranges, the grid's arrows, typing a name and the focus of each
// system) takes it to 169.7, so it moves to 171. The root does not import it.
// `SelectionBox` and the drag behind it (scrolling at the edge, scaled windows, long lists) and the page
// keys take it to about 172, so it moves to 174. The root does not import them.
// The letters of a Windows menu bar (picking and drawing them, Alt and F10 from anywhere, the focus
// back where it was) take it to 174.9, so it moves to 177. The root does not import them.
// The system and the theme as two choices (Match system, the visitor's own system, and the saved looks
// of earlier versions read as they were drawn) take it from 176.3 to 177.3, so it moves to 178. What an
// app loads first stays inside its own budget below.
// A zoomed lightbox photo that moves as an object does (a flick that coasts, edges and a pinch that stretch
// and spring back, two fingers that carry it, limits read from the layout) takes it from 177.6 to 179.8, so
// it moves to 181. It lives on `./media`; the root does not import it.
const gzipBudgetBytes = 181 * 1024
const files = (await readdir(distDirectory, { recursive: true }))
  .filter(file => file.endsWith('.js'))
  .sort()

if (files.length === 0) {
  console.error('UI React bundle-size check failed: build output is missing')
  process.exit(1)
}

const sources = await Promise.all(
  files.map(async file =>
    (await readFile(path.join(distDirectory, file), 'utf8')).replace(
      /^\/\/# sourceMappingURL=.*$/gm,
      ''
    )
  )
)
const gzipBytes = gzipSync(sources.join('\n')).byteLength
const failures = []

const kB = bytes => `${(bytes / 1024).toFixed(1)} kB`

if (gzipBytes > gzipBudgetBytes) {
  failures.push(`all files: ${kB(gzipBytes)} gzip exceeds ${kB(gzipBudgetBytes)} budget`)
}
console.log(`all files: ${kB(gzipBytes)} gzip / ${kB(gzipBudgetBytes)} budget`)

// What one named import from the root entry costs a consumer: esbuild bundles
// it the way an app would (minified ESM, tree-shaking on, the peers react,
// react-dom and react-hook-form left external, every dependency included), and
// the result is gzipped. Before the root was split per component, Kbd cost
// 35.6 kB, Button 37.8 kB, Separator 107.2 kB and Dialog 107.1 kB, because
// every import kept all of @atom63/ui-foundation, sonner and input-otp, and the
// Base UI parts of any shared chunk. Measured after the split: Kbd 8.6 kB
// (nearly all of it tailwind-merge behind `cn`), Button 11.1, Separator 10.6,
// Dialog 22.2 and Toaster 20.4 (sonner itself). Each budget leaves about 12-16%
// headroom; the regression this guards against costs 25 kB or more. Combobox
// costs 48.8 kB, as Autocomplete does (47.4): nearly all of it is Base UI's
// combobox store, its filtering and the floating positioner they share.
const importBudgets = {
  Kbd: 10,
  Button: 12.5,
  Separator: 12,
  Dialog: 25,
  Toaster: 23,
  Combobox: 56,
}
// esbuild splits the bundle and only the chunks the entry imports statically
// count: a block that loads shiki or mermaid with import() pays for them on
// first use, not on import.
async function importCost(entryFile, name) {
  const result = await build({
    stdin: {
      contents: `export { ${name} } from ${JSON.stringify(entryFile)}`,
      resolveDir: path.dirname(entryFile),
      loader: 'js',
    },
    absWorkingDir: workspaceRoot,
    bundle: true,
    external: ['react', 'react-dom', 'react/jsx-runtime', 'react-hook-form'],
    format: 'esm',
    logLevel: 'error',
    metafile: true,
    minify: true,
    outdir: path.join(workspaceRoot, '.size-check'),
    splitting: true,
    write: false,
  })
  const outputs = result.metafile.outputs
  const staticFiles = new Set()
  const visit = file => {
    if (staticFiles.has(file)) return
    staticFiles.add(file)
    for (const { kind, path: imported } of outputs[file].imports) {
      if (kind === 'import-statement' && outputs[imported]) visit(imported)
    }
  }
  visit(Object.keys(outputs).find(file => outputs[file].entryPoint === '<stdin>'))
  const absolute = new Set([...staticFiles].map(file => path.join(workspaceRoot, file)))
  return result.outputFiles
    .filter(file => absolute.has(file.path))
    .reduce((bytes, file) => bytes + gzipSync(file.contents).byteLength, 0)
}

async function checkImport(label, entryFile, name, budgetKB) {
  const bytes = await importCost(entryFile, name)
  const budgetBytes = budgetKB * 1024
  if (bytes > budgetBytes) {
    failures.push(`${label}: ${kB(bytes)} gzip exceeds ${kB(budgetBytes)} budget`)
  }
  console.log(`${label}: ${kB(bytes)} gzip / ${kB(budgetBytes)} budget`)
}

const rootEntry = path.join(distDirectory, 'index.js')
for (const [name, budgetKB] of Object.entries(importBudgets)) {
  await checkImport(`import { ${name} }`, rootEntry, name, budgetKB)
}

// Chart ships on its own entry, `@atom63/ui-react/chart` (like `./calendar`), so it is
// measured from there: 15.6 kB after Table sorting (#335), mostly the Button and Table
// it reuses. 18 kB leaves about 15% headroom.
await checkImport(
  'import { Chart } from @atom63/ui-react/chart',
  path.join(distDirectory, 'chart/index.js'),
  'Chart',
  18
)

// An app needs createThemeProvider and applyPersonalization at startup and can load the appearance
// panel on demand (#818). While AppearanceMenu sat in the theme entry's one module, its import() kept
// the panel, its controls and their Base UI parts in the startup chunk: 45.3 kB, against 1.9 kB from
// `./theme/appearance-menu`. Vite builds it, since esbuild splits by file and not by what is used.
const themeStartupBudgetKB = 3
const { output: themeOutput } = await viteBuild({
  configFile: false,
  logLevel: 'error',
  root: workspaceRoot,
  build: {
    write: false,
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      input: 'theme-startup',
      preserveEntrySignatures: 'strict',
    },
  },
  plugins: [
    {
      name: 'theme-startup',
      resolveId: id =>
        id === 'theme-startup' ? path.join(distDirectory, 'theme-startup.js') : null,
      load: id =>
        id.endsWith('theme-startup.js')
          ? `export { applyPersonalization, createThemeProvider } from './theme/index.js'
             export const loadMenu = () => import('./theme/appearance/appearance-menu.js')`
          : null,
    },
  ],
})
const themeChunks = new Map(themeOutput.map(chunk => [chunk.fileName, chunk]))
const themeStartup = new Set()
const visitTheme = file => {
  if (themeStartup.has(file) || !themeChunks.has(file)) return
  themeStartup.add(file)
  themeChunks.get(file).imports.forEach(visitTheme)
}
visitTheme(themeOutput.find(chunk => chunk.isEntry).fileName)
const themeStartupBytes = [...themeStartup].reduce(
  (bytes, file) => bytes + gzipSync(themeChunks.get(file).code).byteLength,
  0
)
if (themeStartupBytes > themeStartupBudgetKB * 1024) {
  failures.push(
    `theme startup: ${kB(themeStartupBytes)} gzip exceeds ${kB(themeStartupBudgetKB * 1024)} budget`
  )
}
console.log(
  `theme startup, appearance menu lazy: ${kB(themeStartupBytes)} gzip / ${kB(themeStartupBudgetKB * 1024)} budget`
)

// The same per-import check for @atom63/mdx. Its entries were built into
// shared chunks until they moved to one build file per module, as ui-react did
// above; before that, isExternalMdxHref (a URL helper) cost 160.9 kB,
// Accordion 100.8, CreditsBlock 68.0 and MDXContentProvider 184.0, because
// every import kept Base UI, motion and sonner. Measured after the split:
// isExternalMdxHref 0.8 kB, Accordion 19.7 (Base UI's accordion and
// tailwind-merge), CreditsBlock 68.0 (motion, already its own entry) and
// MDXContentProvider 184.5, which registers every block on its default map.
// Each budget leaves about 14-17% headroom.
const mdxDistDirectory = path.join(workspaceRoot, 'packages/mdx/dist')
const mdxImportBudgets = [
  ['@atom63/mdx', 'index.js', 'isExternalMdxHref', 1.5],
  ['@atom63/mdx', 'index.js', 'MDXContentProvider', 212],
  ['@atom63/mdx/blocks', 'blocks/index.js', 'Accordion', 23],
  ['@atom63/mdx/blocks/credits-block', 'blocks/credits-block-entry.js', 'CreditsBlock', 78],
]
if (existsSync(path.join(mdxDistDirectory, 'index.js'))) {
  for (const [specifier, entry, name, budgetKB] of mdxImportBudgets) {
    await checkImport(
      `import { ${name} } from '${specifier}'`,
      path.join(mdxDistDirectory, entry),
      name,
      budgetKB
    )
  }
} else {
  failures.push('@atom63/mdx: build output is missing')
}

if (failures.length > 0) {
  console.error(`Bundle-size check failed:\n  ${failures.join('\n  ')}`)
  process.exit(1)
}

console.log('Bundle-size check passed')
