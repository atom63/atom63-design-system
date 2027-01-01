'use client'

import * as React from 'react'
import {
  FontPreview,
  ModePreview,
  RadiusPreview,
  ThemePreview,
  TypeScalePreview,
} from './appearance-previews'
import { AppearanceSection } from './appearance-section'
import {
  BRAND_OPTIONS,
  FONT_OPTIONS,
  ICON_THEME_OPTIONS,
  MODE_OPTIONS,
  OS_OPTIONS,
  PANEL_OPTIONS,
  RADIUS_OPTIONS,
  SURFACE_OPTIONS,
  THEME_CHOICES,
  THEME_OPTIONS,
  TYPE_SCALE_OPTIONS,
} from '../core/options'
import { isSystemLook, resolveOs, resolveTheme, themeChoice } from '../core/resolve-system'
import { isAutoPrimary } from '../core/auto-primary'
import { ColorSliderControl, ColorRangeControl } from '../controls/color-slider-control'
import { SegmentedTokenControl } from '../controls/segmented-token-control'
import { SwatchTokenControl } from '../controls/swatch-token-control'
import type { BrandId, PersonalizationController, SurfaceId } from '../core/types'
import { VisualChoiceControl } from '../controls/visual-choice-control'
import { cn } from '../../lib/cn'

export type AppearanceSectionId =
  | 'mode'
  | 'theme'
  | 'brand'
  | 'surface'
  | 'surfaceTint'
  | 'typeScale'
  | 'radius'
  | 'panel'
  | 'font'
  | 'os'
  | 'iconTheme'

const DEFAULT_SECTIONS: readonly AppearanceSectionId[] = [
  'mode',
  'theme',
  'brand',
  'surface',
  'surfaceTint',
  'typeScale',
  'radius',
  'panel',
  'font',
]

const subscribeToNothing = (): (() => void) => () => {}

const brandSwatch = (id: BrandId): string =>
  id === 'auto'
    ? 'linear-gradient(135deg, var(--color-brand-blue-500), var(--color-brand-pink-500), var(--color-brand-orange-500))'
    : `var(--color-brand-${id}-500)`

const surfaceSwatch = (id: SurfaceId): string => `var(--color-surface-${id}-light-11)`

/*
 * A surface dot is split in two: the page as that neutral would tint it (some of its solid
 * step in the current page surface, so it follows the mode) and the solid step itself, where
 * the neutrals carry the most of their hue.
 */
const surfaceDot = (id: SurfaceId): string =>
  `linear-gradient(135deg, color-mix(in oklab, var(--color-surface-${id}-light-9) 28%, var(--a63-surface-page)) 50%, var(--color-surface-${id}-light-9) 50%)`

/* The surface dots run cool to warm: Mauve and Slate, then Gray, then Sage, Olive and Sand. */
const COOL_TO_WARM: readonly SurfaceId[] = ['mauve', 'slate', 'gray', 'sage', 'olive', 'sand']
const SURFACE_COOL_TO_WARM = [...SURFACE_OPTIONS].sort(
  (a, b) => COOL_TO_WARM.indexOf(a.id) - COOL_TO_WARM.indexOf(b.id)
)

export interface AppearancePanelProps {
  controller: PersonalizationController
  sections?: readonly AppearanceSectionId[]
  /**
   * Offer the `Auto` primary, which takes its color from the host's wallpaper.
   * Turn it off where the host has no wallpaper (an ordinary web page): there
   * Auto can only fall back to the default blue, a second copy of the first brand.
   */
  autoBrand?: boolean
  className?: string
}

/*
 * AppearancePanel — the personalization surface: one section per axis, each a DS
 * token control wired to the PersonalizationController. `sections` allow-lists
 * which axes show (a consumer mounts a subset). Reads the Phase-2 option catalogs.
 *
 * This is the BARE body only — it renders inline in normal document flow and owns
 * no container, positioning, or chrome. Mount it directly ONLY when the host
 * supplies its own surface (e.g. os63 embeds it in a Settings pane). For a
 * standalone web app, use `AppearanceMenu` instead — the floating flyout wrapper
 * (portal + fixed positioning + Frame + Cmd+, shortcut) that renders this panel as
 * its body. Reaching for AppearancePanel + `showTrigger={false}` is the trap that
 * regressed design-system/learn into a full-width, clipped inline panel.
 */
