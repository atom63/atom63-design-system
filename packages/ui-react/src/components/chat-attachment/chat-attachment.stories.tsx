import { ChatAttachment, ChatAttachments, ChatMessage } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatAttachment',
  component: ChatAttachment,
  args: { filename: 'q3-report.pdf', mediaType: 'application/pdf' },
} satisfies Meta<typeof ChatAttachment>

export default meta
type Story = StoryObj<typeof meta>

/* A small gradient image as a data URL, so the story needs no network. */
const image =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#8fb3ff"/><stop offset="1" stop-color="#f5a6c8"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/><circle cx="28" cy="13" r="5" fill="#fff8"/></svg>'
  )

export const Playground: Story = {
  render: args => (
    <ChatAttachments>
      <ChatAttachment {...args} />
    </ChatAttachments>
  ),
}

const files = (removable: boolean) => {
  const remove = removable ? () => {} : undefined
  return (
    <ChatAttachments>
      <ChatAttachment
        filename="moodboard.png"
        mediaType="image/png"
        onRemove={remove}
        url={image}
      />
      <ChatAttachment filename="q3-report.pdf" mediaType="application/pdf" onRemove={remove} />
      <ChatAttachment filename="transactions-october.csv" mediaType="text/csv" onRemove={remove} />
      <ChatAttachment
        busy
        filename="walkthrough.mov"
        mediaType="video/quicktime"
        onRemove={remove}
      />
    </ChatAttachments>
  )
}

/* In a composer: every chip can be removed, one is still uploading. */
export const InComposer: Story = {
  decorators: [Story => <div style={{ maxWidth: 520 }}>{Story()}</div>],
  render: () => files(true),
}

/* Sent with a message: above the user's bubble, on its side, with no remove buttons. */
export const InMessage: Story = {
  decorators: [Story => <div style={{ maxWidth: 520 }}>{Story()}</div>],
  render: () => (
    <ChatMessage
      attachments={
        <ChatAttachments>
          <ChatAttachment filename="moodboard.png" mediaType="image/png" url={image} />
          <ChatAttachment filename="q3-report.pdf" mediaType="application/pdf" />
        </ChatAttachments>
      }
      from="user"
    >
      Does the deck match the moodboard?
    </ChatMessage>
  ),
}

/* A long name is cut to one line; the whole name is in its tooltip. */
export const LongName: Story = {
  render: () => (
    <div style={{ maxWidth: 240 }}>
      <ChatAttachments>
        <ChatAttachment
          filename="a-very-long-file-name-for-the-quarterly-planning-review-final-v7.pdf"
          mediaType="application/pdf"
          onRemove={() => {}}
        />
      </ChatAttachments>
    </div>
  ),
}

export const Themes: Story = {
  render: () => <ThemeMatrix>{files(true)}</ThemeMatrix>,
}
