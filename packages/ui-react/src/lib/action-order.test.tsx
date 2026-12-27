import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { describe, expect, it } from 'vitest'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/alert-dialog'
import { Button } from '../components/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle } from '../components/dialog'
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetTitle } from '../components/sheet'
import { UIProvider } from '../provider'
import { createPersonalizationController } from '../theme'
import type { PersonalizationState } from '../theme'

type Os = 'macos' | 'windows' | undefined

const names = (slot: string) =>
  [...(document.querySelector(`[data-slot="${slot}"]`)?.children ?? [])].map(
    child => child.textContent
  )

function Confirm() {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogTitle>Move 3 files to the Trash?</AlertDialogTitle>
        <AlertDialogDescription>You can put them back later.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Move</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe('dialog action order', () => {
  it.each<[Os, string[]]>([
    [undefined, ['Cancel', 'Move']],
    ['macos', ['Cancel', 'Move']],
    ['windows', ['Move', 'Cancel']],
  ])('puts the alert dialog actions in the order of %s, in the document too', (os, order) => {
    render(
      <UIProvider os={os}>
        <Confirm />
      </UIProvider>
    )
    expect(names('alert-dialog-footer')).toEqual(order)
  })

  it.each<Os>([undefined, 'macos', 'windows'])('starts focus on Cancel with os %s', async os => {
    render(
      <UIProvider os={os}>
        <Confirm />
      </UIProvider>
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus())
  })

  it('starts focus on the popup when a tap opens it', async () => {
    render(
      <UIProvider os="windows">
        <AlertDialog>
          <AlertDialogTrigger>Empty Trash</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Empty the Trash?</AlertDialogTitle>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Empty</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </UIProvider>
    )
    const trigger = screen.getByRole('button', { name: 'Empty Trash' })
    fireEvent.pointerDown(trigger, { pointerType: 'touch' })
    fireEvent.click(trigger, { detail: 1 })
    await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveFocus())
  })

  it('keeps an action set apart at the start', () => {
    render(
      <UIProvider os="windows">
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Delete the workspace?</DialogTitle>
            <DialogFooter>
              <Button className="me-auto">Export first</Button>
              <DialogClose render={<Button />}>Keep it</DialogClose>
              <Button>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </UIProvider>
    )
    expect(names('dialog-footer')).toEqual(['Export first', 'Delete', 'Keep it'])
  })

  it('keeps the same buttons when the system changes', () => {
    const { rerender } = render(
      <UIProvider os="macos">
        <Confirm />
      </UIProvider>
    )
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    rerender(
      <UIProvider os="windows">
        <Confirm />
      </UIProvider>
    )
    expect(screen.getByRole('button', { name: 'Cancel' })).toBe(cancel)
  })

  it('turns three actions around and keeps a note in its place', () => {
    render(
      <UIProvider os="windows">
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Save changes?</DialogTitle>
            <DialogFooter>
              <p>Last saved at 9:41</p>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <>
                <Button>Don’t save</Button>
                <Button>Save</Button>
              </>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </UIProvider>
    )
    expect(names('dialog-footer')).toEqual(['Last saved at 9:41', 'Save', 'Don’t save', 'Cancel'])
  })

  it('orders a sheet footer the same way', () => {
    render(
      <UIProvider os="windows">
        <Sheet defaultOpen>
          <SheetContent>
            <SheetTitle>Filters</SheetTitle>
            <SheetFooter>
              <SheetClose render={<Button />}>Cancel</SheetClose>
              <Button>Apply</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </UIProvider>
    )
    expect(names('sheet-footer')).toEqual(['Apply', 'Cancel'])
  })

  it('follows the system chosen in the personalization settings', () => {
    const defaultState: PersonalizationState = {
      brand: 'blue',
      font: 'theme',
      iconTheme: 'realistic',
      mode: 'light',
      os: 'macos',
      panel: 'solid',
      radius: 'theme',
      surface: 'gray',
      surfaceTint: 0,
      theme: 'modern',
      typeScale: 'normal',
      wallpaper: null,
    }
    const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
      defaultState,
      storageKey: 'action-order-test',
    })
    let choose: (os: 'macos' | 'windows') => void = () => {}
    function Capture() {
      const { setOs } = usePersonalization()
      React.useEffect(() => {
        choose = setOs
      }, [setOs])
      return null
    }
    render(
      <PersonalizationProvider>
        <Capture />
        <Confirm />
      </PersonalizationProvider>
    )
    expect(names('alert-dialog-footer')).toEqual(['Cancel', 'Move'])
    act(() => choose('windows'))
    expect(names('alert-dialog-footer')).toEqual(['Move', 'Cancel'])
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  })
})
