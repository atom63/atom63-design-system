'use client'

import type * as React from 'react'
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
  RADIUS_OPTIONS,
  SURFACE_OPTIONS,
  THEME_OPTIONS,
  TYPE_SCALE_OPTIONS,
} from '../core/options'
import { isAutoPrimary } from '../core/auto-primary'
import { RangeTokenControl } from '../controls/range-token-control'
import { SegmentedTokenControl } from '../controls/segmented-token-control'
import { SwatchTokenControl } from '../controls/swatch-token-control'
import type { BrandId, PersonalizationController, SurfaceId, ThemeId } from '../core/types'
import { VisualChoiceControl } from '../controls/visual-choice-control'
import { cn } from '../../lib/cn'

const SQUARE_THEMES: readonly ThemeId[] = ['retro', 'terminal']

export type AppearanceSectionId =
  | 'mode'
  | 'theme'
  | 'brand'
  | 'surface'
  | 'surfaceTint'
  | 'typeScale'
  | 'radius'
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
  'font',
]

const brandSwatch = (id: BrandId): string =>
  id === 'auto'
    ? 'linear-gradient(135deg, var(--color-b1-500), var(--color-b4-500), var(--color-b2-500))'
    : `var(--color-${id}-500)`

const surfaceSwatch = (id: SurfaceId): string => `var(--color-${id}-light-11)`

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
  const has = (id: AppearanceSectionId) => sections.includes(id)
  // The tint mixes the brand into the surface, so it sits under the surface swatches.
  const surfaceTint = (
    <RangeTokenControl
      label="Surface tint"
      onChange={controller.setSurfaceTint}
      value={state.surfaceTint}
    />
  )
  /* Retro and Terminal draw every corner square whatever the Radius axis says, so the
     Radius cards show None and stay off under them; the saved choice returns with any
     other theme. */
  const squareTheme = SQUARE_THEMES.includes(state.theme)
    ? THEME_OPTIONS.find(o => o.id === state.theme)?.name
    : undefined
  return (
    <div className={cn('min-w-0', className)} data-slot="appearance-panel">
      <div className="grid min-w-0 grid-cols-1 gap-4">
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
        {has('theme') && (
          <AppearanceSection title="Theme">
            <VisualChoiceControl
              columns={4}
              label="Theme"
              onChange={controller.setTheme}
              options={THEME_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <ThemePreview theme={o.id} />,
              }))}
              value={state.theme}
            />
          </AppearanceSection>
        )}
        {has('brand') && (
          <AppearanceSection
            title="Primary"
            value={brandOptions.find(o => o.id === state.brand)?.name}
          >
            <SwatchTokenControl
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
              options={SURFACE_OPTIONS}
              swatch={surfaceSwatch}
              value={state.surface}
            />
            {has('surfaceTint') && surfaceTint}
          </AppearanceSection>
        )}
        {has('surfaceTint') && !has('surface') && surfaceTint}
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
          <AppearanceSection
            title="Radius"
            value={
              squareTheme
                ? `Square in ${squareTheme}`
                : RADIUS_OPTIONS.find(o => o.id === state.radius)?.name
            }
          >
            <VisualChoiceControl
              columns={4}
              disabled={squareTheme !== undefined}
              hideLabels
              label="Radius"
              onChange={controller.setRadius}
              options={RADIUS_OPTIONS.map(o => ({
                id: o.id,
                name: o.name,
                renderVisual: () => <RadiusPreview radius={o.id} />,
              }))}
              value={squareTheme ? 'none' : state.radius}
            />
          </AppearanceSection>
        )}
        {has('font') && (
          <AppearanceSection title="Font">
            <VisualChoiceControl
              columns={4}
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
        {has('os') && (
          <AppearanceSection title="System">
            <SegmentedTokenControl
              label="System"
              onChange={controller.setOs}
              options={OS_OPTIONS}
              value={state.os}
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
