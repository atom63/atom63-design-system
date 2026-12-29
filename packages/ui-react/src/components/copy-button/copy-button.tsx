'use client'

import type { CopyButtonSize, CopyButtonVariant } from '@atom63/ui-foundation'
import { Copy } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { cn } from '../../lib/cn'
import { useUILabels } from '../../labels'
import { AnimatedCheck } from '../animated-check'
import { COPY_BUTTON_MOTION } from '../../lib/component-motion/copy-button.generated'
import { Button, type ButtonProps } from '../button'

export interface CopyButtonProps extends Omit<
  ButtonProps,
  'children' | 'size' | 'value' | 'variant'
> {
  children?: React.ReactNode
  /**
   * The confirmation after a copy: what a button with text shows, and an icon-only button's name.
   * Default: `UILabels` `copiedShort` and `copied`.
   */
  copiedLabel?: string
  /** Replaces the copy icon (lucide Copy by default). The check that confirms a copy stays. */
  icon?: React.ReactNode
  /**
   * The button's accessible name and title. An icon-only button is named by `UILabels` `copy`
   * without it, one with text by that text. With text, start the label with the words the button
   * shows ("Copy link to the invoice" on "Copy link"), so people who speak to their device can
   * press it (WCAG 2.5.3).
   */
  label?: string
  size?: CopyButtonSize
  successMessage?: string
  value: string
  variant?: CopyButtonVariant
}

export interface CopyButtonFeedbackProps {
  children?: React.ReactNode
  copied: boolean
  /** The words shown beside the check when there are children. Default: `UILabels` `copiedShort`. */
  copiedLabel?: string
  /** Replaces the copy icon (lucide Copy by default). */
  icon?: React.ReactNode
}

const feedbackEnterTransition = {
  filter: COPY_BUTTON_MOTION.feedbackEnter,
  opacity: COPY_BUTTON_MOTION.feedbackEnter,
}
const feedbackExitTransition = {
  filter: COPY_BUTTON_MOTION.feedbackExit,
  opacity: COPY_BUTTON_MOTION.feedbackExit,
}
const reducedMotionTransition = {
  opacity: COPY_BUTTON_MOTION.feedbackReduced,
}

/*
 * CopyButton — a DS Button that copies `value` to the clipboard and swaps its
 * copy icon for a self-drawing check (AnimatedCheck), toasting via sonner.
 * Ported faithfully from prod @atom63/ui: same clipboard + toast behavior and
 * the copy/check feedback, restyled onto a `.a63-CopyButton` recipe (the group
 * hover/press icon-scale + one-cell stack live in CSS, not Tailwind).
 */
export function CopyButton({
  'aria-label': ariaLabel,
  children,
  className,
  copiedLabel,
  icon,
  label,
  onClick,
  size,
  successMessage,
  value,
  variant = 'ghost',
  ...props
}: CopyButtonProps): React.ReactElement {
  const labels = useUILabels()
  const copiedText = copiedLabel ?? labels.copied
  // Only a name the caller gives replaces the button's own text.
  const ownName = label ?? ariaLabel
  const restName = ownName ?? (children ? undefined : labels.copy)
  const copiedName = children ? (copiedLabel ?? labels.copiedShort) : copiedText
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const resolvedSize = size ?? (children ? 'sm' : 'icon-sm')

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success(successMessage ?? copiedText)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(labels.copyFailed)
    }
  }

  return (
    <Button
      {...props}
      aria-label={copied && restName ? copiedName : restName}
      className={cn('a63-CopyButton', !children && 'a63-CopyButton--icon-only', className)}
      data-copied={copied ? '' : undefined}
      // `handleCopy` is async and swallows its own failures; `void` marks the
      // floating promise as deliberate so onClick still gets a void-returning handler.
      onClick={event => {
        onClick?.(event)
        void handleCopy()
      }}
      size={resolvedSize}
      // The label only: the copied value may be a secret, and a title shows it on hover.
      title={ownName ?? labels.copy}
      variant={variant}
    >
      <CopyButtonFeedback copied={copied} copiedLabel={copiedLabel} icon={icon}>
        {children}
      </CopyButtonFeedback>
    </Button>
  )
}

/** Controlled copy/check feedback for copy flows that manage their own async work. */
export function CopyButtonFeedback({
  children,
  copied,
  copiedLabel,
  icon,
}: CopyButtonFeedbackProps): React.ReactElement {
  const labels = useUILabels()
  const reduceMotion = useReducedMotion()
  const swapFrom = reduceMotion ? { opacity: 0 } : { filter: 'blur(2px)', opacity: 0 }
  const swapTo = reduceMotion ? { opacity: 1 } : { filter: 'blur(0px)', opacity: 1 }

  return (
    <span className="a63-CopyButton-swap" data-slot="copy-button-swap">
      <motion.span
        animate={copied ? swapFrom : swapTo}
        aria-hidden={copied ? true : undefined}
        className="a63-CopyButton-item"
        data-slot="copy-button-item"
        initial={false}
        transition={
          reduceMotion
            ? reducedMotionTransition
            : copied
              ? feedbackExitTransition
              : feedbackEnterTransition
        }
      >
        {icon ?? <Copy className="a63-CopyButton-icon" />}
        {children}
      </motion.span>
      <motion.span
        animate={copied ? swapTo : swapFrom}
        aria-hidden={copied ? undefined : true}
        className="a63-CopyButton-item"
        data-slot="copy-button-item"
        initial={false}
        transition={
          reduceMotion
            ? reducedMotionTransition
            : copied
              ? feedbackEnterTransition
              : feedbackExitTransition
        }
      >
        <AnimatedCheck className="a63-CopyButton-check" variant={copied ? 'animated' : 'static'} />
        {children && <span>{copiedLabel ?? labels.copiedShort}</span>}
      </motion.span>
    </span>
  )
}
