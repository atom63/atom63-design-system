import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CDPSession, Locator, Page } from 'playwright'
import {
  ANNOTATION_SIZES,
  type AnnotationEdge,
  annotationAnchor,
  annotationLayout,
  annotationScale,
  annotationScript,
} from './annotate.ts'
import { type CameraMove, cameraFilter, cameraLegs, settle } from './camera.ts'
import {
  bandHeight,
  CAPTION_THEMES,
  type CaptionOptions,
  captionFilter,
  captionWarnings,
  renderCaptionCards,
  writeSrt,
} from './captions.ts'
import { installedFilterFileOption } from './ffmpeg.ts'
import { type CameraMotion, DEFAULT_MOTION } from './motion.ts'
import { revealDelta, wheelMoved } from './reveal.ts'

/**
 * Scripted UI demo recorder.
 *
 * - A fake cursor lives in the page and follows the real (Playwright) mouse events, so clicks, drags and
 *   wheel scrolls drive the actual UI and the cursor shows exactly what happened.
 * - Frames are CDP screenshots rendered at the scale the shot needs (the output width, times the camera's
 *   zoom), not the screencast or `recordVideo`, which only give CSS-pixel frames however high the device
 *   scale factor, so a push-in stayed soft. They are re-timed to constant 30 fps by ffmpeg.
 * - A camera track (zoom + focus point) is recorded as moves on the same clock and rendered by ffmpeg
 *   `zoompan`, so pushing in on a control never changes what the page sees.
 */

export interface DirectorOptions {
  /** Output frame rate. Default 30. */
  fps?: number
  /** Longest a stall outside `hold()` may last in the video, in seconds. Default 0.12. */
  maxStall?: number
  /** The one camera move (curve + length). The cursor moves on the same curve. Default `DEFAULT_MOTION`. */
  motion?: CameraMotion
  /** How to find the parts of the project's controls. Default `DEFAULT_UI`. */
  ui?: Partial<UiAdapter>
  /** Where the cursor rests when filming starts, in CSS pixels. Default 62% across, 78% down the viewport. */
  cursor?: { x: number; y: number }
  /**
   * How sharp the frames are. Each is rendered at `width / viewport width × the camera's zoom` device pixels
   * per CSS pixel, so the shot fills `width` (the output width) without upscaling, up to `maxScale`. A frame that
   * takes longer than about 90 ms lowers the next frame's scale, so motion keeps its frame rate. Default width
   * 1920, `maxScale` 3.
   */
  capture?: { width?: number; maxScale?: number }
  /**
   * Where `caption()` cards go and their colours: a band under the video (default) or a lower third over it.
   * `false` refuses `caption()` (a comparison's sides; its cards are the scene's `captions`).
   */
  captions?: CaptionOptions | false
}

/**
 * Where the recorder finds the parts of a project's controls. The defaults work for native controls and for
 * headless libraries that mark parts with `data-slot` (Base UI, shadcn, Atom63); override in `demo.config.ts`.
 */
export interface UiAdapter {
  /** The listbox option for `value`, once a select is open. */
  option: (page: Page, value: string) => Locator
  /** The select trigger with this id. */
  selectTrigger: (page: Page, id: string) => Locator
  /** The draggable thumb of a slider (the locator `slider()` returns, usually `role=slider`). */
  sliderThumb: (slider: Locator) => Locator
  /** The slider's track: positions 0..1 in `drag()` run along it. */
  sliderTrack: (slider: Locator) => Locator
}

/** Picks the first locator that matches anything, else the slider itself (a native `<input type=range>`). */
async function firstPresent(candidates: Locator[], fallback: Locator) {
  for (const candidate of candidates) if ((await candidate.count()) > 0) return candidate
  return fallback
}

export const DEFAULT_UI: UiAdapter = {
  option: (page, value) =>
    page
      .locator(`[role='option'][data-value='${value}']`)
      .or(page.getByRole('option', { name: value, exact: true }))
      .first(),
  selectTrigger: (page, id) => page.locator(`#${id}`),
  sliderThumb: slider => slider.locator('xpath=ancestor-or-self::*[@data-slot="slider-thumb"][1]'),
  // The control (the full hit area) when there is one, else the track; the control contains the track, so it comes first.
  sliderTrack: slider =>
    slider
      .locator('xpath=ancestor::*[@data-slot="slider-control"][1]')
      .or(slider.locator('xpath=ancestor::*[@data-slot="slider-track"][1]'))
      .first(),
}

/** A region to frame with `Director.frame()`: a selector, counted on both axes or only on one. */
export interface FramePart {
  at: string
  axis?: 'x' | 'y' | 'xy'
}

/** Thrown from a scene's `setup` when the scene cannot run on this build (say, its tool is not there). */
export class SkipScene extends Error {
  name = 'SkipScene'
}

/**
 * A scripted demo. `setup` runs before recording starts (open the page, get to the screen); `run` is what is
 * filmed in the default style. `styles` holds scripts for other styles by name (`styles.spec` for `--style
 * spec`: square frame, one tweak per beat, captions and spec marks). See SOP.md.
 */
