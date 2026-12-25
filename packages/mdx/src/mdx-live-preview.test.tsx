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

  it('hands its compile options to the runtime', async () => {
    const source = '{1 + 1}\n\n| a |\n| - |\n| cell |'
    render(<MdxLivePreview allowCode={false} components={{}} source={source} />)
    expect(await screen.findByRole('cell', undefined, { timeout: 5000 })).toHaveTextContent('cell')
    expect(screen.queryByText('2')).toBeNull()
  })
})
