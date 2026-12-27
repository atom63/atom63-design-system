# macOS and Windows habits, step 1 (2026-12-27)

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
- **atom63-vite #708** (draft): OS63 passes its system down and names its shortcuts as keys. Checked in both modes on a
  local build of #1047. It needs the next beta.

## What broke, and the gotchas

- On touch the first focus went to the destructive action once it came first; the popup takes it there instead.
- Firefox on a Mac reports Option as AltGraph, so Option shortcuts were dead there.
- The shortcut's meaning follows the chosen system, but its modifier must exist on the visitor's keyboard: macOS habits
  on a PC show Ctrl, not ⌘.
- To try an unreleased build in atom63-vite, replace the package folders under `node_modules/.pnpm` (their files are hard
  links), and start one dev server with an empty `.vite` cache.

## Open

- `InformDialog` and Drawer footers do not follow the system yet: InformDialog wraps its actions in one element, and
  Drawer stacks them.
- Microsoft's pages could not be opened again from the cloud while writing the data; the plan's research read them.
- Next, in order (an agent's plan, approved as the first tier): window chrome as a beta package outside 1.0, with the inactive
  state and the title bar menu; one definition that draws and answers an app's commands; list multi-select. Dock and
  taskbar wait for a second consumer.