export interface Scene {
  id: string
  title: string
  setup: (page: Page, baseUrl: string) => Promise<void>
  run: (director: Director) => Promise<void>
  styles?: Record<string, (director: Director) => Promise<void>>
  /** Where the cursor rests when filming starts, in CSS pixels: put it near the first thing it clicks. */
  cursor?: { x: number; y: number }
}

export interface EncodeOptions {
  /** Output width in pixels; the height follows the viewport's aspect ratio. Default 1920. */
  width?: number
  /** x264 CRF. Default 18. */
  crf?: number
  /** x264 preset. Default 'slow'; use 'veryfast' for previews. */
  preset?: string
  /** Also write a JPEG cover (the last frame) next to the video. Default true. */
  cover?: boolean
}

/** Cursor + click ring, drawn above everything. Neutral so it fits any theme. */
const cursorScript = (ease: string) => `
(() => {
  if (window.__demoCursor) return
  window.__demoCursor = true
  const install = () => {
    const style = document.createElement('style')
    style.textContent = \`
      #demo-cursor { position: fixed; left: 0; top: 0; width: 28px; height: 28px; z-index: 2147483647;
        pointer-events: none; transform: translate(-200px, -200px); transition: opacity .2s; will-change: transform; }
      #demo-cursor svg { position: absolute; left: -3px; top: -2px; filter: drop-shadow(0 2px 4px rgb(0 0 0 / .45));
        transform-origin: 3px 2px; transition: transform .12s ease-out; }
      #demo-cursor[data-down] svg { transform: scale(.86); }
      .demo-ring { position: fixed; z-index: 2147483646; pointer-events: none; width: 44px; height: 44px; margin: -22px 0 0 -22px;
        border-radius: 50%; border: 2px solid rgb(255 255 255 / .9); box-shadow: 0 0 0 1px rgb(0 0 0 / .25);
        animation: demo-ring .5s ${ease} forwards; }
      @keyframes demo-ring { from { transform: scale(.3); opacity: .95 } to { transform: scale(1.15); opacity: 0 } }
      * { cursor: none !important; }
    \`
    document.head.appendChild(style)
    const cursor = document.createElement('div')
    cursor.id = 'demo-cursor'
    cursor.innerHTML = '<svg width="24" height="28" viewBox="0 0 24 28"><path d="M3 2 L3 22 L8.2 17.4 L11.6 25.2 L15 23.7 L11.7 16.1 L18.6 15.6 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    document.body.appendChild(cursor)
    const place = (e) => { cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)' }
    window.addEventListener('mousemove', place, true)
    window.addEventListener('pointermove', place, true)
    window.addEventListener('mousedown', (e) => {
      place(e)
      cursor.setAttribute('data-down', '')
      const ring = document.createElement('div')
      ring.className = 'demo-ring'
      ring.style.left = e.clientX + 'px'
      ring.style.top = e.clientY + 'px'
      document.body.appendChild(ring)
      setTimeout(() => ring.remove(), 600)
    }, true)
    window.addEventListener('mouseup', () => cursor.removeAttribute('data-down'), true)
  }
  if (document.body) install()
  else document.addEventListener('DOMContentLoaded', install)
})()
`

/**
 * Spec marks for the spec style: a dashed box around the element being changed, hairline guides across the
 * frame at its edges and a mono label ("shift 0 → 1"). They follow the element while the page scrolls and are
 * drawn in the page, so camera push-ins magnify them with the control.
 */
