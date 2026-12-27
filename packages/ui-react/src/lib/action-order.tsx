'use client'

import { platformConventions } from '@atom63/ui-foundation'
import * as React from 'react'

import { UIEnvironmentContext } from '../environment-context'

/** The children of a footer with fragments opened, so each action is one entry. */
function flatten(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap(child =>
    React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment
      ? flatten(child.props.children).map((inner, index) =>
          React.isValidElement(inner)
            ? React.cloneElement(inner, { key: `${child.key}/${inner.key ?? index}` })
            : inner
        )
      : [child]
  )
}

/** Text and layout elements are not actions: a note or a spacer keeps its place. */
const isAction = (child: React.ReactNode): boolean =>
  React.isValidElement(child) &&
  (typeof child.type !== 'string' || child.type === 'button' || child.type === 'a')

/** Whether the chosen system leads a dialog's footer with the main action. */
export function useActionFirst(): boolean {
  const { os } = React.useContext(UIEnvironmentContext)
  return os !== undefined && platformConventions[os].dialog.actionOrder === 'action-first'
}

/**
 * A footer's children in the order of the chosen system. They are written with Cancel first and the
 * main action last; where the system leads with the main action, the actions swap places in the
 * document, so Tab and a screen reader follow what is drawn.
 */
export function useActionOrder(children: React.ReactNode): {
  children: React.ReactNode
  order: 'action-first' | undefined
} {
  const actionFirst = useActionFirst()
  if (!actionFirst) return { children, order: undefined }
  const entries = flatten(children)
  const actions = entries.filter(isAction)
  return {
    children: entries.map(entry => (isAction(entry) ? actions.pop() : entry)),
    order: 'action-first',
  }
}
