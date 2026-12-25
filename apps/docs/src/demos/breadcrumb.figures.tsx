import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@atom63/ui-react'
import { Fragment } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Trail({ levels, page }: { levels: string[]; page: string }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {levels.map(level => (
          <Fragment key={level}>
            <BreadcrumbItem>
              <BreadcrumbLink href={`#${level}`}>{level}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#library">Library</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Kyoto</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  anatomyZoom: 2,
  base: <Trail levels={['Library']} page="Japan" />,
  states: { current: <Trail levels={['Library', 'Japan']} page="Kyoto" /> },
}
