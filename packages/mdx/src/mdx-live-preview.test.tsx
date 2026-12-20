import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MdxLivePreview } from './mdx-live-preview'

describe('MdxLivePreview', () => {
  it('shows the empty note before there is any source', () => {
    render(<MdxLivePreview components={{}} source="   " />)
    expect(screen.getByText('Start typing MDX…')).toHaveClass('mdx-editor-empty')
  })

  it('shows a runtime error from the page', async () => {
    const Boom = () => {
      throw new Error('boom')
    }
    render(<MdxLivePreview components={{ Boom }} source={'# Title\n\n<Boom />'} />)
    const note = await screen.findByText('Runtime error: boom', undefined, { timeout: 5000 })
    expect(note).toHaveClass('mdx-editor-error')
  })
})