const specScript = (ease: string) => `
(() => {
  if (window.__demoSpec) return
  window.__demoSpec = true
  const PINK = 'rgb(255 92 138)'
  const style = document.createElement('style')
  style.textContent = \`
    .demo-spec { position: fixed; inset: 0; z-index: 2147483645; pointer-events: none; animation: demo-spec-in .35s ${ease} both; }
    .demo-spec[data-out] { animation: demo-spec-out .25s ease-in both; }
    .demo-spec__box { position: absolute; border: 1px dashed \${PINK}; border-radius: 6px; }
    .demo-spec__guide { position: absolute; left: 0; right: 0; height: 0; border-top: 1px solid \${PINK}; opacity: .45; }
    .demo-spec__vguide { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1px solid \${PINK}; opacity: .45; }
    .demo-spec__label { position: absolute; font: 500 12px/1 ui-monospace, 'JetBrains Mono', 'DejaVu Sans Mono', monospace;
      color: \${PINK}; white-space: nowrap; letter-spacing: .02em; padding: 4px 6px; border-radius: 4px;
      background: rgb(16 16 18 / .92); box-shadow: 0 0 0 1px rgb(255 92 138 / .35); transform: translateY(-50%); }
    @keyframes demo-spec-in { from { opacity: 0 } to { opacity: 1 } }
    @keyframes demo-spec-out { to { opacity: 0 } }
  \`
  document.head.appendChild(style)
  const marks = new Map()
  const place = () => {
    for (const [id, mark] of marks) {
      const target = document.querySelector('[data-demo-spec="' + id + '"]')
      if (!target) continue
      const r = target.getBoundingClientRect()
      const pad = 4
      const x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2
      Object.assign(mark.box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
      mark.top.style.top = y + 'px'
      mark.bottom.style.top = (y + h) + 'px'
      mark.left.style.left = x + 'px'
      mark.right.style.left = (x + w) + 'px'
      // The label sits on the box's centre line, outside it: to the right if it fits, else to the left.
      const width = mark.label.offsetWidth
      const right = x + w + 10 + width < window.innerWidth - 8
      Object.assign(mark.label.style, { left: (right ? x + w + 10 : Math.max(8, x - 10 - width)) + 'px', top: (y + h / 2) + 'px' })
    }
    requestAnimationFrame(place)
  }
  requestAnimationFrame(place)
  window.__demoSpecAdd = (id, text, guides) => {
    const root = document.createElement('div')
    root.className = 'demo-spec'
    const part = (cls) => { const el = document.createElement('div'); el.className = cls; root.appendChild(el); return el }
    const mark = { root, top: part('demo-spec__guide'), bottom: part('demo-spec__guide'), left: part('demo-spec__vguide'),
      right: part('demo-spec__vguide'), box: part('demo-spec__box'), label: part('demo-spec__label') }
    if (!guides) for (const el of [mark.top, mark.bottom, mark.left, mark.right]) el.style.display = 'none'
    mark.label.textContent = text
    document.body.appendChild(root)
    marks.set(id, mark)
  }
  window.__demoSpecClear = () => {
    for (const [id, mark] of marks) {
      mark.root.setAttribute('data-out', '')
      setTimeout(() => mark.root.remove(), 300)
      marks.delete(id)
      document.querySelector('[data-demo-spec="' + id + '"]')?.removeAttribute('data-demo-spec')
    }
  }
})()
`

/** A caption card for one beat, on the screencast clock. */
type Caption = { start: number; end?: number; title: string; detail?: string; file?: string }

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Device pixels per CSS pixel for a frame: the output width over the viewport, times the camera's zoom, so the
 * shot fills the output without upscaling. Between 1 and `maxScale`, and no more than `budget` (lowered while
 * frames are slow to render).
 */
export function captureScale(input: {
  width: number
  viewport: number
  zoom: number
  maxScale: number
  budget?: number
}) {
  const wanted = (input.width / input.viewport) * input.zoom
  return Math.max(1, Math.min(input.maxScale, input.budget ?? Infinity, wanted))
}

export class Director {
  private cdp?: CDPSession
  private frames: { file: string; time: number; scale: number }[] = []
  private capturing?: Promise<void>
  private stopping = false
  private captureWidth: number
  private maxScale: number
  /** Lowered while frames are slow to render, raised back as they speed up. */
  private budget = Infinity
  private writes: Promise<void>[] = []
  private frameDir: string
  private t0 = 0
  private x = 0
  private y = 0
  private moves: CameraMove[] = []
  /** Stretches of capture time with a fixed playback speed: `hold()` (1x) and `animate()` (retimed). */
  private segments: { start: number; end: number; scale: number }[] = []
  private camera = { zoom: 1, cx: 0.5, cy: 0.5 }
  private captions: Caption[] = []
  /** Annotations, for the reading-time check and the SRT (they are drawn in the page, not at encode). */
  private notes: Caption[] = []
  private specCount = 0
  readonly page: Page
  readonly viewport: { width: number; height: number }
  readonly motion: CameraMotion
  readonly ui: UiAdapter
  private fps: number
  private maxStall: number
  private captionOptions: CaptionOptions | false

  constructor(page: Page, workDir: string, options: DirectorOptions = {}) {
    this.page = page
    this.fps = options.fps ?? 30
    this.maxStall = options.maxStall ?? 0.12
    this.motion = options.motion ?? DEFAULT_MOTION
    this.ui = { ...DEFAULT_UI, ...options.ui }
    this.viewport = page.viewportSize() ?? { width: 1440, height: 900 }
    this.frameDir = join(workDir, 'frames')
    this.x = options.cursor?.x ?? this.viewport.width * 0.62
    this.y = options.cursor?.y ?? this.viewport.height * 0.78
    this.captionOptions = options.captions ?? {}
    this.captureWidth = options.capture?.width ?? 1920
    this.maxScale = options.capture?.maxScale ?? 3
  }

  /** Installs the cursor in every document the page opens. Call before the scene's `setup`. */
  static async prepare(page: Page, motion: CameraMotion = DEFAULT_MOTION) {
    await page.addInitScript(cursorScript(motion.ease.css))
  }

  /** Seconds since recording started, on the capture clock. */
  now() {
    return Date.now() / 1000 - this.t0
  }

