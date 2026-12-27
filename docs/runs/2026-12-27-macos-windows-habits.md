# macOS and Windows habits, steps 1 to 3 (2026-12-27)

YZ, 2026-12-26: 「另外我们的ds是冲着能做到OS scale的产品去的OS63就是最直接的试点，包括mac和win两套系统的喜欢逻辑，但是感觉这块的cover还很弱」, and on the plan: 「现在就做mac和win的作为第一阶梯」.

## Outcome

- **#1047**: the `os` axis carries each system's habits, not only its window sizes and colours. They are data in
  `packages/design/policies/platforms.json`; `UIProvider os` hands them to components, which read the habit ("the
  action comes first") and never the system's name.
  - AlertDialog, Dialog and Sheet footers order their actions the way the system does, in the DOM, so Tab and
    reading order match. A destructive AlertDialog keeps its first focus on Cancel in both.
  - `useShortcut` and `keys` on the shortcut parts write a command for the system and the visitor's keyboard, and hide
    what the browser keeps for itself. `platformCommands` holds the common commands.
  - A product that does not set `os` sees no change.
- **atom63-vite #708**: OS63 passes its system down and names its shortcuts as keys. Checked in both modes on a
  local build of #1047, and again on the published beta.
- **#1050**: `@atom63/desktop` (private until its first release) with `Window`, `WindowTitleBar` and `WindowBody`. The
  controls' side, order, names and shape, the title's place and the title bar menu are data in `platforms.json`; the look
  is the theme's. A window behind another loses its colour and sits lower.
- **atom63-vite #708** also draws OS63's windows with it. Checked in both modes on a local build: drag, maximize and
  restore, minimize from the front and from behind, the title bar menu.
- **#1054**: an app's commands are defined once in `@atom63/desktop` (since #1057 `@atom63/ui-react/desktop`)
  (`AppMenu`, `AppCommand`). The menus draw them, `useAppShortcuts` answers their keys and `listAppCommands` hands them
  to a command palette. Where the menus sit is a new habit in `platforms.json` (`menuBar.place`): the top of the screen
  on macOS, each window on Windows. Menubar gained `variant="ghost"`. YZ chose to release steps 1 to 3 together:
  「等第三步做完再发」 (card).
- **Released** in the beta of 2026-12-27 (#1033, YZ's card tap 「发 beta」): design beta.14, styles beta.51, ui-foundation
  beta.45, ui-react beta.67, mdx beta.55, agent beta.4, cli beta.42, create beta.34, eslint-plugin beta.26. The apps took
  it in atom63-vite #714 and #708, atom63/tools #53, atom63-creative #465 and harness #154. atom63-learn is paused.

## What broke, and the gotchas

- On touch the first focus went to the destructive action once it came first; the popup takes it there instead.
- Firefox on a Mac reports Option as AltGraph, so Option shortcuts were dead there.
- The shortcut's meaning follows the chosen system, but its modifier must exist on the visitor's keyboard: macOS habits
  on a PC show Ctrl, not ⌘.
- To try an unreleased build in atom63-vite, replace the package folders under `node_modules/.pnpm` (their files are hard
  links), and start one dev server with an empty `.vite` cache.
- A click on a window control must stop at the control: OS63 brings a window to the front on click, and that restores a
  window the same click had just minimized. A click in a portaled menu bubbles through React the same way.
- Three caption buttons side by side at a Dialog close button's 18px are too small to hit. They are 24px at least, which
  is also nearer to Windows 95's proportion of button to bar.
- A media rule kept in `window.native.css` needs the recipe rule's full selector, or the recipe wins and the lights' signs
  stay hidden on touch and in forced colors.
- `@atom63/mdx` of the last beta imports tab names that #1045 removed, so an app bumps every `@atom63/*` package together.
- A command that is `disabled` keeps its key and one with no `run` gives it to the browser. Without the first, Back with no
  history leaves the page; without the second, a greyed-out Copy stops people copying text.
- A command's shortcut works in a text field only when the field has no use for the key, so ⌘S saves while renaming and
  ⌘Z undoes the typing.
- The listener is attached once and reads the latest menus from a ref: attaching it again on every change would put it
  behind the desktop's own handlers, and the order decides who takes a key.
- The full CI of the release found one test that only Chromium can run: it types through the DevTools protocol (#1060).
  Pull requests skip Firefox and WebKit, so a new browser test that uses `cdp()` first fails on the release.
- `UILabels` gained nine words (#1052, #1053, #1055), and an app that types its translation as `UILabels` stops compiling until it
  has them. The Chinese ones live in harness `review-kit/kit/labels.ts`; change them there and sync the kit.
- A listener on `window` hears the keys of an open menu too: Enter in a menu opened the selected file and Escape dropped
  the selection. `useWindowKeydown` in atom63-vite now leaves them to the menu.
- The title bar has no stacking of its own, so a window manager that lays resize handles over the edge must lift it above
  them, or the corner of Close starts a resize.

## Open

- Only OS63's Finder defines its commands. The other apps have the new window but no menus.
- With the Windows system on a Mac keyboard, Ctrl+A selects all and ⌘A does not; it took both before.
- `InformDialog` and Drawer footers do not follow the system yet: InformDialog wraps its actions in one element, and
  Drawer stacks them.
- Microsoft's pages could not be opened again from the cloud while writing the data; the plan's research read them.
- The Windows title bar menu has no Move or Size; the window manager would have to answer them.
- Windows were not checked on a touch screen, nor OS63's window overview.
- AgentRegion may not hear text put in without a key in Firefox, where React builds `onBeforeInput` from other events.
  Nothing tests it.
- Alt does not open the menus on Windows, and their letters are not underlined.
- An agent cannot list or run an app's commands yet; `listAppCommands` has what it would need.
- Next (an agent's plan, approved as the first tier): list multi-select. Dock and taskbar wait for a second consumer.
