/**
 * Craft rules: mechanical checks for design-system source that a review can
 * miss. Each rule reports `{ rule, match, line }`; check-craft.mjs compares the
 * results against a committed baseline so existing debt can be paid down
 * without letting new debt in.
 *
 * - `raw-color`: component styles take color from tokens. Flags literal colors
 *   in CSS declarations, including CSS named colors such as `white` (also
 *   inside `color-mix()`), and Tailwind palette or arbitrary color utilities in
 *   TS/TSX. `#0000` (the transparent "no shadow" idiom), `transparent` and
 *   `currentColor` pass, and so do masks, where a color only carries alpha.
 * - `physical-properties`: spacing, text alignment, side borders, corner
 *   radii and `left`/`right` insets use logical directions
 *   (`inset-inline-start`/`-end`) so layouts mirror in right-to-left scripts.
 *   `top`/`bottom` do not mirror and pass. Padding that follows a physical
 *   safe-area inset (`env(safe-area-inset-left)`) passes.
 * - `focus-visible`: focus styles follow `:focus-visible`, so a pointer press
 *   does not draw a keyboard focus ring. `:focus-within` passes, and so does a
 *   `:focus` rule or `focus:` utility that only removes the outline.
 * - `focus-ring-outline`: focus rings are outlines. Flags a `box-shadow` that
 *   reads a focus-ring token (a custom property whose name contains
 *   `focus-ring`, or the shadcn `--ring` and `--sidebar-ring`) in any rule,
 *   and Tailwind `ring-*` utilities under a focus variant. Any later
 *   box-shadow on the element would replace a ring drawn that way, and
 *   forced-colors mode drops shadows. Elevation, border and separator shadows
 *   (such as the Avatar group ring) read no focus-ring token, so they pass.
 * - `mode-branch`: component code never branches on light or dark mode; tokens
 *   and UIProvider resolve it. Flags CSS selectors that test `.dark`,
 *   `.light` or `[data-a63-mode]`, and Tailwind `dark:` variants in TS/TSX.
 * - `unknown-token`: every `--a63-*` variable read without a fallback exists.
 *   Flags `var(--a63-…)` in CSS and TS/TSX, and Tailwind's `(--a63-…)`
 *   shorthand, when the name is neither a token in the manifest nor declared
 *   in the scanned source. A misspelled or invented name resolves to nothing,
 *   so the property silently drops. `var(--a63-…, fallback)` passes: a read
 *   with a fallback is a hook the caller may set. Runs only when the scanner
 *   is given the known names (`knownTokens`).
 * - `token-role`: a token paints the role it was made for. Flags a fill (a
 *   `--a63-surface-*` token, the primary, neutral or danger action fill, a
 *   selected background) read as the text color, and a `--a63-text-*` token
 *   read as a background. In CSS that is `color` or `background` set to one
 *   `var()`; a `color-mix()` passes. In TS/TSX it is a `text-*` or `bg-*`
 *   utility whose Tailwind role (`roles`, from styles' tailwind/roles.json)
 *   maps to such a token, such as `text-primary`, and the arbitrary forms
 *   `text-(--a63-…)` and `text-[var(--a63-…)]`. A fill is contrast-checked
 *   against its own foreground, not against the page, so as text it can fail
 *   (the primary action fill is 2.9:1 on the dark page); the text roles are
 *   `--a63-text-*`, such as `--a63-text-accent` and `--a63-text-danger`.
 *   The danger action fill (`--a63-action-danger`, `-hover`) is held tighter:
 *   it keeps step 600 in dark mode (about 2.8:1 on the page), so any read of
 *   it in a text, border or outline color is flagged, `color-mix()` included,
 *   and so are `border-*`, `outline-*` and `decoration-*` utilities that map
 *   to it (`border-destructive`). Edges use `--a63-border-danger`, text
 *   `--a63-text-danger`, icons and accents `--a63-status-danger`; button,
 *   badge and menu fills still read it as a background.
 * - `internal-token`: code outside the component packages (templates,
 *   examples, consumer apps) reads and writes only public tokens. Flags a read
 *   (`var(--a63-…)`, with or without a fallback, and Tailwind's `(--a63-…)`
 *   shorthand) or a write (`--a63-…:` in CSS, a style object or an arbitrary
 *   property utility) of a token the manifest marks `tier: internal`, and a
 *   write of a public token marked read-only (the brand ramp, which the brand
 *   axis derives). Internal tokens can change in any release; the public tier
 *   (styles' src/tokens/public-tier.json) is the stable surface. Names the
 *   manifest does not list (a file's own hooks) pass. Runs only when the
 *   scanner is given the tiers (`tiers`).
 * - `internal-primitive`: the same check for every other prefix the manifest
 *   lists, which are all internal: the `--color-*` ramps, `--z-layer-*`,
 *   `--duration-*`, `--ease-*`, `--blur-*`, and a numbered status-ramp
 *   utility (`bg-danger-500`, where the role is `bg-danger`). A separate rule
 *   so consumers meet it as a warning; it folds into `internal-token` in the
 *   next major. Runs only with `tiers`.
 * - `grid-columns`: a grid states its column tracks. Flags a class string
 *   whose base (unprefixed) display is `grid` or `inline-grid` with no base
 *   `grid-cols-*`, and a CSS rule that sets `display: grid` with no
 *   `grid-template-columns`, `grid-template` or `grid` in the same block.
 *   Without a template the one implicit column is `auto`, which sizes to its
 *   content: a wide image or an unbroken string widens the grid and then the
 *   page. WebKit (every iPhone browser) does this even for an image with
 *   `max-width: 100%`, which Chromium's device emulation does not reproduce.
 *   `grid-cols-1` is `minmax(0, 1fr)` and holds the column to its container.
 *   A string with `grid-flow-col` (columns are meant to be implicit) passes;
 *   a `md:grid-cols-*` does not cover the base, which is the phone layout. A
 *   string of one word (`layout="grid"`) or with a capital letter
 *   (`'Layout grid'`) is a value or prose, not a class list.
 * - `native-scroll`: what scrolls in an app is a ScrollArea. Flags the Tailwind
 *   `overflow-auto`, `overflow-scroll` and their `-x`/`-y` forms, and a CSS rule
 *   that sets `overflow` (or a longhand) to `auto` or `scroll`. Such a box shows
 *   the browser's own scrollbar, which takes room from the content on Windows;
 *   a Mac with a trackpad and a headless screenshot hide it, so nobody sees it
 *   while building. A box that hides its bar passes (`scrollbar-none`,
 *   `no-scrollbar`, `[scrollbar-width:none]`, `scrollbar-width: none` in the same
 *   CSS rule), and so does one with `scrollbar-reveal`, which draws the
 *   ScrollArea's bar where a ScrollArea does not fit.
 * - `raw-z-index`: elements stack on the public layers
 *   (`--a63-layer-raised` … `--a63-layer-max`), not on numbers each app picks.
 *   Flags a CSS `z-index` above 10 (or below -10), and the Tailwind `z-20`
 *   and higher, `-z-20` and lower, and `z-[n]` past the same bounds. A small
 *   z-index orders siblings inside one component's own stacking context and
 *   passes; `z-(--a63-layer-…)` and `var(--a63-layer-…)` pass.
 * - `raw-motion`: transitions and animations take their timing from the
 *   public motion tokens, which follow reduced motion. Flags a time literal
 *   (`200ms`, `.3s`; zero passes), a `cubic-bezier()` and the `ease`,
 *   `ease-in`, `ease-out` and `ease-in-out` keywords in `transition`,
 *   `animation` and their `-duration` and `-timing-function` longhands
 *   outside a `var()` (an `infinite` animation, such as a spinner, keeps its
 *   own period), and the Tailwind `duration-<n>` (`duration-0`
 *   passes), `duration-[…]` (but not `duration-[var(…)]`), `ease-in`, `ease-out`, `ease-in-out` and
 *   `ease-[…]` utilities, and the internal `ease-fast`, `ease-inout`,
 *   `ease-pointtopoint`, `ease-soft` and `ease-spring`. `duration-normal`,
 *   `ease-standard` and `ease-linear` pass.
 * - `raw-shadow`: drop shadows are elevations (`--a63-elevation-1` … `-4`).
 *   Flags a CSS `box-shadow` layer with a literal blur, and the Tailwind
 *   `shadow-2xs` … `shadow-2xl` and `drop-shadow-*` scale
 *   utilities and a `shadow-[…]` with a blur. A hairline drawn as a shadow
 *   with no blur (`inset 0 0 0 1px`) is an edge, not an elevation, and passes.
 * - `raw-radius`: CSS corner radii come from the radius scale, which follows
 *   the theme's corner scale. Flags a `border-radius` (and its longhands)
 *   with a non-zero length and no `var()`; `50%` passes, and so does
 *   `calc(var(--radius) - 2px)`. TS/TSX is covered by `no-raw-value`.
 *
 * Some physical directions are the point: a sheet docked to the left edge, or
 * an optical nudge on a glyph that never mirrors. CSS rules scoped to
 * `[data-side='left'|'right']` pass on their own. Anything else is exempted by
 * a `craft-allow: <rule>` comment, with a reason, on the same line or the line
 * above.
 */

