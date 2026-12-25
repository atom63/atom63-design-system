import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardLabel,
  CardMedia,
  CardTags,
  CardTitle,
} from '@atom63/ui-react'

function Peaks() {
  return (
    <svg
      aria-hidden
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 360 200"
    >
      <rect className="fill-category-indigo-subtle" height="200" width="360" />
      <circle className="fill-category-amber" cx="262" cy="62" r="24" />
      <g className="fill-category-indigo">
        <path d="M0 126 70 70l40 30 82-76 62 70 34-22 72 58v94H0z" opacity="0.25" />
        <path d="M0 160 84 98l52 40 58-34 74 48 92-40v88H0z" opacity="0.45" />
        <path d="M0 188c70-34 122-34 190-14s118 8 170-16v42H0z" opacity="0.8" />
      </g>
    </svg>
  )
}

export default function CardDemo() {
  return (
    <Card className="w-full max-w-xs">
      <CardMedia aspectRatio="16/9">
        <Peaks />
      </CardMedia>
      <CardContent>
        <CardTitle>Three days in the Dolomites</CardTitle>
        <CardDescription>
          Hut to hut from Ortisei, with a short climb each morning and dinner at every stop.
        </CardDescription>
        <CardTags>
          <Badge size="sm" variant="secondary">
            Hiking
          </Badge>
          <Badge size="sm" variant="secondary">
            June to September
          </Badge>
        </CardTags>
      </CardContent>
      <CardFooter>
        <CardLabel>From €420</CardLabel>
        <CardAction>
          <Button size="sm">See dates</Button>
        </CardAction>
      </CardFooter>
    </Card>
  )
}
