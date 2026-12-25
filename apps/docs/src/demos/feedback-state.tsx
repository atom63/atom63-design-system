import { FeedbackState } from '@atom63/ui-react'

export default function FeedbackStateDemo() {
  return (
    <FeedbackState
      actions={[{ label: 'Clear search', onClick: () => {} }]}
      description="Check the spelling, or search for an ingredient instead."
      state="no-results"
      title="No recipes for “aubergene”"
    />
  )
}
