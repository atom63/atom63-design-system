import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { FramedBlock, FramedBlockHeader, MdxFramePanel } from '../../foundations/frame/framed-block'

export type LayerStackItem = {
  constraint?: ReactNode
  description?: ReactNode
  label: ReactNode
  metaphor?: ReactNode
  title: ReactNode
}

export type LayerStackLabels = {
  metaphor: ReactNode
  description: ReactNode
  constraint: ReactNode
}

const defaultLayerStackLabels: LayerStackLabels = {
  metaphor: 'Metaphor',
  description: 'System role',
  constraint: 'AI constraint',
}

export type LayerStackProps = {
  className?: string
  description?: ReactNode
  labels?: Partial<LayerStackLabels>
  layers: LayerStackItem[]
  title?: ReactNode
}

export function LayerStack({ className, description, labels, layers, title }: LayerStackProps) {
  const resolvedLabels = { ...defaultLayerStackLabels, ...labels }
  /*
   * Rows answer the block's own width, not the viewport's: in a reading column
   * beside a sidebar the block can be ~400px wide on a 768px screen.
   */
  return (
    <FramedBlock
      className={clsx('mdx-layer-stack @container', className)}
      data-slot="mdx-layer-stack"
    >
      <FramedBlockHeader
        description={description}
        descriptionClassName="mdx-layer-stack-description text-pretty"
        title={title}
        titleClassName="mdx-layer-stack-title text-wrap"
      />
      {layers.map((layer, index) => (
        <MdxFramePanel
          className="mdx-layer-row grid min-w-0 grid-cols-1 @xl:grid-cols-[10rem_1fr]"
          key={index}
        >
          <div className="mdx-layer-head flex min-w-0 items-start">
            <span className="mdx-layer-badge flex shrink-0 items-center justify-center tabular-nums">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="mdx-layer-label uppercase">{layer.label}</p>
              <h3 className="mdx-layer-row-title text-wrap">{layer.title}</h3>
            </div>
          </div>
          <div className="mdx-layer-facets grid min-w-0 grid-cols-1 @md:grid-cols-3">
            {layer.metaphor ? (
              <div className="min-w-0">
                <p className="mdx-layer-term">{resolvedLabels.metaphor}</p>
                <div className="mdx-layer-def text-pretty">{layer.metaphor}</div>
              </div>
            ) : null}
            {layer.description ? (
              <div className="min-w-0">
                <p className="mdx-layer-term">{resolvedLabels.description}</p>
                <div className="mdx-layer-def text-pretty">{layer.description}</div>
              </div>
            ) : null}
            {layer.constraint ? (
              <div className="min-w-0">
                <p className="mdx-layer-term">{resolvedLabels.constraint}</p>
                <div className="mdx-layer-def text-pretty">{layer.constraint}</div>
              </div>
            ) : null}
          </div>
        </MdxFramePanel>
      ))}
    </FramedBlock>
  )
}
