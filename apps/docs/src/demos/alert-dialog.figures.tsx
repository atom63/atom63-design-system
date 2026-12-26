import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogContent,
  AlertDialogTitle,
  Button,
  Dialog,
} from '@atom63/ui-react'
import { Trash2 } from 'lucide-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import AlertDialogDemo from './alert-dialog'

/**
 * An alert dialog's own root is always modal: open on load it would lock the page. Dialog's root
 * holds the same popup open and leaves the page in reach.
 */
function OpenAlert({ close, height }: { close?: boolean; height: number }) {
  return (
    <OpenStage height={height}>
      <Dialog modal={false} open>
        <AlertDialogContent initialFocus={false} variant="error">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 aria-hidden />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete Harbor Studio?</AlertDialogTitle>
            <AlertDialogDescription>
              All 12 projects go with it. This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {close ? (
              <AlertDialogClose
                className="me-auto"
                render={<Button variant="link">Export first</Button>}
              />
            ) : null}
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </Dialog>
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  anatomy: <OpenAlert close height={340} />,
  base: <AlertDialogDemo />,
  parts: {
    action: '[data-slot="alert-dialog-footer"] button:last-of-type',
    cancel: '[data-slot="alert-dialog-footer"] button:nth-last-of-type(2)',
    close: '[data-slot="alert-dialog-footer"] button:first-of-type',
    popup: '.a63-AlertDialog-popup',
    portal: null,
    root: null,
    trigger: null,
  },
  stateLayout: 'pair',
  states: { ending: null, open: <OpenAlert height={280} />, starting: null },
}