const CSS_COMMENT = /\/\*[\s\S]*?\*\//g
const JS_COMMENT = /\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g

const PALETTE =
  'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|black|white'
const COLOR_UTILITY = `(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|from|via|to|outline|decoration|caret|accent|divide|placeholder|shadow)`
const PALETTE_UTILITY = new RegExp(`^${COLOR_UTILITY}-(?:${PALETTE})(?:-\\d{2,3})?(?:\\/\\d+)?$`)
const ARBITRARY_COLOR_UTILITY = new RegExp(
  `^${COLOR_UTILITY}-\\[(?:#|rgba?\\(|hsla?\\(|oklch\\(|oklab\\()`
)
const PHYSICAL_UTILITY =
  /^-?(?:ml|mr|pl|pr|scroll-ml|scroll-mr|scroll-pl|scroll-pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)(?:-|$)|^text-(?:left|right)$/
const FOCUS_VARIANT = /(?:^|:)(?:group-|peer-)?focus:/
const FOCUS_RESET_UTILITY = /^(?:outline-none|outline-hidden|outline-0|ring-0|shadow-none)$/
const SAFE_AREA = /env\(safe-area-inset-(?:left|right)\)/
const FOCUS_RING_VARIANT = /focus/
const RING_UTILITY = /^ring(?:-|$)/

