import { ArtPlate, Button } from '@atom63/ui-react'

const FJORD = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8fb4d9"/><stop offset=".45" stop-color="#f0cfb8"/><stop offset=".62" stop-color="#fbe6c8"/></linearGradient>
  <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#f3d3b4"/><stop offset="1" stop-color="#5d86a6"/></linearGradient>
  <path fill="url(#sky)" d="M0 0h1280v720H0z"/>
  <circle cx="850" cy="270" r="46" fill="#fff6e0"/>
  <path fill="#b9b9cd" d="M420 440 560 330l90 50 120-120 90 90 70-40 130 130z"/>
  <path fill="#8c9ab8" d="M640 450 800 340l60 50 160-190 110 130 60-40 90 90v70z"/>
  <path fill="url(#sea)" d="M0 446h1280v274H0z"/>
  <path fill="#fff6e0" opacity=".55" d="M760 470h180v5H760zm30 26h120v5H790zm-24 30h170v5H766zm40 34h90v5h-90z"/>
  <path fill="#54708f" d="M880 470q90-90 180-150 70 40 110 10 50-60 110-90v300q-240 0-400-70z"/>
  <path fill="#2f4a63" d="M960 720q60-120 160-150 70-60 160-80v230z"/>
</svg>`)}`

export default function ArtPlateDemo() {
  return (
    <ArtPlate
      alt="Evening light over a fjord"
      className="w-full max-w-2xl"
      focus={{ x: 0.72, y: 0.5 }}
      focusMobile={{ x: 0.45, y: 0.5 }}
      priority
      safeArea="start"
      size="card"
      src={FJORD}
      tone="media"
      veil="strong"
    >
      <div className="grid justify-items-start gap-group">
        <div className="grid max-w-56 gap-item">
          <h3 className="m-0 text-3xl font-semibold text-balance">Six days by ferry</h3>
          <p className="m-0 text-sm text-pretty">
            Bergen to Tromsø in late May, when it never gets dark.
          </p>
        </div>
        <Button>See the route</Button>
      </div>
    </ArtPlate>
  )
}
