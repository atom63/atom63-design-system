'use client'

import { Collapsible, CollapsibleContent, CollapsibleTrigger, Separator } from '@atom63/ui-react'
import { clsx } from 'clsx'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { CREDITS_BLOCK_MOTION } from '../../lib/component-motion/credits-block.generated'
import { mdxStyles } from '../../mdx-styles'

export type CreditEntry = {
  credits: string
  role: string
}

export type CreditsBlockProps = {
  className?: string
  credits: CreditEntry[]
  label?: string
}

export function CreditsBlock({ credits, className, label = 'Credits' }: CreditsBlockProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (credits.length === 0) {
    return null
  }

  return (
    <div
      className={clsx('not-mdx mdx-block mdx-credits', mdxStyles.spacing.component, className)}
      data-slot="mdx-credits"
    >
      <Separator className="mdx-credits-separator" />
      <Collapsible onOpenChange={setIsOpen} open={isOpen}>
        <CollapsibleTrigger className="mdx-credits-trigger group relative flex w-full cursor-pointer items-center justify-between">
          <h4 className="mdx-credits-label uppercase">{label}</h4>
          <div className="mdx-credits-toggle">
            <AnimatePresence initial={false} mode="wait">
              {isOpen ? (
                <motion.span
                  animate={{ opacity: 1, rotate: 0 }}
                  className="mdx-credits-icon absolute inset-0"
                  exit={{ opacity: 0, rotate: 90 }}
                  initial={{ opacity: 0, rotate: -90 }}
                  key="minus"
                  transition={CREDITS_BLOCK_MOTION.toggle}
                >
                  <MinusIcon className="size-full" />
                </motion.span>
              ) : (
                <motion.span
                  animate={{ opacity: 1, rotate: 0 }}
                  className="mdx-credits-icon absolute inset-0"
                  exit={{ opacity: 0, rotate: 90 }}
                  initial={{ opacity: 0, rotate: -90 }}
                  key="plus"
                  transition={CREDITS_BLOCK_MOTION.toggle}
                >
                  <PlusIcon className="size-full" />
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </CollapsibleTrigger>
        <AnimatePresence initial={false}>
          {isOpen && (
            <CollapsibleContent>
              <motion.dl
                animate={{ height: 'auto', opacity: 1, filter: 'blur(0px)' }}
                className="mdx-credits-list grid grid-cols-2 overflow-hidden"
                exit={{ height: 0, opacity: 0, filter: 'blur(4px)' }}
                initial={{ height: 0, opacity: 0, filter: 'blur(4px)' }}
                transition={CREDITS_BLOCK_MOTION.panel}
              >
                {credits.map(entry => (
                  <div className="mdx-credits-entry flex flex-col" key={entry.role}>
                    <dt className="mdx-credits-role uppercase">{entry.role}</dt>
                    <dd className="mdx-credits-value">{entry.credits}</dd>
                  </div>
                ))}
              </motion.dl>
            </CollapsibleContent>
          )}
        </AnimatePresence>
      </Collapsible>
    </div>
  )
}