// The CSS named colors (CSS Color 4), matched as whole words so custom
// property names such as `--a63-text-white` and keywords such as `aqua` in
// `[data-a63-theme='aqua']` selectors are not colors here.
const CSS_NAMED_COLORS =
  'lightgoldenrodyellow|mediumspringgreen|mediumaquamarine|mediumslateblue|mediumturquoise|mediumvioletred|blanchedalmond|cornflowerblue|darkolivegreen|lightslategray|lightslategrey|lightsteelblue|mediumseagreen|darkgoldenrod|darkslateblue|darkslategray|darkslategrey|darkturquoise|lavenderblush|lightseagreen|palegoldenrod|paleturquoise|palevioletred|rebeccapurple|antiquewhite|darkseagreen|lemonchiffon|lightskyblue|mediumorchid|mediumpurple|midnightblue|darkmagenta|deepskyblue|floralwhite|forestgreen|greenyellow|lightsalmon|lightyellow|navajowhite|saddlebrown|springgreen|yellowgreen|aquamarine|blueviolet|chartreuse|darkorange|darkorchid|darksalmon|darkviolet|dodgerblue|ghostwhite|lightcoral|lightgreen|mediumblue|papayawhip|powderblue|sandybrown|whitesmoke|aliceblue|burlywood|cadetblue|chocolate|darkgreen|darkkhaki|firebrick|gainsboro|goldenrod|indianred|lawngreen|lightblue|lightcyan|lightgray|lightgrey|lightpink|limegreen|mintcream|mistyrose|olivedrab|orangered|palegreen|peachpuff|rosybrown|royalblue|slateblue|slategray|slategrey|steelblue|turquoise|cornsilk|darkblue|darkcyan|darkgray|darkgrey|deeppink|honeydew|lavender|moccasin|seagreen|seashell|crimson|darkred|dimgray|dimgrey|fuchsia|hotpink|magenta|oldlace|skyblue|thistle|bisque|indigo|maroon|orange|orchid|purple|salmon|sienna|silver|tomato|violet|yellow|azure|beige|black|brown|coral|green|ivory|khaki|linen|olive|wheat|white|aqua|blue|cyan|gold|gray|grey|lime|navy|peru|pink|plum|snow|teal|red|tan'
const CSS_LITERAL_COLOR = new RegExp(
  `#[0-9a-fA-F]{3,8}\\b|\\brgba?\\(|\\bhsla?\\(|\\boklch\\((?=\\s*[\\d.])|\\boklab\\((?=\\s*[\\d.])|(?<![\\w-])(?:${CSS_NAMED_COLORS})(?![\\w-])`,
  'gi'
)
const CSS_PHYSICAL_PROPERTY =
  /^(?:left|right)$|^(?:margin|padding|scroll-margin|scroll-padding)-(?:left|right)$|^border-(?:left|right)(?:-(?:width|style|color))?$|^border-(?:top|bottom)-(?:left|right)-radius$/
