import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MdxSourceEditor } from './mdx-source-editor'

// A bundler that keeps a CommonJS module's exports object as its default hands the package over
// as `{ default: { default: Editor } }`, which React can't render.
vi.mock('react-simple-code-editor', () => ({
  default: {
    default: ({ value }: ComponentProps<'textarea'>) => <textarea readOnly value={value} />,
  },
}))

describe('MdxSourceEditor', () => {
  it('renders when the editor package arrives wrapped in its CommonJS exports', () => {
    render(<MdxSourceEditor onChange={() => {}} value="## Hello" />)

    expect(screen.getByRole('textbox')).toHaveValue('## Hello')
  })
})
