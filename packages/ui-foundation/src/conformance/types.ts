export type CrossRendererSemanticTone = 'neutral' | 'info' | 'success' | 'warning' | 'error'

export interface CrossRendererMotionContract {
  kind: string
  durationToken: string
  easing: string
  direction: string
  reducedMotion: 'none' | 'static'
}

export interface CrossRendererPlatformAdaptations {
  react: readonly string[]
}

export interface CrossRendererComponentContract {
  id: string
  foundationContract: string
  foundationAxis: 'states' | 'variants'
  reactRenderer: string
  intent: string
  requiredStates: readonly string[]
  stateTones?: Readonly<Record<string, CrossRendererSemanticTone>>
  sharedOutcomes: readonly string[]
  accessibilityOutcomes: readonly string[]
  motion?: CrossRendererMotionContract
  platformAdaptations: CrossRendererPlatformAdaptations
}