const CSS_FOCUS = /:focus(?![-\w])/
const CSS_FOCUS_RESET = /^(?:outline(?:-style)?\s*:\s*(?:none|0)|box-shadow\s*:\s*none)$/
const CSS_MASK_PROPERTY = /^(?:-webkit-)?mask(?:-image)?$/
const CSS_VAR_NAME = /var\(\s*(--[\w-]+)/g
const RING_TOKEN = /focus-ring|^--(?:sidebar-)?ring$/
const isRingToken = name => RING_TOKEN.test(name)

const CSS_MODE_SELECTOR = /(?<![\w-])\.(?:dark|light)(?![\w-])|\[data-a63-mode\b/
const MODE_VARIANT = /(?:^|:)dark:/

// `var(--a63-name)` with nothing after the name, and Tailwind's `(--a63-name)`.
const TOKEN_READ = /var\(\s*(--a63-[\w-]+)\s*\)|(?<=[\w-])\((--a63-[\w-]+)\)/g
// `--a63-name:` in CSS, `'--a63-name':` in a style object, `[--a63-name:` in a
// utility, and a whole string `'--a63-name'`, the name a script sets at runtime.
const TOKEN_DECLARATION = /(?<![\w-])(--a63-[\w-]+)['"]?\s*:|(?<=['"`])(--a63-[\w-]+)(?=['"`])/g

// Every read of an `--a63-*` name, fallback or not, and every write of one.
const ANY_TOKEN_READ = /var\(\s*(--a63-[\w-]+)|(?<=[\w-])\((--a63-[\w-]+)\)/g
const TOKEN_WRITE = /(?<![\w-])(--a63-[\w-]+)['"]?\s*:(?!:)/g
// The same for every other prefix the manifest lists (`--color-*`, `--z-layer-*`, `--duration-*`).
const ANY_PRIMITIVE_READ = /var\(\s*(--(?!a63-)[\w-]+)|(?<=[\w-])\((--(?!a63-)[\w-]+)\)/g
const PRIMITIVE_WRITE = /(?<![\w-])(--(?!a63-)[\w-]+)['"]?\s*:(?!:)/g
// A numbered step of a status ramp (`bg-danger-500`), which reads `--color-danger-500`.
// The roles (`bg-danger`, `text-success-text`) are the public surface.
// Values for the raw-value rules, read with every `var()` taken out: what a
// value reads from a token is not a literal.
const VAR_CALL = /var\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g
const withoutVars = value => value.replace(VAR_CALL, ' ')
const LOCAL_Z_INDEX = 10
const Z_UTILITY = /^(-?)z-(?:(\d+)|\[(-?\d+)\])$/
const MOTION_PROPERTY = /^(?:transition|animation)(?:-duration|-timing-function)?$/
const TIME_LITERAL = /(?<![\w.-])(\d*\.?\d+)m?s(?![\w-])/g
const EASE_LITERAL = /cubic-bezier\(|(?<![\w-])ease(?:-in|-out|-in-out)?(?![\w-])/
const MOTION_UTILITY =
  /^(?:duration-(?:\d+|\[(?!var\().*\])|ease-(?:in|out|in-out|fast|inout|pointtopoint|soft|spring|\[(?!var\().*\]))$/
const SHADOW_SCALE_UTILITY = /^(?:shadow|drop-shadow)-(?:2xs|xs|sm|md|lg|xl|2xl)$/
const ARBITRARY_SHADOW_UTILITY = /^(?:shadow|drop-shadow)-\[(.+)\]$/
const RADIUS_PROPERTY =
  /^border(?:-(?:top|bottom)-(?:left|right)|-(?:start|end)-(?:start|end))?-radius$/
const LENGTH = /(?<![\w.-])-?(\d*\.?\d+)(px|rem|em)?(?![\w%.-])/g

// The design-literal rules (`literals: true`): spacing lengths and `color-mix`
// weights written as numbers. ADR 0010 makes the design source the only place
// a value is decided; the design system's own check records the existing ones
// in its baseline, so the count only goes down. Consumers do not run them yet.
const SPACING_PROPERTY =
  /^(?:padding|margin|gap|row-gap|column-gap|scroll-padding|scroll-margin)(?:-(?:block|inline|top|right|bottom|left)(?:-(?:start|end))?)?$/
const SPACING_UTILITY =
  /^-?(?:p[xyseltrb]?|m[xyseltrb]?|gap(?:-[xy])?|space-[xy]|scroll-[mp][xyseltrb]?)-\[([^\]]+)\]$/
const COLOR_MIX_CALL = /color-mix\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g
const PERCENT = /(?<![\w.-])(\d*\.?\d+)%/g

/** The non-zero length literals in a value, outside `var()`. */
function lengthLiterals(value) {
  return [...withoutVars(value).matchAll(LENGTH)]
    .filter(match => match[2] && Number(match[1]) !== 0)
    .map(match => match[0])
}

/** The literal weights of every `color-mix()` in a value, outside `var()`. */
function mixWeights(value) {
  return (withoutVars(value).match(COLOR_MIX_CALL) ?? []).flatMap(call =>
    [...call.matchAll(PERCENT)].map(match => match[0])
  )
}

/** A non-zero time literal or a curve outside `var()`, or null. */
function motionLiteral(value) {
  const bare = withoutVars(value)
  for (const [time, amount] of bare.matchAll(TIME_LITERAL)) {
    if (Number(amount) !== 0) return time
  }
  return EASE_LITERAL.exec(bare)?.[0]?.replace(/\($/, '()') ?? null
}

/** Whether a shadow value has a layer with a literal blur. */
function hasBlur(value) {
  return withoutVars(value)
    .replace(/\b(?:rgba?|hsla?|oklch|oklab|color-mix)\((?:[^()]|\([^()]*\))*\)/g, ' ')
    .split(',')
    .some(layer => {
      const lengths = [...layer.matchAll(LENGTH)].map(match => Number(match[1]))
      return lengths.length >= 3 && lengths[2] !== 0
    })
}

const STATUS_RAMP_UTILITY = new RegExp(
  `^${COLOR_UTILITY}-(?:danger|warning|success|info)-\\d{2,3}(?:\\/\\d+)?$`
)

const GRID_COLUMNS_PROPERTY = /^(?:grid-template-columns|grid-template|grid)$/
const GRID_DISPLAY_UTILITY = /^(?:inline-)?grid$/
const GRID_COLUMNS_UTILITY =
  /^(?:grid-cols-|grid-flow-col|\[grid-template-columns:|\[grid-template:|\[grid:)/
const NATIVE_SCROLL_UTILITY =
  /^(?:overflow-(?:[xy]-)?(?:auto|scroll)|\[overflow(?:-[xy])?:(?:auto|scroll)\])$/
const OVERFLOW_PROPERTY = /^overflow(?:-(?:x|y|inline|block))?$/
const SCROLLBAR_HANDLED =
  /(?<![\w-])(?:scrollbar-none|no-scrollbar|scrollbar-reveal|\[scrollbar-width:none\])(?![\w-])/
const CLASS_NAME = /^[!@\-[a-z0-9][^A-Z]*$/
// A quote right after a letter is an apostrophe (`Don't`), and a `'` string ends on its
// own line; without both, prose in JSX pairs with the next class list's quote.
const CLASS_STRING = /((?<!\w)(?!'[^'\n]*\n)["']|`)((?:(?!\1)[^\\]|\\.)*)\1/g
// Strings that name something rather than style it: the value of an `id`,
// `key` or `name` (an object property or a JSX attribute), and a key read out
// of a map (`tokens['text-primary']`). They can look like utilities
// (`id: 'ease-in-out'`) but never reach `class`, so the utility scan skips them.
const NAMING_STRING =
  /(?<=[\s{,(])(?:id|key|name)\s*[:=]\s*\{?\s*(["'`])(?:(?!\1)[^\\\n]|\\.)*\1|(?<=[\w$)\]]\s*(?:\?\.)?)\[\s*(["'`])(?:(?!\2)[^\\\n]|\\.)*\2\s*\]/g

const DATA_SIDE = /\[data-side=['"]?(?:left|right)\b/
const ALLOW = /craft-allow:\s*([a-z-]+)/g
const FILL_TOKEN =
  /^--a63-(?:surface-[\w-]+|action-(?:primary|neutral|danger)(?:-(?:hover|active|pressed))?|selected(?:-accent)?-background)$/
const TEXT_TOKEN = /^--a63-text-[\w-]+$/
const TEXT_PROPERTY = /^(?:color|-webkit-text-fill-color)$/
const FILL_PROPERTY = /^background(?:-color)?$/
const SINGLE_TOKEN_VALUE = /^var\(\s*(--a63-[\w-]+)\s*\)(?:\s*!important)?$/
const ROLE_UTILITY = /^(text|bg|border(?:-[trblxyse])?|outline|decoration)-(.+?)(?:\/\d+)?$/
const DANGER_FILL = /^--a63-action-danger(?:-hover)?$/
const DANGER_FILL_READ = /var\(\s*(--a63-action-danger(?:-hover)?)\s*[,)]/
const EDGE_PROPERTY =
  /^(?:border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-color)?|outline(?:-color)?|text-decoration(?:-color)?|caret-color)$/
const ARBITRARY_TOKEN = /^(?:\((--a63-[\w-]+)\)|\[var\((--a63-[\w-]+)\)\])$/

/** Whether `kind` (`text` or `bg`) painting `token` puts it outside its role. */
const misusesRole = (kind, token) =>
  kind === 'text'
    ? FILL_TOKEN.test(token)
    : kind === 'bg'
      ? TEXT_TOKEN.test(token)
      : DANGER_FILL.test(token)

/**
 * Drop violations a `craft-allow` comment exempts. A comment that shares its
 * line with code covers that line; a comment on a line of its own covers the
 * line below.
 */
function allowances(text) {
  const allowed = new Map()
  text.split('\n').forEach((line, index) => {
    const code = line.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/g, '').replace(/[{}\s]/g, '')
    const at = code ? index + 1 : index + 2
    for (const [, rule] of line.matchAll(ALLOW)) {
      if (!allowed.has(at)) allowed.set(at, new Set())
      allowed.get(at).add(rule)
    }
  })
  return found => found.filter(({ rule, line }) => !allowed.get(line)?.has(rule))
}

function lineAt(text, index) {
  let line = 1
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++
  return line
}

/** Blank out comments while keeping offsets, so line numbers stay right. */
function blank(text, pattern) {
  return text.replace(pattern, match => match.replace(/[^\n]/g, ' '))
}

/**
 * The `--a63-*` names a source declares, so its own reads are not unknown.
 * @param {string} text
 * @returns {string[]}
 */
export function declaredTokens(text) {
  return [...text.matchAll(TOKEN_DECLARATION)].map(([, declared, named]) => declared ?? named)
}

/** `unknown-token` violations in comment-blanked source. */
function unknownTokens(src, knownTokens) {
  if (!knownTokens) return []
  const known = new Set([...knownTokens, ...declaredTokens(src)])
  const found = []
  for (const match of src.matchAll(TOKEN_READ)) {
    const name = match[1] ?? match[2]
    if (!known.has(name)) {
      found.push({ rule: 'unknown-token', match: name, line: lineAt(src, match.index) })
    }
  }
  return found
}

/**
 * `internal-token` violations in comment-blanked source. `tiers` maps a
 * manifest token to `{ tier, readOnly }`.
 * @param {string} src
 * @param {Map<string, { tier: string, readOnly?: boolean }> | undefined} tiers
 */
function internalTokens(src, tiers) {
  if (!tiers) return []
  const found = []
  for (const match of src.matchAll(ANY_TOKEN_READ)) {
    const name = match[1] ?? match[2]
    if (tiers.get(name)?.tier === 'internal') {
      found.push({ rule: 'internal-token', match: name, line: lineAt(src, match.index) })
    }
  }
  for (const match of src.matchAll(TOKEN_WRITE)) {
    const name = match[1]
    const token = tiers.get(name)
    if (token?.tier === 'internal' || token?.readOnly) {
      found.push({ rule: 'internal-token', match: `${name}:`, line: lineAt(src, match.index) })
    }
  }
  return found
}

/**
 * `internal-primitive` violations in comment-blanked source: a read or write
 * of a token outside the `--a63-` prefix that the manifest marks internal or
 * read-only (the `--color-*` ramps, `--z-layer-*`, `--duration-*`). A warning
 * until the next major, when it folds into `internal-token`.
 * @param {string} src
 * @param {Map<string, { tier: string, readOnly?: boolean }> | undefined} tiers
 */
function internalPrimitives(src, tiers) {
  if (!tiers) return []
  const found = []
  for (const match of src.matchAll(ANY_PRIMITIVE_READ)) {
    const name = match[1] ?? match[2]
    if (tiers.get(name)?.tier === 'internal') {
      found.push({ rule: 'internal-primitive', match: name, line: lineAt(src, match.index) })
    }
  }
  for (const match of src.matchAll(PRIMITIVE_WRITE)) {
    const name = match[1]
    const token = tiers.get(name)
    if (token?.tier === 'internal' || token?.readOnly) {
      found.push({ rule: 'internal-primitive', match: `${name}:`, line: lineAt(src, match.index) })
    }
  }
  return found
}

/** The custom property a value reads when the value is nothing but `var(--x)`. */
const SINGLE_VAR = /^var\(\s*(--[\w-]+)\s*\)$/

/**
 * The public token that stands in for an internal one: a token with the same
 * value, so swapping the name changes nothing on screen, or null. Either a
 * public token is declared as `var(<name>)` (`--a63-elevation-3` is
 * `var(--a63-overlay-shadow)`), or the name's own value is nothing but a
 * `var()` of a public token, following such plain aliases through internal
 * ones. Every declaration counts, in every theme, mode and density: a name a
 * theme sets to something else, or a value that mixes or computes another
 * token, is not a stand-in for it.
 * For a write (`forWrite`), read-only public tokens are skipped: they are read,
 * not set.
 * @param {string} name
 * @param {{ cssVar: string, tier?: string, value?: string, layer?: string }[]} entries manifest entries
 * @param {Record<string, { readOnly?: boolean }>} [publicTier] the manifest's `publicTier`
 * @param {{ forWrite?: boolean }} [options]
 * @returns {string | null}
 */
export function nearestPublicToken(name, entries, publicTier = {}, { forWrite = false } = {}) {
  const usable = cssVar => isPublic.has(cssVar) && !(forWrite && publicTier[cssVar]?.readOnly)
  const isPublic = new Set(entries.filter(e => e.tier === 'public').map(e => e.cssVar))
  /** @type {Map<string, Set<string | null>>} what each declaration of a name reads, when it reads one name */
  const reads = new Map()
  for (const entry of entries) {
    if (!reads.has(entry.cssVar)) reads.set(entry.cssVar, new Set())
    reads.get(entry.cssVar).add(SINGLE_VAR.exec(String(entry.value ?? '').trim())?.[1] ?? null)
  }
  const onlyRead = cssVar => {
    const set = reads.get(cssVar)
    if (!set || set.size !== 1 || set.has(null)) return null
    return [...set][0]
  }
  /* A public token that is, wherever it is declared, nothing but `var(<x>)`. */
  const standIn = new Map()
  for (const cssVar of [...isPublic].sort()) {
    const read = onlyRead(cssVar)
    if (read && usable(cssVar) && !standIn.has(read)) standIn.set(read, cssVar)
  }
  const seen = new Set()
  let current = name.replace(/:$/, '')
  while (current && !seen.has(current)) {
    seen.add(current)
    if (standIn.has(current)) return standIn.get(current)
    const next = onlyRead(current)
    if (!next) return null
    if (usable(next)) return next
    current = next
  }
  return null
}

/**
 * Manifest entries as the `tiers` map the scanners take.
 * @param {{ cssVar: string, tier?: string }[]} entries
 * @param {Record<string, { readOnly?: boolean }>} [publicTier] the manifest's `publicTier`
 */
export function tokenTiers(entries, publicTier = {}) {
  const tiers = new Map()
  for (const entry of entries) {
    if (!entry.tier || tiers.has(entry.cssVar)) continue
    tiers.set(entry.cssVar, {
      tier: entry.tier,
      ...(publicTier[entry.cssVar]?.readOnly ? { readOnly: true } : {}),
    })
  }
  return tiers
}

/** True when the flat rule body starting at `start` only removes the outline. */
function onlyResetsFocus(src, start) {
  const end = src.indexOf('}', start)
  const declarations = src
    .slice(start, end === -1 ? undefined : end)
    .split(';')
    .map(part => part.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
  return declarations.length > 0 && declarations.every(part => CSS_FOCUS_RESET.test(part))
}

/**
 * @param {string} css
 * @param {{ knownTokens?: Iterable<string>, tiers?: Map<string, { tier: string, readOnly?: boolean }>, literals?: boolean }} [options]
 *   `literals` turns on `raw-length` and `raw-mix-weight`.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function scanCss(css, { knownTokens, tiers, literals = false } = {}) {
  const src = blank(css, CSS_COMMENT)
  const found = [
    ...unknownTokens(src, knownTokens),
    ...internalTokens(src, tiers),
    ...internalPrimitives(src, tiers),
  ]
  const selectors = []
  // Per open block: the line of a `display: grid` and whether it names columns, and of an
  // `overflow` that scrolls and whether the block hides the scrollbar.
  const blocks = []
  const closeBlock = () => {
    const block = blocks.pop()
    // A nested `@media` or `@container` styles the same box as the block around it.
    const box = [block]
    while (box.at(-1)?.conditional) box.push(blocks.at(-box.length))
    if (block?.scroll && !box.some(part => part?.hidesScrollbar)) {
      found.push({ rule: 'native-scroll', match: block.scroll, line: block.scrollLine })
    }
    if (block?.display && !block.columns) {
      found.push({ rule: 'grid-columns', match: `display: ${block.display}`, line: block.line })
    }
  }
  // A declaration is `name: value` ending at `;` or `}`; a selector ends at `{`.
  const statement = /([^{};]*)([{};])/g
  let m
  while ((m = statement.exec(src))) {
    const body = m[1]
    const offset = m.index + body.length - body.trimStart().length
    const text = body.trim()
    if (m[2] === '{') {
      selectors.push(text)
      blocks.push({ conditional: text.startsWith('@') })
    }
    if (!text) {
      if (m[2] === '}') {
        selectors.pop()
        closeBlock()
      }
      continue
    }
    const line = lineAt(src, offset)
    if (m[2] === '{') {
      if (CSS_FOCUS.test(text) && !onlyResetsFocus(src, statement.lastIndex)) {
        found.push({ rule: 'focus-visible', match: text, line })
      }
      if (CSS_MODE_SELECTOR.test(text)) {
        found.push({ rule: 'mode-branch', match: text.replace(/\s+/g, ' '), line })
      }
      continue
    }
    // A declaration that ends its block (no trailing `;`) closes the block too.
    if (m[2] === '}') statement.lastIndex = m.index + body.length
    if (text.startsWith('@apply') && !SCROLLBAR_HANDLED.test(text)) {
      const applied = text
        .split(/\s+/)
        .find(name => NATIVE_SCROLL_UTILITY.test(name.split(':').at(-1)))
      if (applied) found.push({ rule: 'native-scroll', match: applied, line })
    }
    const colon = text.indexOf(':')
    if (colon === -1 || text.startsWith('@')) continue
    const property = text.slice(0, colon).trim()
    const value = text.slice(colon + 1).trim()
    const grid = blocks.at(-1)
    if (grid && property === 'display' && /^(?:inline-)?grid\b/.test(value)) {
      grid.display = value.replace(/\s*!important$/, '')
      grid.line = line
    }
    if (grid && GRID_COLUMNS_PROPERTY.test(property)) grid.columns = true
    if (
      grid &&
      !grid.scroll &&
      OVERFLOW_PROPERTY.test(property) &&
      /\b(?:auto|scroll)\b/.test(value)
    ) {
      grid.scroll = `${property}: ${value.replace(/\s*!important$/, '')}`
      grid.scrollLine = line
    }
    if (grid && property === 'scrollbar-width' && /^none\b/.test(value)) grid.hidesScrollbar = true
    const sided = selectors.some(selector => DATA_SIDE.test(selector))
    if (CSS_PHYSICAL_PROPERTY.test(property) && !sided) {
      found.push({ rule: 'physical-properties', match: property, line })
    }
    if (property === 'text-align' && /^(?:left|right)\b/.test(value) && !sided) {
      found.push({ rule: 'physical-properties', match: `text-align: ${value}`, line })
    }
    if (property === 'box-shadow') {
      const ring = [...value.matchAll(CSS_VAR_NAME)].find(([, name]) => isRingToken(name))
      if (ring) {
        found.push({ rule: 'focus-ring-outline', match: `box-shadow: var(${ring[1]})`, line })
      }
    }
    const single = value.match(SINGLE_TOKEN_VALUE)?.[1]
    const kind = TEXT_PROPERTY.test(property) ? 'text' : FILL_PROPERTY.test(property) ? 'bg' : null
    if (single && kind && misusesRole(kind, single)) {
      found.push({ rule: 'token-role', match: `${property}: var(${single})`, line })
    } else if (kind === 'text' || EDGE_PROPERTY.test(property)) {
      const danger = value.match(DANGER_FILL_READ)?.[1]
      if (danger) found.push({ rule: 'token-role', match: `${property}: var(${danger})`, line })
    }
    if (property === 'z-index') {
      const z = Number(value.replace(/\s*!important$/, ''))
      if (Number.isFinite(z) && Math.abs(z) > LOCAL_Z_INDEX) {
        found.push({ rule: 'raw-z-index', match: `z-index: ${z}`, line })
      }
    }
    // A looping animation (a spinner, a shimmer) keeps its own period.
    if (MOTION_PROPERTY.test(property) && !/(?<![\w-])infinite(?![\w-])/.test(value)) {
      const literal = motionLiteral(value)
      if (literal) found.push({ rule: 'raw-motion', match: `${property}: ${literal}`, line })
    }
    if (property === 'box-shadow' && hasBlur(value)) {
      found.push({ rule: 'raw-shadow', match: `box-shadow: ${value}`, line })
    }
    if (RADIUS_PROPERTY.test(property) && !value.includes('var(')) {
      const radius = [...value.matchAll(LENGTH)].find(match => Number(match[1]) !== 0 && match[2])
      if (radius) found.push({ rule: 'raw-radius', match: `${property}: ${radius[0]}`, line })
    }
    if (literals && SPACING_PROPERTY.test(property)) {
      for (const length of lengthLiterals(value)) {
        found.push({ rule: 'raw-length', match: `${property}: ${length}`, line })
      }
    }
    if (literals) {
      for (const weight of mixWeights(value)) {
        found.push({ rule: 'raw-mix-weight', match: `${property}: color-mix ${weight}`, line })
      }
    }
    if (CSS_MASK_PROPERTY.test(property)) continue
    for (const color of value.match(CSS_LITERAL_COLOR) ?? []) {
      if (color === '#0000') continue
      found.push({ rule: 'raw-color', match: `${property}: ${color}`, line })
    }
  }
  return allowances(css)(found)
}

/**
 * Scan TS/TSX source for class-name utilities. Every whitespace-, quote-,
 * backtick- or brace-delimited token is a candidate, so class names in `cn()`,
 * `cva()` and template strings are all covered, and arbitrary values keep
 * their parentheses.
 * Strings that name something are not candidates: the value of an `id`, `key`
 * or `name` (`id: 'ease-in-out'`, `<input name="…">`) and a key read out of a
 * map (`tokens['text-primary']`), which no class list ever is.
 * @param {string} source
 * @param {{ knownTokens?: Iterable<string>, roles?: Record<string, string>, tiers?: Map<string, { tier: string, readOnly?: boolean }>, literals?: boolean }} [options]
 *   `roles` maps a Tailwind color role (`primary`) to the token it reads;
 *   `tiers` turns on `internal-token`.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function scanSource(source, { knownTokens, roles = {}, tiers, literals = false } = {}) {
  const src = blank(source, JS_COMMENT)
  const found = [
    ...unknownTokens(src, knownTokens),
    ...internalTokens(src, tiers),
    ...internalPrimitives(src, tiers),
  ]
  const classes = blank(src, NAMING_STRING)
  const token = /[^\s"'`{}]+/g
  let m
  while ((m = token.exec(classes))) {
    const raw = m[0]
    // Strip variants (`md:`, `hover:`, `[&_p]:`) and the important modifier.
    const utility = raw.slice(raw.lastIndexOf(':') + 1).replace(/^!|!$/g, '')
    const line = () => lineAt(src, m.index)
    if (PALETTE_UTILITY.test(utility) || ARBITRARY_COLOR_UTILITY.test(utility)) {
      found.push({ rule: 'raw-color', match: raw, line: line() })
    }
    if (tiers && STATUS_RAMP_UTILITY.test(utility)) {
      found.push({ rule: 'internal-primitive', match: raw, line: line() })
    }
    const z = Z_UTILITY.exec(utility)
    if (z && Math.abs(Number(z[2] ?? z[3])) > LOCAL_Z_INDEX) {
      found.push({ rule: 'raw-z-index', match: raw, line: line() })
    }
    if (MOTION_UTILITY.test(utility) && utility !== 'duration-0') {
      found.push({ rule: 'raw-motion', match: raw, line: line() })
    }
    const arbitraryShadow = ARBITRARY_SHADOW_UTILITY.exec(utility)
    if (
      SHADOW_SCALE_UTILITY.test(utility) ||
      (arbitraryShadow && hasBlur(arbitraryShadow[1].replace(/_/g, ' ')))
    ) {
      found.push({ rule: 'raw-shadow', match: raw, line: line() })
    }
    const spacing = literals ? SPACING_UTILITY.exec(utility) : null
    if (spacing && lengthLiterals(spacing[1].replace(/_/g, ' ')).length) {
      found.push({ rule: 'raw-length', match: raw, line: line() })
    }
    if (literals && utility.includes('[') && mixWeights(utility.replace(/_/g, ' ')).length) {
      found.push({ rule: 'raw-mix-weight', match: raw, line: line() })
    }
    if (PHYSICAL_UTILITY.test(utility) && !SAFE_AREA.test(raw)) {
      found.push({ rule: 'physical-properties', match: raw, line: line() })
    }
    if (FOCUS_VARIANT.test(raw) && !FOCUS_RESET_UTILITY.test(utility)) {
      found.push({ rule: 'focus-visible', match: raw, line: line() })
    }
    const variants = raw.slice(0, raw.lastIndexOf(':') + 1)
    // `dark:` with nothing after it is an object key (`{ dark: … }`), not a variant.
    if (MODE_VARIANT.test(variants) && utility) {
      found.push({ rule: 'mode-branch', match: raw, line: line() })
    }
    const role = ROLE_UTILITY.exec(utility)
    if (role) {
      const arbitrary = ARBITRARY_TOKEN.exec(role[2])
      const token = arbitrary
        ? (arbitrary[1] ?? arbitrary[2])
        : Object.hasOwn(roles, role[2])
          ? roles[role[2]]
          : null
      if (token && misusesRole(role[1], token)) {
        found.push({ rule: 'token-role', match: raw, line: line() })
      }
    }
    if (
      FOCUS_RING_VARIANT.test(variants) &&
      RING_UTILITY.test(utility) &&
      !FOCUS_RESET_UTILITY.test(utility)
    ) {
      found.push({ rule: 'focus-ring-outline', match: raw, line: line() })
    }
  }
  found.push(...gridColumns(classes), ...nativeScroll(classes))
  return allowances(source)(found)
}

/**
 * `grid-columns` violations in comment-blanked source: a string whose base
 * display is grid and that sets no base column template.
 * @param {string} src
 */
function gridColumns(src) {
  const found = []
  for (const match of src.matchAll(CLASS_STRING)) {
    const classes = match[2].split(/\s+/).filter(Boolean)
    // A lone word is a value (`layout="grid"`), and a capitalised word marks
    // prose (`'Layout grid'`); neither is a class list.
    if (classes.length < 2 || !classes.every(name => CLASS_NAME.test(name))) continue
    const base = classes.filter(name => !name.includes(':')).map(name => name.replace(/^!|!$/g, ''))
    const display = base.find(name => GRID_DISPLAY_UTILITY.test(name))
    if (!display) continue
    if (base.some(name => GRID_COLUMNS_UTILITY.test(name))) continue
    found.push({ rule: 'grid-columns', match: display, line: lineAt(src, match.index) })
  }
  return found
}

/**
 * `native-scroll` violations in comment-blanked source: a utility that makes a box
 * scroll, in a string that does not also hide or restyle the scrollbar.
 * @param {string} src
 */
function nativeScroll(src) {
  const handled = [...src.matchAll(CLASS_STRING)]
    .filter(match => SCROLLBAR_HANDLED.test(match[2]))
    .map(match => [match.index, match.index + match[0].length])
  const found = []
  for (const match of src.matchAll(/[^\s"'`{}]+/g)) {
    const utility = match[0]
      .replace(/^(?:.*:)?(?=!?(?:overflow-|\[overflow))/, '')
      .replace(/^!|!$/g, '')
    if (!NATIVE_SCROLL_UTILITY.test(utility)) continue
    if (handled.some(([start, end]) => match.index >= start && match.index < end)) continue
    found.push({ rule: 'native-scroll', match: match[0], line: lineAt(src, match.index) })
  }
  return found
}

/**
 * The Tailwind color roles from styles' `tailwind/roles.json`, as role -> token.
 * @param {{ groups: { roles: Record<string, string> }[] }} rolesJson
 * @returns {Record<string, string>}
 */
export const roleTokens = rolesJson =>
  Object.assign({}, ...rolesJson.groups.map(group => group.roles))

/**
 * Count violations per `rule | file | match`. Line numbers drift with every
 * edit, so the baseline keys on what was written, not where.
 * @param {{ file: string, rule: string, match: string }[]} violations
 * @returns {Record<string, number>}
 */
export function countViolations(violations) {
  const counts = {}
  for (const { file, rule, match } of violations) {
    const key = `${rule} | ${file} | ${match}`
    counts[key] = (counts[key] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

/**
 * Compare current counts to the baseline. `added` fails the check; `resolved`
 * means the baseline is stale and must shrink with the fix.
 * @param {Record<string, number>} current
 * @param {Record<string, number>} baseline
 */
export function compareToBaseline(current, baseline) {
  const added = []
  const resolved = []
  for (const [key, count] of Object.entries(current)) {
    const allowed = baseline[key] ?? 0
    if (count > allowed) added.push({ key, count: count - allowed })
  }
  for (const [key, allowed] of Object.entries(baseline)) {
    const count = current[key] ?? 0
    if (count < allowed) resolved.push({ key, count: allowed - count })
  }
  return { added, resolved }
}
