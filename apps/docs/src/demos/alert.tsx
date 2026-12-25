import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Button,
} from '@atom63/ui-react'
import { CircleAlert } from 'lucide-react'

export default function AlertDemo() {
  return (
    <Alert className="w-full max-w-lg" variant="error">
      <AlertIcon>
        <CircleAlert aria-hidden />
      </AlertIcon>
      <AlertTitle>Your payment failed</AlertTitle>
      <AlertDescription>
        The card ending in 4242 has expired. Add a new one by 14 March.
      </AlertDescription>
      <AlertAction>
        <Button size="sm" variant="outline">
          Update card
        </Button>
      </AlertAction>
    </Alert>
  )
}
