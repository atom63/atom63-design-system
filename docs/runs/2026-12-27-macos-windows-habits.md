# macOS and Windows habits, steps 1 and 2 (2026-12-27)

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
- **#1050**: `@atom63/desktop` (private until its first release) with `Window`, `WindowTitleBar` and `WindowBody`. The
  controls' side, order, names and shape, the title's place and the title bar menu are data in `platforms.json`; the look
  is the theme's. A window behind another loses its colour and sits lower.
- **atom63-vite #708** also draws OS63's windows with it. Checked in both modes on a local build: drag, maximize and
  restore, minimize from the front and from behind, the title bar menu.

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

## Open

- `InformDialog` and Drawer footers do not follow the system yet: InformDialog wraps its actions in one element, and
  Drawer stacks them.
- Microsoft's pages could not be opened again from the cloud while writing the data; the plan's research read them.
- The Windows title bar menu has no Move or Size; the window manager would have to answer them.
- Windows were not checked on a touch screen, nor OS63's window overview.
- The first publish of `@atom63/desktop` waits for YZ: a new package's first version is published by hand
  (`pnpm release:bootstrap packages/desktop`), after `private` is removed and the release lists name it.
- Next, in order (an agent's plan, approved as the first tier): one definition that draws and answers an app's commands;
  list multi-select. Dock and taskbar wait for a second consumer.
