[<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/readme/homepage-still.webp" />
  <img src=".github/readme/homepage.webp" alt="The Atom63 homepage: a red knob turns, and the whole page changes from Modern to Aqua, macOS, Retro, Terminal and Windows" width="100%" />
</picture>](https://system.atom63.io)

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

It needs React 19.2 and React DOM 19.2. `react-hook-form` is a peer dependency, so your forms and `Form` share one copy.
To start from a whole project, run `pnpm dlx @atom63/create@beta my-app`.

## Two settings

| Setting | Changes | Comes with |
| --- | --- | --- |
| `theme` | Colour, material, corners, type | `modern`, `aqua`, `macos`, `windows`, `retro`, `terminal` |
| `os` | Window buttons, menus, shortcuts, selection, the order of dialog buttons | `macos`, `windows` |

The same window in every theme, with Mac habits in the first row and Windows habits in the second:

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/looks-dark.webp" />
  <img src=".github/readme/looks-light.webp" alt="Six Print windows: Modern, Aqua and macOS with Mac habits, then Retro, Terminal and Windows with Windows habits" width="100%" />
</picture>
</p>

One theme, with the habits changed from Mac to Windows:

<p>
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/readme/habits-still.webp" />
  <img src=".github/readme/habits.webp" alt="An Aqua window changes from Mac to Windows habits: its buttons move from left to right, its menus move from the top of the screen into the window, and Command S becomes Control S" width="100%" />
</picture>
</p>

Any theme goes with either system, and your components stay the same. Aqua can have its window buttons on the right, and
Terminal can have a Mac menu bar. [Desktop](https://system.atom63.io/docs/desktop) lists what each system changes.

Mode, brand colour, density, radius, font and type size are settings of their own.
[Try them](https://system.atom63.io/themes).

## Make your own theme

<p><img src=".github/readme/own-theme.webp" alt="The same billing card in three custom themes: square cards with a serif on cream, lime on dark green, and round corners on pink" width="100%" /></p>

A theme is a block of CSS that sets public tokens. The three above set about a dozen each. This is the start of the green
one:

```css
[data-a63-theme='moss'] {
  --a63-font-app: 'Space Grotesk', sans-serif;
  --a63-radius-default: 0.5;
  --a63-surface-page: oklch(0.2 0.035 155);
  --a63-surface-panel: oklch(0.25 0.04 155);
  --a63-text-primary: oklch(0.95 0.03 130);
  --a63-action-primary: oklch(0.87 0.2 125);
  --a63-action-primary-foreground: oklch(0.22 0.05 150);
}
```

```tsx
<UIProvider data-a63-theme="moss" mode="dark">
```

[Extend Atom63](https://system.atom63.io/docs/extending) lists every public token.

## Built with it: OS63

[<img src="apps/docs/public/landing/os63.webp" alt="OS63, a desktop in the browser, with its file manager and settings open over a wallpaper" width="100%" />](https://os.atom63.io)

[OS63](https://os.atom63.io) is a desktop in the browser. Its windows, menus, settings and controls come from Atom63, so
it is where the system is tested hardest. The code is in [atom63/os63](https://github.com/atom63/os63).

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