export function AppearancePanel({
  controller,
  sections = DEFAULT_SECTIONS,
  autoBrand = true,
  className,
}: AppearancePanelProps): React.ReactElement {
  const { state } = controller
  const brandOptions = autoBrand
    ? BRAND_OPTIONS
    : BRAND_OPTIONS.filter(option => !isAutoPrimary(option.id))
  // The server cannot see the visitor's computer, so hydration reads the system it drew.
  const os = React.useSyncExternalStore(
    subscribeToNothing,
    () => resolveOs(state.os),
    () => (state.os === 'auto' ? 'macos' : state.os)
  )
  const theme = themeChoice({ os, theme: state.theme })
  // The other system's look is not on offer, but a person who saved it still sees what they have.
  const themes = isSystemLook(theme)
    ? [...THEME_CHOICES, ...THEME_OPTIONS.filter(option => option.id === theme)]
    : THEME_CHOICES
  const has = (id: AppearanceSectionId) => sections.includes(id)
  // The tint mixes the brand into the surface: its channel runs from the surface to the primary.
  const surfaceTint = (
    <AppearanceSection
      title="Surface tint"
      value={state.surfaceTint <= 0 ? 'Off' : `${Math.round(state.surfaceTint)}%`}
    >
      <ColorRangeControl
        from={surfaceSwatch(state.surface)}
        label="Surface tint"
        onChange={controller.setSurfaceTint}
        to="var(--a63-action-primary)"
        value={state.surfaceTint}
        valueText={state.surfaceTint <= 0 ? 'Off' : `${Math.round(state.surfaceTint)}%`}
      />
    </AppearanceSection>
  )
  return (
    <div className={cn('a63-AppearancePanel min-w-0', className)} data-slot="appearance-panel">
      <div className="a63-AppearancePanel-sections grid min-w-0 grid-cols-1">
        {has('mode') && (
          <AppearanceSection title="Mode">
            <VisualChoiceControl
              columns={3}
              label="Mode"
              onChange={controller.setMode}
              options={MODE_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <ModePreview mode={o.id} />,
              }))}
              value={state.mode}
            />
          </AppearanceSection>
        )}
        {has('os') && (
          <AppearanceSection title="System">
            <SegmentedTokenControl
              label="System"
              onChange={controller.setOs}
              options={OS_OPTIONS}
              value={os}
            />
          </AppearanceSection>
        )}
        {has('theme') && (
          <AppearanceSection title="Theme">
            <VisualChoiceControl
              columns={3}
              label="Theme"
              onChange={controller.setTheme}
              options={themes.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <ThemePreview theme={resolveTheme({ os, theme: o.id })} />,
              }))}
              value={theme}
            />
          </AppearanceSection>
        )}
        {has('brand') && (
          <AppearanceSection
            title="Primary"
            value={brandOptions.find(o => o.id === state.brand)?.name}
          >
            <ColorSliderControl
              label="Primary"
              onChange={controller.setBrand}
              options={brandOptions}
              swatch={brandSwatch}
              value={state.brand}
            />
          </AppearanceSection>
        )}
        {has('surface') && (
          <AppearanceSection
            title="Surface"
            value={SURFACE_OPTIONS.find(o => o.id === state.surface)?.name}
          >
            <SwatchTokenControl
              label="Surface"
              onChange={controller.setSurface}
              options={SURFACE_COOL_TO_WARM}
              swatch={surfaceDot}
              value={state.surface}
            />
          </AppearanceSection>
        )}
        {has('surfaceTint') && surfaceTint}
        {has('typeScale') && (
          <AppearanceSection
            title="Type scale"
            value={TYPE_SCALE_OPTIONS.find(o => o.id === state.typeScale)?.name}
          >
            <VisualChoiceControl
              columns={4}
              hideLabels
              label="Type scale"
              onChange={controller.setTypeScale}
              options={TYPE_SCALE_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <TypeScalePreview scale={o.id} />,
              }))}
              value={state.typeScale}
            />
          </AppearanceSection>
        )}
        {has('radius') && (
          <AppearanceSection title="Radius">
            <VisualChoiceControl
              columns={5}
              label="Radius"
              onChange={controller.setRadius}
              options={RADIUS_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <RadiusPreview radius={o.id} />,
              }))}
              value={state.radius}
            />
          </AppearanceSection>
        )}
        {has('panel') && controller.setPanel && (
          <AppearanceSection title="Panels">
            <SegmentedTokenControl
              label="Panels"
              onChange={controller.setPanel}
              options={PANEL_OPTIONS}
              value={state.panel ?? 'solid'}
            />
          </AppearanceSection>
        )}
        {has('font') && (
          <AppearanceSection title="Font">
            <VisualChoiceControl
              columns={3}
              label="Font"
              onChange={controller.setFont}
              options={FONT_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <FontPreview font={o.id} />,
              }))}
              value={state.font}
            />
          </AppearanceSection>
        )}
        {has('iconTheme') && (
          <AppearanceSection title="Icons">
            <SegmentedTokenControl
              label="Icons"
              onChange={controller.setIconTheme}
              options={ICON_THEME_OPTIONS}
              value={state.iconTheme}
            />
          </AppearanceSection>
        )}
      </div>
    </div>
  )
}
