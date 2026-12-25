import type { ReactNode } from 'react'

/**
 * What a component's figures draw (`src/demos/<name>.figures.tsx`), beside its demo.
 *
 * A state the pointer or the keyboard makes (hover, pressed, focus) is put on `base`. A state the
 * component holds (checked, open, disabled) is a sample here, set through its props. `null` says a
 * still can't show it (an entry that lasts 150 ms), so the page describes it in words only.
 */
export interface ComponentFigures {
  /** Shows as many parts as one instance can; the demo when left out. */
  anatomy?: ReactNode
  /** Draws a small control larger in the anatomy, so its parts can be told apart. */
  anatomyZoom?: 2 | 3
  /** The instance the pointer and keyboard states are put on; `rest` when a state has no sample. */
  base: ReactNode
  /**
   * For an overlay: the props that show the demo open, and the height of the stage that holds it.
   * The demo passes its props to its root, so the preview and the anatomy show the surface and not
   * only the button that opens it, while the code stays what a product would write.
   */
  open?: { height: number; props: Readonly<Record<string, unknown>> }
  /** Where to find a part its binding does not name, or `null` for one that is not on screen. */
  parts?: Readonly<Record<string, string | null>>
  states?: Readonly<Record<string, ReactNode | null>>
  /** How many states stand side by side: three, or two (`pair`) or one (`wide`) for a wide component. */
  stateLayout?: 'grid' | 'pair' | 'wide'
}
