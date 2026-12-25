import {
  Badge,
  Button,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Item,
  ItemContent,
  ItemGroup,
  ItemMeta,
  ItemTitle,
  LayeredScene,
  LayeredSceneContent,
  LayeredSceneForeground,
  LayeredScenePlate,
  LayeredSceneStage,
} from '@atom63/ui-react'

const picture = (shapes: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1280" preserveAspectRatio="xMidYMid slice">${shapes}</svg>`
  )}`

// The nearest ridge, in the plate and again as the cut-out in front of the window.
const RIDGE =
  '<path fill="#33506a" d="M0 1172q150-54 330-26t330 8 330-30 290 26v130H0z"/><path fill="#223a50" d="M0 1226q240-44 520-10t760-22v86H0z"/>'

const VALLEY = picture(`
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#c4dcf2"/><stop offset=".6" stop-color="#fbe9d2"/></linearGradient>
  <path fill="url(#sky)" d="M0 0h1280v1280H0z"/>
  <path fill="#c3cbdd" d="M0 800 190 640l120 90 200-190 170 170 140-90 210 180 250-210v690H0z"/>
  <path fill="#93a7c1" d="M0 950 240 800l200 110 260-150 230 130 350-170v560H0z"/>
  <path fill="#5f7f9c" d="M0 1080q200-90 420-50t440-20 420-50v320H0z"/>
  ${RIDGE}`)

// The plate and the cut-out keep the same edge in frame, so the ridge lines up.
const BOTTOM = { x: 0.5, y: 1 }

const HUTS = [
  { free: '4 beds', name: 'Skala hut' },
  { free: '2 beds', name: 'Fannaråk cabin' },
  { free: '11 beds', name: 'Gjende lodge' },
]

export default function LayeredSceneDemo() {
  return (
    <LayeredScene className="w-full max-w-2xl rounded-2xl">
      <LayeredScenePlate
        alt=""
        className="min-h-0"
        focus={BOTTOM}
        priority
        src={VALLEY}
        veil="strong"
      />
      <LayeredSceneContent className="pt-10">
        <Badge variant="secondary">Open until 12 October</Badge>
        <h3 className="m-0 text-4xl font-semibold text-balance">A bed above the clouds</h3>
        <p className="m-0 max-w-sm text-pretty">
          Every mountain hut in Norway, with the beds that are free tonight.
        </p>
        <Button>Find a hut</Button>
      </LayeredSceneContent>
      <LayeredSceneStage>
        <Frame>
          <FrameHeader>
            <FrameTitle>Tonight in Jotunheimen</FrameTitle>
            <FrameDescription>17 beds in 3 huts</FrameDescription>
          </FrameHeader>
          <FramePanel className="p-item pb-10">
            <ItemGroup>
              {HUTS.map(({ free, name }) => (
                <Item key={name} size="xs">
                  <ItemContent>
                    <ItemTitle>{name}</ItemTitle>
                  </ItemContent>
                  <ItemMeta>{free}</ItemMeta>
                </Item>
              ))}
            </ItemGroup>
          </FramePanel>
        </Frame>
      </LayeredSceneStage>
      <LayeredSceneForeground focus={BOTTOM} priority showOnPhone src={picture(RIDGE)} />
    </LayeredScene>
  )
}
