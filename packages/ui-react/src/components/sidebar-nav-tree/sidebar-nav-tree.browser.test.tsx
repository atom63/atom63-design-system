// How a nav row's icon and label sit, measured in Chromium: jsdom does not apply the stylesheet.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'

import { SidebarProvider } from '../sidebar'
import { SidebarNavCollapsibleItem, SidebarNavGroup, SidebarNavLinkItem } from './sidebar-nav-tree'

it('spaces the icon and label of a section without a page like those of a link', () => {
  const { getByRole } = render(
    <SidebarProvider>
      <SidebarNavGroup label="Guide">
        <SidebarNavLinkItem>
          <a href="#install">Installation</a>
        </SidebarNavLinkItem>
        <SidebarNavCollapsibleItem label="Components" onOpenChange={() => {}} open={false}>
          {null}
        </SidebarNavCollapsibleItem>
      </SidebarNavGroup>
    </SidebarProvider>
  )
  const gap = (element: HTMLElement) => getComputedStyle(element).columnGap
  const link = gap(getByRole('link', { name: 'Installation' }))
  expect(Number.parseFloat(link)).toBeGreaterThan(2)
  expect(gap(getByRole('button', { name: 'Components' }))).toBe(link)
})
