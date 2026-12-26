import { chatApprovalContract } from '@atom63/ui-foundation'
import { ChatApproval, ChatMessage } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Send, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatApproval',
  component: ChatApproval,
  args: { title: 'Delete 3 drafts?', status: 'requested' },
  argTypes: {
    status: { control: 'inline-radio', options: chatApprovalContract.statuses },
  },
} satisfies Meta<typeof ChatApproval>

export default meta
type Story = StoryObj<typeof meta>

const detail = (
  <p>Removes “Q3 plan”, “Launch notes” and “Old pricing” from Drafts. This can’t be undone.</p>
)

export const Playground: Story = {
  render: args => (
    <ChatApproval icon={<Trash2 />} {...args}>
      {detail}
    </ChatApproval>
  ),
}

/* Requested, then the two answers that take the actions' place. */
export const Statuses: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {chatApprovalContract.statuses.map(status => (
        <ChatApproval icon={<Trash2 />} key={status} status={status} title="Delete 3 drafts?">
          {detail}
        </ChatApproval>
      ))}
    </div>
  ),
}

function Interactive() {
  const [status, setStatus] = useState<'requested' | 'allowed' | 'denied'>('requested')
  return (
    <ChatMessage from="assistant">
      <p>I drafted the invoice for Acme. It goes to billing@acme.example.</p>
      <ChatApproval
        icon={<Send />}
        onAllow={() => setStatus('allowed')}
        onDeny={() => setStatus('denied')}
        resultLabel={status === 'allowed' ? 'Allowed: sending now' : undefined}
        status={status}
        title="Send the invoice?"
      >
        <p>1 email to billing@acme.example with invoice INV-2041 (4,800 USD) attached.</p>
      </ChatApproval>
    </ChatMessage>
  )
}

/* Inside a reply. Answer with the keyboard: focus moves to the result. */
export const InAReply: Story = {
  render: () => <Interactive />,
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <ChatApproval allowLabel="سماح" denyLabel="رفض" icon={<Trash2 />} title="حذف ٣ مسودات؟">
        <p>يزيل المسودات من المجلد. لا يمكن التراجع.</p>
      </ChatApproval>
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <ThemeMatrix>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <ChatApproval icon={<Trash2 />} title="Delete 3 drafts?">
          {detail}
        </ChatApproval>
        <ChatApproval icon={<Send />} status="allowed" title="Send the invoice?" />
      </div>
    </ThemeMatrix>
  ),
}
