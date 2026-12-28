// Shared by the visual and craft setups: freeze CSS motion, pin remote images
// to one local placeholder, and wait for fonts and images before a story is
// captured or measured.

/**
 * Freezes CSS motion so each story settles into one stable frame. A capture also hides the caret;
 * the craft checks take no picture and read the caret's colour, so they keep it.
 */
export function freezeMotion({ hideCaret = true } = {}) {
  const freeze = document.createElement('style')
  freeze.textContent = `*, *::before, *::after {
  animation-delay: 0s !important;
  animation-duration: 0s !important;
  animation-iteration-count: 1 !important;
  transition: none !important;
  ${hideCaret ? 'caret-color: transparent !important;' : ''}
  /* Forced colors repaint caret-color in a system colour, so the caret shows there and
     would blink between captures; a manual caret does not blink. */
  caret-animation: manual !important;
}
/* A scroll-driven fade (DialogPanel scrollFade) follows the scroll position, not
   time, so it is already stable; a 0s duration would pin it to its end. */
[data-scroll-fade] {
  animation-duration: auto !important;
}`
  document.head.append(freeze)
}

// Remote images (picsum.photos, pravatar.cc in several stories) load at
// unpredictable times and can fail on CI. Rewrite every remote image URL to
// one fixed placeholder before the request is made, so an <img> rendered by
// React and a `new Image()` preload inside a component (Avatar waits for one
// before swapping out its fallback) both get the same pixels, immediately.
// Layout is still captured; only the pixels inside stay constant.
const PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"><rect width="16" height="9" fill="#8a94a6"/></svg>'
  )

function isRemote(value: unknown) {
  return typeof value === 'string' && /^(https?:)?\/\//.test(value)
}

/** Rewrites remote image URLs to the placeholder from now on. */
export function pinRemoteImages() {
  const srcProperty = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    ...srcProperty,
    set(value: string) {
      srcProperty.set!.call(this, isRemote(value) ? PLACEHOLDER : value)
    },
  })
  const setAttribute = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (name: string, value: string) {
    if (this instanceof HTMLImageElement && name === 'srcset') return
    if (this instanceof HTMLImageElement && name === 'src' && isRemote(value)) value = PLACEHOLDER
    setAttribute.call(this, name, value)
  }
}

async function settleImages() {
  // Some media components paint their image as a CSS background instead.
  for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
    if (/url\(["']?https?:/.test(getComputedStyle(element).backgroundImage)) {
      element.style.setProperty('background-image', `url("${PLACEHOLDER}")`, 'important')
    }
  }
  await Promise.all([...document.images].map(image => image.decode().catch(() => {})))
}

/** Waits for both Geist families and every image on the page. */
export async function settleMedia() {
  // `fonts.ready` only waits for fonts already requested, so load both
  // families explicitly.
  await Promise.all([
    document.fonts.load('400 16px Geist'),
    document.fonts.load('400 16px "Geist Mono"'),
  ])
  await document.fonts.ready
  await settleImages()
}
