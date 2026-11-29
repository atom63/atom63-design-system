/** Tailwind / shadcn design surface → canonical `--a63-*` roles. */

export const SEMANTIC_ALIAS_MAP = [
  {
    utility: 'bg-background',
    shadcn: '--background',
    a63: '--a63-surface-page',
    meaning: 'Page canvas',
  },
  {
    utility: 'bg-card',
    shadcn: '--card',
    a63: '--a63-surface-panel',
    meaning: 'Static panel / card',
  },
  {
    utility: 'bg-popover',
    shadcn: '--popover',
    a63: '--a63-surface-overlay',
    meaning: 'Floating overlay surface',
  },
  {
    utility: 'bg-muted',
    shadcn: '--muted',
    a63: '--a63-surface-muted',
    meaning: 'Secondary fill / recessed plate',
  },
  {
    utility: 'bg-accent',
    shadcn: '--accent',
    a63: '--a63-surface-control-hover',
    meaning: 'Hover / active plate',
  },
  {
    utility: 'text-foreground',
    shadcn: '--foreground',
    a63: '--a63-text-primary',
    meaning: 'Primary text',
  },
  {
    utility: 'text-muted-foreground',
    shadcn: '--muted-foreground',
    a63: '--a63-text-secondary',
    meaning: 'Secondary / helper text',
  },
  {
    utility: 'border-border',
    shadcn: '--border',
    a63: '--a63-border-subtle',
    meaning: 'Default divider / edge',
  },
  {
    utility: 'border-input',
    shadcn: '--input',
    a63: '--a63-border-control',
    meaning: 'Control / field edge',
  },
  {
    utility: 'bg-primary / text-primary',
    shadcn: '--primary',
    a63: '--a63-action-primary',
    meaning: 'Brand action / accent',
  },
  {
    utility: 'text-primary-foreground',
    shadcn: '--primary-foreground',
    a63: '--a63-action-primary-foreground',
    meaning: 'Text on primary fill',
  },
  {
    utility: 'bg-destructive / text-destructive',
    shadcn: '--destructive',
    a63: '--a63-action-danger',
    meaning: 'Danger action',
  },
  {
    utility: 'ring-ring',
    shadcn: '--ring',
    a63: '--a63-focus-ring',
    meaning: 'Focus ring',
  },
  {
    utility: 'bg-info / text-info',
    shadcn: '--info',
    a63: '--a63-status-info',
    meaning: 'Info accent: dots, bars, borders, icons (3:1, not body text)',
  },
  {
    utility: 'text-info-text',
    shadcn: '--info-text',
    a63: '--a63-text-info',
    meaning: 'Info text on the page, a card or the muted fill (4.5:1)',
  },
  {
    utility: 'bg-success / text-success',
    shadcn: '--success',
    a63: '--a63-status-success',
    meaning: 'Success accent: dots, bars, borders, icons (3:1, not body text)',
  },
  {
    utility: 'text-success-text',
    shadcn: '--success-text',
    a63: '--a63-text-success',
    meaning: 'Success text on the page, a card or the muted fill (4.5:1)',
  },
  {
    utility: 'bg-warning / text-warning',
    shadcn: '--warning',
    a63: '--a63-status-warning',
    meaning: 'Warning accent: dots, bars, borders, icons (3:1, not body text)',
  },
  {
    utility: 'text-warning-text',
    shadcn: '--warning-text',
    a63: '--a63-text-warning',
    meaning: 'Warning text on the page, a card or the muted fill (4.5:1)',
  },
] as const
