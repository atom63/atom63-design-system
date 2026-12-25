import { Component, type ReactNode, Suspense } from 'react'

type Props = { children: ReactNode; fallback: ReactNode }

/** Shows the same facts in words while a figure loads, and when one can't be drawn. */
export class FigureBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    const { children, fallback } = this.props
    return this.state.failed ? fallback : <Suspense fallback={fallback}>{children}</Suspense>
  }
}
