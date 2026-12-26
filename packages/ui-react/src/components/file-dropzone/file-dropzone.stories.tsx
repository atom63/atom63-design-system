import { fileDropzoneContract, themes } from '@atom63/ui-foundation'
import { FileDropzone, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileText } from 'lucide-react'
import { useState } from 'react'

const meta = {
  title: 'UI React/FileDropzone',
  component: FileDropzone,
  argTypes: {
    orientation: { control: 'inline-radio', options: fileDropzoneContract.orientations },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
    busy: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  args: {
    accept: 'image/jpeg,image/png,image/webp',
    busy: false,
    description: 'JPEG, PNG or WebP, up to 20 MB',
    disabled: false,
    draggingLabel: 'Release to add the photo',
    invalid: false,
    label: 'Drop a photo or choose one',
    multiple: false,
    orientation: 'vertical',
  },
  decorators: [
    Story => (
      <div style={{ maxWidth: '100%', width: '28rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileDropzone>

export default meta
type Story = StoryObj<typeof meta>

/** Choose or drop files: the list below shows what the zone reported. */
export const Playground: Story = {
  render: function Render(args) {
    const [taken, setTaken] = useState<string[]>([])
    const [rejected, setRejected] = useState<string[]>([])
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <FileDropzone
          {...args}
          onFilesChange={files => setTaken(files.map(file => file.name))}
          onFilesRejected={files => setRejected(files.map(file => file.name))}
        />
        <p style={{ color: 'var(--a63-text-secondary)', fontSize: 13, margin: 0 }}>
          Taken: {taken.join(', ') || 'none'} · Left out: {rejected.join(', ') || 'none'}
        </p>
      </div>
    )
  },
}

/** Vertical for a page or dialog; horizontal for a compact row in a form or side panel. */
export const Orientations: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 16 }}>
      {fileDropzoneContract.orientations.map(orientation => (
        <FileDropzone key={orientation} {...args} orientation={orientation} />
      ))}
    </div>
  ),
}

export const States: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 12 }}>
      <FileDropzone {...args} orientation="horizontal" />
      <FileDropzone {...args} busy label="Reading photo…" orientation="horizontal" />
      <FileDropzone
        {...args}
        description="That file is not a photo. Choose a JPEG, PNG or WebP."
        invalid
        orientation="horizontal"
      />
      <FileDropzone {...args} disabled orientation="horizontal" />
    </div>
  ),
}

/** `icon` replaces the upload icon; `null` hides it. */
export const CustomIcon: Story = {
  args: {
    accept: '.pdf,.md,text/plain',
    description: 'PDF, Markdown or plain text',
    draggingLabel: 'Release to attach',
    icon: <FileText />,
    label: 'Attach documents',
    multiple: true,
  },
}

export const RightToLeft: Story = {
  render: args => (
    <div dir="rtl" lang="ar" style={{ display: 'grid', gap: 12 }}>
      <FileDropzone
        {...args}
        description="JPEG أو PNG"
        label="أفلت صورة أو اخترها"
        orientation="horizontal"
      />
    </div>
  ),
}

export const Themes: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <FileDropzone {...args} description={`${theme} / ${mode}`} orientation="horizontal" />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