  async start() {
    rmSync(this.frameDir, { recursive: true, force: true })
    mkdirSync(this.frameDir, { recursive: true })
    await this.page.evaluate(cursorScript(this.motion.ease.css))
    await this.page.mouse.move(this.x, this.y)
    this.cdp = await this.page.context().newCDPSession(this.page)
    this.t0 = Date.now() / 1000
    this.stopping = false
    this.capturing = this.captureLoop(this.cdp)
  }

  private captureScale() {
    return captureScale({
      width: this.captureWidth,
      viewport: this.viewport.width,
      zoom: this.camera.zoom,
      maxScale: this.maxScale,
      budget: this.budget,
    })
  }

  /**
   * Renders frames back to back until `stop()`. A frame identical to the one before is dropped, so a page that
   * doesn't change leaves a gap, as the screencast did, and the time warp can squeeze a frozen stretch.
   */
  private async captureLoop(cdp: CDPSession) {
    let last = ''
    while (!this.stopping) {
      const scale = this.captureScale()
      const requested = this.now()
      try {
        const { cssVisualViewport: v } = await cdp.send('Page.getLayoutMetrics')
        const { data } = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 92,
          optimizeForSpeed: true,
          clip: {
            x: v.pageX,
            y: v.pageY,
            width: this.viewport.width,
            height: this.viewport.height,
            scale,
          },
        })
        const done = this.now()
        // Keep frames quick: a slow one lowers the scale, quick ones let it climb back.
        if (done - requested > 0.09) this.budget = Math.max(1, scale * 0.8)
        else if (done - requested < 0.05) this.budget = Math.min(Infinity, this.budget * 1.1)
        const hash = createHash('md5').update(data).digest('hex')
        if (hash === last) continue
        last = hash
        const file = join(this.frameDir, `${String(this.frames.length).padStart(5, '0')}.jpg`)
        this.frames.push({ file, time: (requested + done) / 2, scale })
        this.writes.push(writeFile(file, Buffer.from(data, 'base64')))
      } catch {
        if (this.stopping) break
        await sleep(16)
      }
    }
  }

  /** Moves the mouse a hair and back, so the page repaints. */
  private async nudge() {
    await this.page.mouse.move(this.x + 0.5, this.y)
    await this.page.mouse.move(this.x, this.y)
  }

  /** An intentional pause: kept at full length in the video. Every other frozen stretch is squeezed. */
  async hold(ms: number) {
    const start = this.now()
    await sleep(ms)
    this.segments.push({ start, end: this.now(), scale: 1 })
  }

  /**
   * Films the app playing an animation. `run` plays it and resolves with how long that stretch should last in
   * the video (for a timeline: frames advanced / timeline fps). The stretch is retimed uniformly to that
   * length, so a tool that renders slower than real time still plays at its true speed in the video.
   */
  async animate(run: () => Promise<number>) {
    const start = this.now()
    const seconds = await run()
    const end = this.now()
    if (end > start && seconds > 0)
      this.segments.push({ start, end, scale: seconds / (end - start) })
    if (process.env.DEMO_DEBUG)
      console.log(`animate ${start.toFixed(2)}–${end.toFixed(2)} s -> ${seconds.toFixed(2)} s`)
  }

  // ---------- Cursor ----------

  async moveTo(x: number, y: number, duration = 650) {
    const fromX = this.x
    const fromY = this.y
    const distance = Math.hypot(x - fromX, y - fromY)
    const ms = Math.max(160, Math.min(duration, 260 + distance * 0.9))
    const steps = Math.max(4, Math.round(ms / 16))
    // A slight arc reads as a hand, not a robot.
    const bow = Math.min(40, distance * 0.08)
    const nx = -(y - fromY) / (distance || 1)
    const ny = (x - fromX) / (distance || 1)
    const begin = Date.now()
    for (let i = 1; i <= steps; i += 1) {
      const t = this.motion.ease.at(i / steps)
      const arc = Math.sin(Math.PI * t) * bow
      this.x = fromX + (x - fromX) * t + nx * arc
      this.y = fromY + (y - fromY) * t + ny * arc
      await this.page.mouse.move(this.x, this.y)
      const due = begin + (ms * i) / steps
      const wait = due - Date.now()
      if (wait > 0) await sleep(wait)
    }
    this.x = x
    this.y = y
    return ms
  }

  private async center(target: Locator, ax = 0.5, ay = 0.5) {
    await target.waitFor({ state: 'visible', timeout: 30_000 })
    await this.reveal(target)
    const box = await target.boundingBox()
    if (!box) throw new Error(`no box for ${target}`)
    return { x: box.x + box.width * ax, y: box.y + box.height * ay, box }
  }

  /**
   * Scrolls a target into view with the wheel under the cursor, the way a person would. The edge margin
   * follows the viewport's height, and it stops as soon as a wheel moves nothing (a page or panel that can't
   * scroll), so a control near the bottom of a short panel is clicked at once.
   */
  async reveal(target: Locator) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const box = await target.boundingBox()
      if (!box) return
      const delta = revealDelta(box, this.viewport.height)
      if (delta === 0) return
      const hoverX = Math.min(Math.max(box.x + box.width / 2, 8), this.viewport.width - 8)
      const hoverY = Math.min(Math.max(this.viewport.height / 2, 8), this.viewport.height - 8)
      if (Math.hypot(this.x - hoverX, this.y - hoverY) > 30) await this.moveTo(hoverX, hoverY, 420)
      for (let i = 0; i < 6; i += 1) {
        await this.page.mouse.wheel(0, delta / 6)
        await sleep(18)
      }
      await sleep(120)
      const after = await target.boundingBox()
      if (!after || !wheelMoved(box, after)) return
    }
  }

  /** If the camera is pushed in and `point` is outside the shot, re-aims the camera so it is in view. */
  private keepInShot(point: { x: number; y: number }) {
    const { zoom, cx, cy } = this.camera
    if (zoom <= 1.001) return
    const half = 0.5 / zoom
    const margin = 0.1 / zoom
    const px = point.x / this.viewport.width
    const py = point.y / this.viewport.height
    const inside =
      px > cx - half + margin &&
      px < cx + half - margin &&
      py > cy - half + margin &&
      py < cy + half - margin
    if (inside) return
    const nextX = px < cx - half + margin || px > cx + half - margin ? px : cx
    const nextY = py < cy - half + margin || py > cy + half - margin ? py : cy
    this.cameraTo(zoom, nextX, nextY)
  }

  /** Moves the cursor onto a target (scrolling it into view and into shot first). */
  async hover(target: Locator, options: { ax?: number; ay?: number } = {}) {
    const point = await this.center(target, options.ax, options.ay)
    this.keepInShot(point)
    await this.moveTo(point.x, point.y)
  }

  /** Presses and releases the mouse where the cursor is. */
  async press() {
    await this.page.mouse.down()
    await sleep(90)
    await this.page.mouse.up()
  }

  async click(target: Locator, options: { ax?: number; ay?: number; dwell?: number } = {}) {
    await this.hover(target, options)
    await sleep(options.dwell ?? 140)
    await this.press()
  }

  /** Clicks a field, selects its text and types like a person. */
  async type(target: Locator, text: string, delay = 120) {
    await this.click(target)
    await this.page.keyboard.press('ControlOrMeta+A')
    await sleep(160)
    // Each keystroke re-renders; pace the typing at `delay` per character however long the renders take.
    await this.animate(async () => {
      for (const char of text) {
        await this.page.keyboard.insertText(char)
        await sleep(delay)
      }
      return (text.length * delay) / 1000
    })
  }

  /** Opens a custom select by its trigger id and picks the option with `value` (see `UiAdapter`). */
  async select(id: string, value: string) {
    await this.click(this.ui.selectTrigger(this.page, id))
    const option = this.ui.option(this.page, value)
    await option.waitFor({ state: 'visible' })
    await sleep(220)
    await this.click(option)
    await option.waitFor({ state: 'detached' }).catch(() => undefined)
  }

  /**
   * Drags a slider thumb through a list of positions (0..1 along the track), with pauses so each
   * re-render shows.
   */
  async drag(
    slider: Locator,
    stops: number[],
    options: { msPerStop?: number; pause?: number } = {}
  ) {
    await slider.waitFor({ state: 'attached', timeout: 30_000 })
    const thumb = await firstPresent([this.ui.sliderThumb(slider)], slider)
    const track = await firstPresent([this.ui.sliderTrack(slider)], slider)
    await this.reveal(track)
    const thumbBox = await thumb.boundingBox()
    const trackBox = await track.boundingBox()
    if (!thumbBox || !trackBox) throw new Error('slider has no box')
    const y = thumbBox.y + thumbBox.height / 2
    this.keepInShot({ x: trackBox.x + trackBox.width / 2, y })
    await this.moveTo(thumbBox.x + thumbBox.width / 2, y)
    await sleep(160)
    // Every step of a drag re-renders; pace the drag as planned however long the renders take.
    await this.animate(async () => {
      let planned = 0
      await this.page.mouse.down()
      for (const stop of stops) {
        const x = trackBox.x + trackBox.width * Math.min(Math.max(stop, 0), 1)
        planned += await this.moveTo(x, y, options.msPerStop ?? 800)
        await sleep(options.pause ?? 260)
        planned += options.pause ?? 260
      }
      await this.page.mouse.up()
      return planned / 1000
    })
  }

  /** The slider with that accessible name (its label). */
  slider(name: RegExp | string) {
    return this.page.getByRole('slider', { name })
  }

  /** The track of a slider: the element a spec mark around a slider goes on. */
  track(slider: Locator) {
    return this.ui.sliderTrack(slider)
  }

  // ---------- Captions and spec marks ----------

  /**
   * Starts a beat's caption card: a title and an optional detail line ("shift 0 → 1"), in a band under the
   * video or as a lower third over it (`captions.place`), in screen space (camera moves don't move it). It
   * lasts until the next `caption()`, or `caption()` with no title, or the end of the video, and fades in and
   * out. Two lines at most; the encode warns when a card is shown for less time than it takes to read.
   */
  caption(title?: string, detail?: string) {
    if (this.captionOptions === false && title)
      throw new Error(
        "caption() is not available here: a comparison's cards are the scene's `captions`"
      )
    const now = this.now()
    const open = this.captions[this.captions.length - 1]
    if (open && open.end === undefined) open.end = now
    if (title) this.captions.push({ start: now, title, detail })
  }

  /**
   * Points at a piece of UI: a dot on the target, a straight line out from it, and `text` in a bubble at the end
   * of the line. The dot sits on the middle of the target's `edge` (default `top`), or at `at` (page pixels from
   * the box's top left, for a text baseline). The bubble goes on that side, or the other when it doesn't fit,
   * slid inside the shot and never over the target. Waits for the camera to land first, and is sized for that
   * shot. Replaces the previous annotation; `annotate()` with no target clears it. Two lines at most. Measure
   * once: call it when the target has stopped moving.
   */
  async annotate(
    target?: Locator,
    text?: string,
    options: { edge?: AnnotationEdge; at?: { x: number; y: number } } = {}
  ) {
    if (this.captionOptions === false && text)
      throw new Error('annotate() is not available in a comparison: its sides play the same script')
    await this.page.evaluate(annotationScript(this.motion.ease.css))
    const now = this.now()
    const open = this.notes[this.notes.length - 1]
    if (open && open.end === undefined) open.end = now
    if (!target || !text) {
      await this.page.evaluate(() =>
        (window as unknown as { __demoNoteClear: () => void }).__demoNoteClear()
      )
      return
    }
    // Let the camera land, at full length, so the note is sized for the shot it appears in.
    const last = this.moves[this.moves.length - 1]
    const landed = last ? last.start + this.motion.seconds - this.now() : 0
    if (landed > 0) await this.hold(landed * 1000)
    const box = await target.boundingBox()
    if (!box) throw new Error(`annotate: "${text}" has no target on screen`)
    const k = annotationScale(this.viewport.width, this.camera.zoom)
    const sizes = Object.fromEntries(
      Object.entries(ANNOTATION_SIZES).map(([key, value]) => [key, value * k])
    ) as { [K in keyof typeof ANNOTATION_SIZES]: number }
    const measured = await this.page.evaluate(
      ([value, s]) =>
        (
          window as unknown as {
            __demoNoteMeasure: (
              a: string,
              b: unknown
            ) => { width: number; height: number; lines: number }
          }
        ).__demoNoteMeasure(value, s),
      [text, sizes] as const
    )
    if (measured.lines > 2)
      throw new Error(`annotate: "${text}" runs to ${measured.lines} lines; keep it to two`)
    const width = this.viewport.width / this.camera.zoom
    const height = this.viewport.height / this.camera.zoom
    const edge = options.edge ?? 'top'
    const layout = annotationLayout({
      anchor: annotationAnchor(box, edge, options.at),
      target: box,
      bubble: measured,
      shot: {
        x: this.camera.cx * this.viewport.width - width / 2,
        y: this.camera.cy * this.viewport.height - height / 2,
        width,
        height,
      },
      edge,
      line: sizes.line,
      gap: sizes.gap,
      inset: sizes.inset,
      corner: sizes.radius + 6 * k,
    })
    await this.page.evaluate(
      ([value, s, l]) =>
        (
          window as unknown as { __demoNoteShow: (a: string, b: unknown, c: unknown) => void }
        ).__demoNoteShow(value, s, l),
      [text, sizes, layout] as const
    )
    this.notes.push({ start: this.now(), title: text })
  }

  /**
   * Draws spec marks on a target: a dashed box, hairline guides across the frame at its edges (`guides`,
   * default true) and a mono `label` such as "shift 0 → 1". Marks stay until `unmark()`.
   */
  async mark(target: Locator, label: string, options: { guides?: boolean } = {}) {
    const id = `m${(this.specCount += 1)}`
    await target.waitFor({ state: 'visible', timeout: 30_000 })
    await this.page.evaluate(specScript(this.motion.ease.css))
    await target.evaluate((el, value) => el.setAttribute('data-demo-spec', value), id)
    await this.page.evaluate(
      ([value, text, guides]) =>
        (
          window as unknown as { __demoSpecAdd: (a: string, b: string, c: boolean) => void }
        ).__demoSpecAdd(value, text, guides),
      [id, label, options.guides ?? true] as const
    )
  }

  /** Fades out every spec mark. */
  async unmark() {
    await this.page.evaluate(() =>
      (window as unknown as { __demoSpecClear?: () => void }).__demoSpecClear?.()
    )
  }

  private get captionPlace() {
    return (this.captionOptions || {}).place ?? 'band'
  }

  private get captionTheme() {
    return (this.captionOptions || {}).theme ?? 'dark'
  }

  /** Draws each caption card to a PNG in the browser (so CJK and the UI fonts just work). */
  private async renderCaptions() {
    const files = await renderCaptionCards(this.page.context(), this.captions, {
      dir: this.frameDir,
      width: this.viewport.width,
      height: bandHeight(this.viewport.height),
      place: this.captionPlace,
      theme: this.captionTheme,
    })
    files.forEach((file, i) => (this.captions[i].file = file))
  }

  // ---------- Camera ----------

  /** Moves the camera onto a target (or a viewport point) at `zoom`; zoom 1 is the full frame. One standard move. */
  async focus(target: Locator | { x: number; y: number }, zoom: number) {
    let point: { x: number; y: number }
    if ('x' in target) point = target
    else {
      const box = await target.boundingBox()
      if (!box) throw new Error('camera target has no box')
      point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    }
    this.cameraTo(zoom, point.x / this.viewport.width, point.y / this.viewport.height)
  }

  /** Back to the full frame. One standard move. */
  wide() {
    this.cameraTo(1, 0.5, 0.5)
  }

  /**
   * Frames the union of some page regions, measured live so the shot follows the layout. A part counts on both
   * axes, or only on one (a full-height side panel widens the shot but must not stop the push-in). The zoom is
   * whatever fits, between 1 and `max` (default 2.4). One standard move.
   */
  async frame(parts: (string | FramePart)[], options: { pad?: number; max?: number } = {}) {
    const pad = options.pad ?? 28
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity
    for (const raw of parts) {
      const part = typeof raw === 'string' ? { at: raw } : raw
      const target = this.page.locator(part.at).first()
      const box = (await target.count()) ? await target.boundingBox() : null
      if (!box) continue
      if (part.axis !== 'y') {
        x0 = Math.min(x0, box.x)
        x1 = Math.max(x1, box.x + box.width)
      }
      if (part.axis !== 'x') {
        y0 = Math.min(y0, box.y)
        y1 = Math.max(y1, box.y + box.height)
      }
    }
    if (![x0, x1, y0, y1].every(Number.isFinite)) return this.wide()
    x0 = Math.max(0, x0 - pad)
    x1 = Math.min(this.viewport.width, x1 + pad)
    y0 = Math.max(0, y0 - pad)
    y1 = Math.min(this.viewport.height, y1 + pad)
    const zoom = Math.min(
      options.max ?? 2.4,
      Math.max(1, Math.min(this.viewport.width / (x1 - x0), this.viewport.height / (y1 - y0)))
    )
    if (zoom < 1.04) return this.wide()
    return this.focus({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, zoom)
  }

  private cameraTo(zoom: number, cx: number, cy: number) {
    // Keep the crop inside the frame so the edges never show.
    const shot = settle({ zoom, cx, cy })
    // Point to point: a new move waits for the previous one to land.
    const last = this.moves[this.moves.length - 1]
    const start = Math.max(this.now(), last ? last.start + this.motion.seconds : 0)
    this.moves.push({ start, ...shot })
    this.camera = shot
  }

  // ---------- Output ----------

  async stop() {
    await this.nudge()
    await sleep(200)
    this.stopping = true
    await this.capturing
    await Promise.all(this.writes)
    await this.cdp?.detach().catch(() => undefined)
    const end = this.now()
    this.caption()
    const open = this.notes[this.notes.length - 1]
    if (open && open.end === undefined) open.end = end
    await this.renderCaptions()
    return end
  }

  /**
   * Maps capture time to video time. `hold()` and `animate()` stretches keep their set speed; any other gap
   * between frames is the page busy rendering (the cursor freezes too) and is squeezed to `maxStall`, so the
   * video shows the result, not the wait.
   */
  private timewarp(frames: { time: number }[]) {
    const MAX_STALL = this.maxStall
    const capture = [frames[0].time]
    const output = [0]
    for (let i = 1; i < frames.length; i += 1) {
      const a = frames[i - 1].time
      const b = frames[i].time
      let covered = 0
      let timed = 0
      for (const segment of this.segments) {
        const overlap = Math.max(0, Math.min(b, segment.end) - Math.max(a, segment.start))
        covered += overlap
        timed += overlap * segment.scale
      }
      const gap = b - a
      capture.push(b)
      output.push(output[i - 1] + timed + Math.min(Math.max(gap - covered, 0), MAX_STALL))
    }
    return (t: number) => {
      if (t <= capture[0]) return output[0] + (t - capture[0])
      const last = capture.length - 1
      if (t >= capture[last]) return output[last] + (t - capture[last])
      let lo = 0
      let hi = last
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (capture[mid] <= t) lo = mid
        else hi = mid
      }
      const span = capture[hi] - capture[lo]
      return output[lo] + (span > 0 ? ((t - capture[lo]) / span) * (output[hi] - output[lo]) : 0)
    }
  }

  /**
   * Writes an H.264 MP4 (and a JPEG cover). Returns the video length in seconds.
   *
   * The captures are resampled to a constant 1 / fps clock, then each frame is cut through the camera with the
   * ffmpeg `perspective` filter: the shot from `cameraAt` becomes four sub-pixel source corners, evaluated per
   * frame on that clock, and the result is downscaled with Lanczos. (`zoompan` snapped the crop's position and
   * size to whole source pixels separately, so zoom and pan stepped out of step and shimmered.)
   */
  async encode(outFile: string, endTime: number, options: EncodeOptions = {}) {
    const FPS = this.fps
    const even = (n: number) => Math.round(n / 2) * 2
    const size = {
      width: even(options.width ?? 1920),
      height: even(((options.width ?? 1920) * this.viewport.height) / this.viewport.width),
    }
    const scale = size.width / this.viewport.width
    if (this.frames.length === 0) throw new Error('no frames captured')
    const frames = [...this.frames].sort((a, b) => a.time - b.time)
    const warp = this.timewarp(frames)
    const times = frames.map(frame => warp(frame.time))
    if (process.env.DEMO_DEBUG)
      for (const seg of this.segments)
        if (seg.scale !== 1)
          console.log(
            `segment ${seg.start.toFixed(2)}–${seg.end.toFixed(2)} -> video ${warp(seg.start).toFixed(2)}–${warp(seg.end).toFixed(2)}`
          )
    const end = Math.max(warp(endTime), times[times.length - 1] + 0.5)
    const lines: string[] = []
    for (let i = 0; i < frames.length; i += 1) {
      const next = i + 1 < frames.length ? times[i + 1] : end
      lines.push(
        `file '${frames[i].file}'`,
        `duration ${Math.max(next - times[i], 0.001).toFixed(4)}`
      )
    }
    lines.push(`file '${frames[frames.length - 1].file}'`)
    const list = join(this.frameDir, 'list.txt')
    writeFileSync(list, lines.join('\n'))

    const legs = cameraLegs(this.moves, warp, this.motion)
    const camera = legs.length ? `,${cameraFilter(legs, FPS, this.motion)}` : ''
    // Frames come at the scale each shot needed; bring them to one size, the sharpest captured, before the camera
    // cuts them (filters keep running across the size changes: `-reinit_filter 0`).
    const top = Math.max(...frames.map(frame => frame.scale))
    const canvas = `${even(this.viewport.width * top)}:${even(this.viewport.height * top)}`
    const base = `fps=${FPS},scale=${canvas}:flags=lanczos${camera},scale=${size.width}:${size.height}:flags=lanczos`
    // Captions: each card a looped still input, faded in and out on its own clock, in a band or over the bottom.
    const cues = this.captions
      .filter(caption => caption.file)
      .map(caption => ({
        start: warp(caption.start),
        end: Math.min(caption.end === undefined ? end : warp(caption.end), end),
        title: caption.title,
        detail: caption.detail,
        file: caption.file!,
      }))
    const band =
      cues.length && this.captionPlace === 'band'
        ? even(bandHeight(this.viewport.height) * scale)
        : 0
    const overlay = captionFilter({
      source: '[base]',
      size,
      cues,
      firstInput: 1,
      band,
      bg: CAPTION_THEMES[this.captionTheme].bg,
      end,
      fps: FPS,
    })
    const chains = [`[0:v]${base}[base]`, ...overlay.chains]
    const inputs = overlay.inputs
    const noteCues = this.notes.map(note => ({
      start: warp(note.start),
      end: Math.min(note.end === undefined ? end : warp(note.end), end),
      title: note.title,
    }))
    const spoken = [...cues, ...noteCues].sort((a, b) => a.start - b.start)
    for (const warning of captionWarnings(spoken)) console.warn(`  ${warning}`)
    const filterFile = join(this.frameDir, 'filter.txt')
    writeFileSync(filterFile, chains.join(';\n'))
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-reinit_filter',
        '0',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        list,
        ...inputs,
        installedFilterFileOption(),
        filterFile,
        '-map',
        '[v]',
        '-c:v',
        'libx264',
        '-preset',
        options.preset ?? 'slow',
        '-crf',
        String(options.crf ?? 18),
        '-tune',
        'animation',
        '-movflags',
        '+faststart',
        // The concat list repeats the last frame; ffmpeg 9 holds that repeat for its full duration too.
        '-t',
        end.toFixed(3),
        outFile,
      ],
      { stdio: 'inherit' }
    )
    writeSrt(outFile, spoken)
    const cover = outFile.replace(/\.mp4$/, '.jpg')
    if ((options.cover ?? true) && spoken.length)
      // The cover shows the last card too, so take it from the video.
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-loglevel',
          'error',
          '-sseof',
          '-0.1',
          '-i',
          outFile,
          '-frames:v',
          '1',
          '-q:v',
          '2',
          cover,
        ],
        {
          stdio: 'inherit',
        }
      )
    else if (options.cover ?? true) copyFileSync(frames[frames.length - 1].file, cover)
    return end
  }
}
