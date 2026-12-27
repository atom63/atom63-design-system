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

/** An action pushed to the footer's start with an auto margin, such as "Export first". */
const SET_APART = /(?:^|\s)me-auto(?:\s|$)/

/** Text, layout elements and an action set apart are not in the run: they keep their place. */
const isAction = (child: React.ReactNode): boolean =>
  React.isValidElement<{ className?: unknown }>(child) &&
  (typeof child.type !== 'string' || child.type === 'button' || child.type === 'a') &&
  !(typeof child.props.className === 'string' && SET_APART.test(child.props.className))

/** Which end of a dialog's actions the chosen system gives the main one; undefined when no system is chosen. */
export function useMainActionPlace(): 'first' | 'last' | undefined {
  const { os } = React.useContext(UIEnvironmentContext)
  if (os === undefined) return undefined
  return platformConventions[os].dialog.actionOrder === 'action-first' ? 'first' : 'last'
}

/** Whether the chosen system leads a dialog's footer with the main action. */
export function useActionFirst(): boolean {
  return useMainActionPlace() === 'first'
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
  const { os } = React.useContext(UIEnvironmentContext)
  const actionFirst = useActionFirst()
  if (os === undefined) return { children, order: undefined }
  // Keyed under every system, so a change of system moves the actions and keeps their state.
  const entries = flatten(children)
  if (!actionFirst) return { children: entries, order: undefined }
  const actions = entries.filter(isAction)
  return {
    children: entries.map(entry => (isAction(entry) ? actions.pop() : entry)),
    order: 'action-first',
  }
}
