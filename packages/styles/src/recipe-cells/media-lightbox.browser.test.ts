// MediaLightbox's golden cells (packages/design/generated/media-lightbox.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/media/media-lightbox/media-lightbox.css'
import table from '../../../design/generated/media-lightbox.cells.json'
import binding from '../../../ui-react/src/media/media-lightbox/media-lightbox.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * The viewer as the web binding draws a cell: a built-in control, a caller's icon, glass and
 * plain Buttons in the toolbar and the zoom cursor; the headless backdrop and the preset's, the
 * track strip and thumbnail strip; and the preset's chrome: the control cluster with a
 * floating button, the zoom capsule and its divider, both chevron anchors, the dock with its
 * caption, counter, actions and a thumbnail, the photo's frame, and a failed photo's notice as a
 * bar and as a panel with retry. Hover is forced on the control, a capsule button and the
 * thumbnail; focus on the floating button, the capsule button, the thumbnail and retry; disabled
 * is the buttons' disabled attribute; selected the thumbnail's data-active; paging the root's
 * data-paging. The viewport steps come from the cell id (`state@sm`).
 */
async function draw(id: string): Promise<Drawn> {
  const state = id.split('@')[0]
  const element = (tag: string, className: string, data: Record<string, string> = {}) => {
    const node = document.createElement(tag)
    node.className = className
    Object.assign(node.dataset, data)
    return node
  }
  const root = element('div', '', { slot: 'media-lightbox' })
  if (state === 'paging') root.dataset.paging = ''
  const control = element('button', 'a63-media-lightbox-on-media')
  const toolbar = element('div', 'a63-MediaLightbox-toolbar', { slot: 'media-lightbox-toolbar' })
  const iconButton = element('button', 'a63-Button', { size: 'icon-sm', variant: 'ghost' })
  const glassButton = element('button', 'a63-Button', { size: 'sm', variant: 'glass' })
  const iconProbe = document.createElement('i')
  const glassProbe = document.createElement('i')
  iconButton.append(iconProbe)
  glassButton.append(glassProbe)
  const chromeButton = element('button', 'a63-Button', { size: 'sm', variant: 'outline' })
  toolbar.append(iconButton, glassButton, chromeButton)
  const cursor = element('div', 'a63-media-lightbox-zoom-cursor')
  const probe = document.createElement('i')

  const backdrop = element('div', '', { slot: 'media-lightbox-backdrop' })
  const presetBackdrop = element('div', 'a63-MediaLightbox-backdrop', {
    slot: 'media-lightbox-backdrop',
  })
  const strip = element('div', '', { slot: 'media-lightbox-strip' })
  const frame = element('div', 'a63-MediaLightbox-frame', { slot: 'media-lightbox-frame' })
  strip.append(frame)

  const controls = element('div', 'a63-MediaLightbox-controls')
  const button = element('button', 'a63-media-lightbox-on-media a63-MediaLightbox-button')
  const icon = element('span', 'a63-MediaLightbox-icon')
  button.append(icon)
  const capsule = element('div', 'a63-media-lightbox-on-media a63-MediaLightbox-capsule')
  const capsuleButton = element('button', 'a63-MediaLightbox-capsule-button')
  const divider = element('span', 'a63-MediaLightbox-divider')
  capsule.append(capsuleButton, divider)
  controls.append(toolbar, button, capsule)
  const chevronStart = element('div', 'a63-MediaLightbox-chevron-anchor', { side: 'start' })
  const chevronEnd = element('div', 'a63-MediaLightbox-chevron-anchor', { side: 'end' })

  const dock = element('div', 'a63-MediaLightbox-dock')
  const dockInner = element('div', 'a63-MediaLightbox-dock-inner')
  const captionRow = element('div', 'a63-MediaLightbox-caption-row')
  const caption = element('p', 'a63-MediaLightbox-caption')
  const counter = element('span', 'a63-media-lightbox-on-media a63-MediaLightbox-counter')
  captionRow.append(caption, counter)
  const actions = element('div', 'a63-MediaLightbox-actions')
  const thumbnails = element('div', 'a63-MediaLightbox-strip', {
    slot: 'media-lightbox-thumbnails',
  })
  const thumb = element('button', 'a63-MediaLightbox-thumb')
  if (state === 'selected') thumb.dataset.active = ''
  thumbnails.append(thumb)
  dockInner.append(captionRow, actions, thumbnails)
  dock.append(dockInner)

  const errorCompact = element('div', 'a63-media-lightbox-on-media a63-MediaLightbox-error', {
    compact: '',
  })
  const errorCompactIcon = element('span', 'a63-MediaLightbox-error-icon')
  errorCompact.append(errorCompactIcon)
  const errorPanel = element('div', 'a63-media-lightbox-on-media a63-MediaLightbox-error')
  const errorPanelIcon = element('span', 'a63-MediaLightbox-error-icon')
  const retry = element('button', 'a63-MediaLightbox-retry')
  const retryIcon = element('span', 'a63-MediaLightbox-retry-icon')
  retry.append(retryIcon)
  errorPanel.append(errorPanelIcon, retry)

  for (const made of [button, capsuleButton]) {
    if (state === 'disabled') (made as HTMLButtonElement).disabled = true
  }
  const clearSlide = element('div', 'a63-MediaLightbox-clear-slide')
  const slideProbe = document.createElement('span')
  clearSlide.append(slideProbe)
  root.append(
    control,
    clearSlide,
    controls,
    chevronStart,
    chevronEnd,
    dock,
    strip,
    errorCompact,
    errorPanel
  )
  root.append(cursor, probe)
  host.replaceChildren(backdrop, presetBackdrop, root)
  if (state === 'hover') await force([control, capsuleButton, thumb], ['hover'])
  if (state === 'focus-visible')
    await force([button, capsuleButton, thumb, retry], ['focus', 'focus-visible'])
  return {
    elements: {
      root,
      control,
      'toolbar-icon-button': iconButton,
      'glass-button': glassButton,
      'chrome-button': chromeButton,
      'zoom-cursor': cursor,
      backdrop,
      'preset-backdrop': presetBackdrop,
      strip,
      thumbnails,
      icon,
      button,
      capsule,
      'capsule-button': capsuleButton,
      divider,
      controls,
      toolbar,
      'clear-slide': clearSlide,
      'chevron-start': chevronStart,
      'chevron-end': chevronEnd,
      dock,
      'dock-inner': dockInner,
      'caption-row': captionRow,
      actions,
      caption,
      counter,
      thumb,
      frame,
      error: errorPanel,
      'error-compact': errorCompact,
      'error-panel': errorPanel,
      'error-compact-icon': errorCompactIcon,
      'error-panel-icon': errorPanelIcon,
      retry,
      'retry-icon': retryIcon,
    },
    probes: {
      root: probe,
      'clear-slide': slideProbe,
      'toolbar-icon-button': iconProbe,
      'glass-button': glassProbe,
    },
  }
}

describe('MediaLightbox golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 3 })
})
