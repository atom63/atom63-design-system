'use client'

import {
  type PropertyRowOrientation,
  type PropertyRowSize,
  propertyRowContract,
} from '@atom63/ui-foundation'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { Label } from '../label'

export type PropertyRowProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The setting's name. */
  label: React.ReactNode
  /** The control's id: the label becomes a `<label>` for it. Leave it out for a group of controls. */
  labelFor?: string
  /** A small mark before the label, such as the icon of the parameter's kind. */
  icon?: React.ReactNode
  /** The current value as text (`0.95`, `44 px`), read in tabular figures at the end of the header. */
  value?: React.ReactNode
  /** Small actions after the value: reset, keyframe, more. Muted ghost icon buttons. */
  actions?: React.ReactNode
  /** The control: a Slider, Select, Switch, Number Field or a group of them. */
  children?: React.ReactNode
  orientation?: PropertyRowOrientation
  size?: PropertyRowSize
  disabled?: boolean
}

/*
 * One setting in an inspector or settings panel. The header holds the label,
 * the value read-out and small actions; the control sits under it (vertical)
 * or beside the label (horizontal, for short controls such as a Switch or a
 * small Number Field). Rows share their edges, so a column of them reads as
 * one list. It carries no border or fill: the panel around it owns the edge.
 * For a form field with a description and an error, use Field.
 */
export function PropertyRow({
  label,
  labelFor,
  icon,
  value,
  actions,
  children,
  className,
  orientation = propertyRowContract.defaultOrientation,
  size = propertyRowContract.defaultSize,
  disabled = false,
  ...props
}: PropertyRowProps): React.ReactElement {
  const labelId = React.useId()
  const labelContent = (
    <>
      {icon ? (
        <span aria-hidden className="a63-PropertyRow-icon">
          {icon}
        </span>
      ) : null}
      <span className="a63-PropertyRow-label-text">{label}</span>
    </>
  )
  return (
    <div
      aria-labelledby={labelFor ? undefined : labelId}
      className={cn('a63-PropertyRow', className)}
      data-disabled={disabled || undefined}
      data-orientation={orientation}
      data-size={size}
      data-slot="property-row"
      role={labelFor ? undefined : 'group'}
      {...props}
    >
      <div className="a63-PropertyRow-header" data-slot="property-row-header">
        {labelFor ? (
          <Label
            className="a63-PropertyRow-label"
            data-slot="property-row-label"
            htmlFor={labelFor}
            id={labelId}
          >
            {labelContent}
          </Label>
        ) : (
          <span className="a63-PropertyRow-label" data-slot="property-row-label" id={labelId}>
            {labelContent}
          </span>
        )}
        {value !== undefined && value !== null ? (
          <span className="a63-PropertyRow-value" data-slot="property-row-value">
            {value}
          </span>
        ) : null}
        {actions ? (
          <span className="a63-PropertyRow-actions" data-slot="property-row-actions">
            {actions}
          </span>
        ) : null}
      </div>
      {children ? (
        <div className="a63-PropertyRow-control" data-slot="property-row-control">
          {children}
        </div>
      ) : null}
    </div>
  )
}
