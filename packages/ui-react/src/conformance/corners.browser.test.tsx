// Corners drawn by one element to follow another's, measured in a browser: jsdom resolves no calc() or var().
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/macos'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '@atom63/styles/themes/windows'
import '../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { page } from 'vitest/browser'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from '../components/alert-dialog'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '../components/dialog'
import { Message } from '../components/message'
import { UIProvider } from '../.'

const px = (value: string) => Number.parseFloat(value)
const widths = [390, 1024] as const

/** The footer's corner is the popup's, less the popup's border, so neither shows past the other. */
function expectNested(popup: Element, footer: Element) {
  const outer = getComputedStyle(popup)
  const inner = getComputedStyle(footer)
  const expected = Math.max(0, px(outer.borderEndEndRadius) - px(outer.borderBottomWidth))
  expect(px(inner.borderEndEndRadius)).toBeCloseTo(expected, 1)
  expect(px(inner.borderEndStartRadius)).toBeCloseTo(expected, 1)
}

describe.each(themes)('in %s', theme => {
  describe.each(widths)('at %ipx', width => {
    it.each([true, false])(
      'the Dialog footer follows the popup (sheet on a phone: %s)',
      async stick => {
        await page.viewport(width, 800)
        const { getByRole, getByTestId } = render(
          <UIProvider theme={theme}>
            <Dialog open>
              <DialogContent mobilePlacement={stick ? 'bottom' : 'center'}>
                <DialogTitle>Rename</DialogTitle>
                <DialogFooter data-testid="footer">actions</DialogFooter>
              </DialogContent>
            </Dialog>
          </UIProvider>
        )
        expectNested(getByRole('dialog'), getByTestId('footer'))
      }
    )

    it.each([true, false])(
      'the AlertDialog footer follows the popup (sheet on a phone: %s)',
      async stick => {
        await page.viewport(width, 800)
        const { getByRole, getByTestId } = render(
          <UIProvider theme={theme}>
            <AlertDialog open>
              <AlertDialogContent mobilePlacement={stick ? 'bottom' : 'center'}>
                <AlertDialogTitle>Delete?</AlertDialogTitle>
                <AlertDialogFooter data-testid="footer">actions</AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </UIProvider>
        )
        expectNested(getByRole('alertdialog'), getByTestId('footer'))
      }
    )
  })
})

describe('Message tail', () => {
  const tail = (corners: string) => {
    const { container } = render(
      <div data-a63-radius={corners}>
        <Message direction="incoming" label="Ada" position="single">
          Hello
        </Message>
      </div>
    )
    const bubble = container.querySelector('.a63-Message-bubble')
    if (!bubble) throw new Error('no bubble')
    return px(getComputedStyle(bubble, '::after').inlineSize)
  }

  it('shows on a round bubble', () => {
    expect(tail('default')).toBeGreaterThan(0)
  })

  it('is gone on a square one', () => {
    expect(tail('none')).toBe(0)
  })
})
