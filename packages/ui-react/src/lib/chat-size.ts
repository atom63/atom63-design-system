'use client'

import type { ChatMessageSize } from '@atom63/ui-foundation'
import * as React from 'react'

/** The size of the transcript around a chat component; ChatMessageList sets it. */
export const ChatSizeContext = React.createContext<ChatMessageSize | undefined>(undefined)

/** A chat component's size: its own, else its transcript's, else `md`. */
export function useChatSize(size: ChatMessageSize | undefined): ChatMessageSize {
  const inherited = React.useContext(ChatSizeContext)
  return size ?? inherited ?? 'md'
}
