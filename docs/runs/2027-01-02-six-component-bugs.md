# Six component bugs and a small clean-up (2027-01-02)

From a read-only review of `ef4a9819` in YZ's vault-harness project. That project relayed YZ's choice, fix the bugs and do the clean-up; YZ's own words were not passed on.

## Outcome

- #1167: six bugs, each with a test that fails on the old code. `InformProvider` with site data blocked, `Chart` with shrinking data, a new range in `DatePicker`, files dropped on a named `FileDropzone`, buttons in a draggable `ScrollableList`, and arrow keys in a `Carousel`.
- The pull request this record is in: one copy of the icons shared by Autocomplete and Combobox and by ContextMenu and DropdownMenu (`lib/icons.tsx`), one HSL conversion (`lib/hsl.ts`), and two unused functions gone from the Figma plugin.
- Both ship in the beta after #1158 (`ui-react` beta.84).

## Gotchas

- With site data blocked, `window.localStorage` throws when it is read, before `getItem`. A `try` around `getItem` alone does not help.
- jsdom has no `DataTransfer` and no pointer capture, so the drop, drag and caret tests are `*.browser.test.tsx`. `commands.dragMouse` in `packages/ui-react/vitest.browser.config.ts` drags with a real mouse.
- The shared HSL conversion keeps the hue as a share of a turn. Going through degrees and back moved a channel by one level in about 1 of 2,400 colours.

## Open

- atom63.io still shows its error page to a visitor who blocks site data, even with the new `InformProvider`: `createPersistedAgentStore` in atom63-vite (`apps/atom63.io/src/features/agent/runtime.ts`) reads `window.sessionStorage` the same way. With both patched, the homepage renders.
- Not checked, from the same review: `useExtractColor` may keep the last picture's colour when a new one fails to load, and the agent runtime with `historyLimit: 0` may drop the current message.
- Calendar and Dialog still draw their own copies of two of the shared icons.
