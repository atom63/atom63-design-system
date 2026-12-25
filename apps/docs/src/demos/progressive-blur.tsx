import { ProgressiveBlur } from '@atom63/ui-react'

const MARKET = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800">
  <path fill="#f4c9a0" d="M0 0h640v800H0z"/>
  <circle cx="450" cy="180" r="80" fill="#fff0d2"/>
  <path fill="#d98f6c" d="M0 330h120v-90h90v60h130v-120h110v150h190v470H0z"/>
  <path fill="#8d4a4f" d="M0 450h200v-70h120v100h140v-60h180v380H0z"/>
  <path fill="#ffd98a" d="M40 490h30v44H40zm64 0h30v44h-30zm150-60h28v40h-28zm240 40h30v44h-30zm66 0h30v44h-30zM260 520h28v40h-28zm110 20h30v44h-30z"/>
  <path fill="#40293a" d="M0 640q160-44 320-14t320-20v194H0z"/>
  <path fill="#e8604c" d="M60 590h150l24 50H36z"/><path fill="#f7ead8" d="M96 590h38l-6 50H78zm76 0h38l24 50h-50z"/>
  <path fill="#3f8f8a" d="M380 580h150l24 50H356z"/><path fill="#f7ead8" d="M416 580h38l-6 50h-50zm76 0h38l24 50h-50z"/>
  <path fill="#ffe2a0" d="M70 660h26v26H70zm50 8h26v26h-26zm50-6h26v26h-26zm230-8h26v26h-26zm50 8h26v26h-26zm50-6h26v26h-26z"/>
</svg>`)}`

export default function ProgressiveBlurDemo() {
  return (
    <div className="relative w-full max-w-72 [clip-path:inset(0_round_var(--radius-2xl))]">
      <img alt="Awnings lit up at a night market" className="block w-full" src={MARKET} />
      <ProgressiveBlur height="50%" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-10 h-1/2 bg-linear-to-t from-(--a63-media-scrim) to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 z-10 grid gap-tight p-5 text-(--a63-on-media-foreground)">
        <span className="text-xl font-semibold">Mercado de Santa Clara</span>
        <span className="text-sm text-on-media-muted">Tuesdays and Saturdays, until late</span>
      </div>
    </div>
  )
}
