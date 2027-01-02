# Atom63

[![npm](https://img.shields.io/npm/v/@atom63/ui-react/beta?label=%40atom63%2Fui-react)](https://www.npmjs.com/package/@atom63/ui-react)
[![CI](https://github.com/atom63/atom63-design-system/actions/workflows/ci.yml/badge.svg)](https://github.com/atom63/atom63-design-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**One React app. Any look. Mac or Windows habits.**

Atom63 is a React design system where the look and the habits are two separate settings. It is in beta, MIT licensed,
and it runs [OS63](https://os.atom63.io), a desktop in the browser.

[Docs](https://system.atom63.io/docs) · [Components](https://system.atom63.io/components) · [Themes](https://system.atom63.io/themes) · [OS63](https://os.atom63.io)

## Quick start

```bash
pnpm add @atom63/styles@beta @atom63/ui-react@beta react-hook-form
```

```tsx
import '@atom63/ui-react/styles.css'
import { Button, UIProvider } from '@atom63/ui-react'

export function App() {
  return (
    <UIProvider theme="aqua" os="windows">
      <Button type="button">Save</Button>
    </UIProvider>
  )
}
```

It needs React 19 and React DOM 19. `react-hook-form` is a peer dependency, so your forms and `Form` share one copy.
To start from a whole project, run `pnpm dlx @atom63/create@beta my-app`.

## Two settings

| Setting | Changes | Comes with |
| --- | --- | --- |
| `theme` | Colour, material, corners, type | `modern`, `aqua`, `macos`, `windows`, `retro`, `terminal` |
| `os` | Window buttons, menus, shortcuts, selection, the order of dialog buttons | `macos`, `windows` |

Any theme goes with either system, and your components stay the same. Aqua can have its window buttons on the right, and
Terminal can have a Mac menu bar. [Desktop](https://system.atom63.io/docs/desktop) lists what each system changes.

Mode, brand colour, density, radius, font and type size are settings of their own.
[Try them](https://system.atom63.io/themes).

## What is in it

- Everyday parts: forms, tables, menus, dialogs, date pickers, charts.
- Desktop parts: windows, title bars, menu bars, file selection.
- Chat and agent parts: messages, steps, approvals, a composer, and a headless runtime in
  [`@atom63/agent`](./packages/agent).
- Article parts for MDX, in [`@atom63/mdx`](./packages/mdx).
- A command line tool and MCP server, [`@atom63/cli`](./packages/cli), so a coding agent can look up a component before
  it writes one.

## Before you use it

Atom63 is a beta. Names and defaults still change between releases, and the
[changelog](https://system.atom63.io/docs/changelog) says what did. Habits cover macOS and Windows only. There is no
Linux, iOS or Android set.

## More

[Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md) · [Code of Conduct](./CODE_OF_CONDUCT.md) ·
[License](./LICENSE) (MIT, [brand marks](./TRADEMARKS.md) excluded)

Built on [Base UI](https://base-ui.com) and [Tailwind CSS](https://tailwindcss.com). API conventions follow
[shadcn/ui](https://ui.shadcn.com).
