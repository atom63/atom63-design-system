export type OpticalRule =
  | 'edge'
  | 'centered'
  | 'crowded'
  | 'row'
  | 'label'
  | 'grid'
  | 'cut'
  | 'corner'
  | 'leading'
  | 'placed'
  | 'window'
  | 'foreign'

export interface OpticalOptions {
  /** A selector for what to measure, such as the window in front. Default: the page. */
  scope?: string
  /** The page margin in px. Default: the edge most lines share. */
  margin?: number
  /** Only these rules. */
  rules?: OpticalRule[]
  /** A selector for parts to leave out. */
  ignore?: string
}

export interface OpticalFinding {
  rule: OpticalRule
  where: string
  detail: string
  box: { x: number; y: number; width: number; height: number }
}

/** The rules, with what each one finds. */
export const opticalRules: Record<OpticalRule, string>

/** Measures the page it runs in: `await page.evaluate(measureOptical, { margin: 16 })`. */
export function measureOptical(options?: OpticalOptions): OpticalFinding[]
