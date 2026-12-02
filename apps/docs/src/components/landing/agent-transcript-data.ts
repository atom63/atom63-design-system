/**
 * One agent session, step by step. The commands are the real `atom63` CLI and
 * the output is its own, trimmed; `agent-transcript.test.ts` checks every
 * template, block, component and token named here against the agent index, so
 * the transcript cannot drift from what the CLI answers.
 */
export const TRANSCRIPT = {
  prompt: 'Add a settings page to the app, with switches for notifications.',
  build: {
    command: 'atom63 build "settings screen with notification switches"',
    page: { id: 'settings-page', summary: 'Preferences inside the app shell, in titled sections' },
    block: { id: 'settings-section', summary: 'A titled group of labelled rows' },
    components: ['switch', 'label', 'card', 'toaster', 'alert'],
  },
  copy: {
    command: 'atom63 copy settings-page src/settings',
    files: [
      'pages/settings-page/settings-page.tsx',
      'blocks/app-shell/app-shell.tsx',
      'blocks/page-header/page-header.tsx',
      'blocks/settings-section/settings-section.tsx',
    ],
  },
  token: {
    command: 'atom63 token "secondary text"',
    name: '--a63-text-secondary',
    detail: 'color, theme layer, public',
  },
  reply:
    'Copied the settings-page template and kept its Switch rows. Row descriptions use --a63-text-secondary. No new components and no literal colours.',
} as const
