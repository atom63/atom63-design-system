import { Rating } from '@atom63/ui-react'
import { useState } from 'react'

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Wonderful']

export default function RatingDemo() {
  const [score, setScore] = useState(4)
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-section">
      <div className="grid grid-cols-1 gap-tight">
        <p className="font-medium">Casa do Mar, Lisbon</p>
        <div className="flex items-center gap-item text-sm text-muted-foreground tabular-nums">
          <Rating size="sm" value={4.5} />
          4.5 from 212 stays
        </div>
      </div>
      <div className="grid grid-cols-1 gap-item">
        <p className="text-sm">How was yours?</p>
        <div className="flex items-center gap-item">
          <Rating label="Your rating" onValueChange={setScore} value={score} />
          <span className="text-sm text-muted-foreground">{WORDS[score]}</span>
        </div>
      </div>
    </div>
  )
}
