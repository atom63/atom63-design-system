import { describe, it } from 'node:test'

import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'

import plugin from '../index.mjs'
import { createNoDeprecatedValue } from './no-deprecated-value.mjs'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
})
const run = (name, tests) => tester.run(name, plugin.rules[name], tests)
const ui =
  "import { AlertDialogAction, AlertDialogCancel, AlertDialogContent, Button, Card, Dialog, DialogContent, Tabs, TabsList } from '@atom63/ui-react'\n"

run('no-raw-control', {
  valid: [
    { code: `${ui}export const A = () => <Button>Save</Button>` },
    { code: "export const A = () => <Button render={<a href='/docs' />}>Docs</Button>" },
    { code: 'export const A = () => <form><div /></form>' },
    { code: 'export const A = ({ children, ...props }) => <a {...props}>{children}</a>' },
  ],
  invalid: [
    {
      code: "export const A = (props) => <a {...props} className='underline' />",
      errors: [{ messageId: 'finding', line: 1 }],
    },
    {
      code: "export const A = () => (\n  <div>\n    <button type='submit'>Save</button>\n  </div>\n)",
      errors: [
        {
          messageId: 'finding',
          line: 3,
          data: { element: '<button>', replacement: 'Button', tag: 'button' },
        },
      ],
    },
    {
      code: "export const A = () => <input value='' />",
      errors: [{ messageId: 'finding', line: 1 }],
    },
  ],
})

run('no-component-override', {
  valid: [
    { code: `${ui}export const A = () => <Card className="mt-4 flex gap-2" />` },
    { code: 'export const A = () => <div className="rounded-lg bg-surface-raised" />' },
    {
      code: 'import { Atom63Theme } from \'@atom63/ui-react\'\nexport const A = () => <Atom63Theme className="bg-background text-foreground" />',
    },
  ],
  invalid: [
    {
      code: `${ui}export const A = () => <Card className="mt-4 rounded-full" />`,
      errors: [
        {
          messageId: 'finding',
          line: 2,
          data: { component: 'Card', utility: 'rounded-full', slug: 'card' },
        },
      ],
    },
  ],
})

run('no-reach-in-selector', {
  valid: [
    { code: 'export const A = () => <div className="hover:underline" />' },
    {
      code: 'export const A = () => <li className="data-[selected]:bg-[var(--a63-selected-background)] aria-[current=page]:font-medium group-data-[open]:block" />',
    },
  ],
  invalid: [
    {
      code: 'export const A = () => <div className="[&_svg]:size-4" />',
      errors: [{ messageId: 'finding', data: { token: '[&_svg]:size-4' } }],
    },
    {
      code: 'export const A = () => <div className="md:has-[svg]:p-2" />',
      errors: [{ messageId: 'finding', data: { token: 'md:has-[svg]:p-2' } }],
    },
  ],
})

run('no-raw-value', {
  valid: [
    { code: 'export const A = () => <div className="p-3 w-[var(--a63-space-4)]" />' },
    {
      code: 'export const A = () => <div className="grid-cols-[auto_minmax(0,1fr)] aspect-[4/3]" />',
    },
    { code: 'export const A = () => <div className="transition-[flex-grow]" />' },
  ],
  invalid: [
    {
      code: 'export const A = () => <div className="p-[12px]" />',
      errors: [{ messageId: 'finding', data: { token: 'p-[12px]' } }],
    },
    {
      code: 'export const A = () => <div className="transition-[width_200ms]" />',
      errors: [{ messageId: 'finding', data: { token: 'transition-[width_200ms]' } }],
    },
    {
      code: 'export const A = () => <div className="grid-cols-[12rem_1fr]" />',
      errors: [{ messageId: 'finding', data: { token: 'grid-cols-[12rem_1fr]' } }],
    },
  ],
})

run('no-inline-style', {
  valid: [{ code: 'export const A = () => <div className="p-3" />' }],
  invalid: [
    {
      code: 'export const A = () => <div style={{ padding: 12 }} />',
      errors: [{ messageId: 'finding' }],
    },
  ],
})

run('raw-color', {
  valid: [{ code: "export const c = 'text-fg-primary'" }],
  invalid: [{ code: "export const c = 'text-gray-900'", errors: [{ messageId: 'finding' }] }],
})

run('physical-properties', {
  valid: [{ code: "export const c = 'ps-4 text-start'" }],
  invalid: [{ code: "export const c = 'pl-4'", errors: [{ messageId: 'finding' }] }],
})

run('grid-columns', {
  valid: [{ code: "export const c = 'grid grid-cols-1 gap-4 md:grid-cols-2'" }],
  invalid: [
    { code: "export const c = 'grid gap-4 md:grid-cols-2'", errors: [{ messageId: 'finding' }] },
  ],
})

run('native-scroll', {
  valid: [
    { code: "export const c = 'scrollbar-none overflow-x-auto'" },
    { code: "export const c = 'overflow-hidden'" },
  ],
  invalid: [{ code: "export const c = 'h-64 overflow-auto'", errors: [{ messageId: 'finding' }] }],
})

run('focus-visible', {
  valid: [{ code: "export const c = 'focus-visible:outline-2'" }],
  invalid: [{ code: "export const c = 'focus:outline-2'", errors: [{ messageId: 'finding' }] }],
})

run('mode-branch', {
  valid: [{ code: "export const theme = { dark: 'x' }" }],
  invalid: [
    { code: "export const c = 'dark:bg-surface-page'", errors: [{ messageId: 'finding' }] },
  ],
})

run('unknown-token', {
  valid: [
    { code: "export const c = 'bg-(--a63-surface-page)'" },
    // AppView sets it on its root at runtime (#697).
    { code: "export const c = 'sticky top-(--a63-app-view-top-bar-size)'" },
  ],
  invalid: [
    {
      code: "export const c = 'bg-(--a63-surface-pagee)'",
      errors: [{ messageId: 'finding', data: { match: '--a63-surface-pagee' } }],
    },
  ],
})

run('internal-token', {
  valid: [
    { code: "export const c = 'bg-(--a63-surface-page)'" },
    // Read-only public since #785: a recessed well of a consumer's own.
    { code: "export const c = 'shadow-(--a63-surface-inner-shadow)'" },
  ],
  invalid: [
    {
      code: "export const c = 'border-(--a63-trigger-border-width)'",
      output: "export const c = 'border-(--a63-control-border-width)'",
      errors: [{ messageId: 'finding' }],
    },
    {
      code: "export const c = 'shadow-(--a63-control-shadow-tint)'",
      errors: [{ messageId: 'finding' }],
    },
    {
      code: "export const c = 'shadow-(--a63-overlay-shadow)'",
      output: "export const c = 'shadow-(--a63-elevation-3)'",
      errors: [{ messageId: 'finding' }],
    },
    {
      /* A write is not fixed: setting the public token would reach every reader. */
      code: "export const s = { '--a63-overlay-shadow': 'none' }",
      errors: [{ messageId: 'finding' }],
    },
  ],
})

run('internal-primitive', {
  valid: [{ code: "export const c = 'bg-danger text-(--a63-text-primary)'" }],
  invalid: [
    {
      // In-component sibling order: a plain z-10, not a public layer (#702).
      code: "export const c = 'relative z-[var(--z-layer-base)]'",
      errors: [
        {
          messageId: 'finding',
          data: {
            match: '--z-layer-base',
            hint: ' Inside a component, order siblings with a plain `z-10` (`z-index: 10` in CSS), the same value; public layers are for stacking across components.',
          },
        },
      ],
    },
    {
      code: "export const c = 'bg-danger-500 z-(--z-layer-modal)'",
      output: "export const c = 'bg-danger-500 z-(--a63-layer-modal)'",
      errors: [{ messageId: 'finding' }, { messageId: 'finding' }],
    },
    {
      code: "export const c = 'duration-(--duration-333) z-(--z-layer-sticky) z-(--z-layer-sticky)'",
      output:
        "export const c = 'duration-(--duration-333) z-(--a63-layer-sticky) z-(--a63-layer-sticky)'",
      errors: [
        {
          messageId: 'finding',
          data: {
            match: '--duration-333',
            hint: ' The closest public choice is `--a63-motion-duration-normal`; its value differs, so check the result.',
          },
        },
        {
          messageId: 'finding',
          data: {
            match: '--z-layer-sticky',
            hint: ' Use `--a63-layer-sticky`, which has the same value.',
          },
        },
        { messageId: 'finding' },
      ],
    },
  ],
})

/* No contract lists a deprecated alias today, so the rule is tested over a map of its own. */
const noDeprecatedValue = createNoDeprecatedValue({
  AlertDialogContent: { variant: { destructive: 'error' } },
  DialogContent: { size: { default: 'md' } },
  TabsList: { size: { default: 'md' } },
})
tester.run('no-deprecated-value', noDeprecatedValue, {
  valid: [
    { code: `${ui}export const A = () => <DialogContent size="md" />` },
    { code: 'export const A = () => <DialogContent size="default" />' },
    // AlertDialogAction takes Button's variants; the popup's alias is not its own (#698).
    { code: `${ui}export const A = () => <AlertDialogAction variant="destructive" />` },
    { code: `${ui}export const A = () => <AlertDialogCancel size="default" />` },
  ],
  invalid: [
    {
      code: `${ui}export const A = () => <DialogContent size="default" />`,
      output: `${ui}export const A = () => <DialogContent size="md" />`,
      errors: [
        {
          messageId: 'finding',
          data: { prop: 'size', value: 'default', replacement: 'md', component: 'DialogContent' },
        },
      ],
    },
    {
      code: `${ui}export const A = () => <TabsList size={'default'} />`,
      output: `${ui}export const A = () => <TabsList size={'md'} />`,
      errors: [{ messageId: 'finding' }],
    },
    {
      code: `${ui}export const A = () => <AlertDialogContent variant="destructive" />`,
      output: `${ui}export const A = () => <AlertDialogContent variant="error" />`,
      errors: [{ messageId: 'finding' }],
    },
  ],
})

run('single-primary', {
  valid: [
    {
      code: `${ui}export const A = () => <><Button variant="primary" /><Button variant="outline" /></>`,
    },
  ],
  invalid: [
    {
      code: `${ui}export const A = () => <>\n<Button variant="primary" />\n<Button variant="primary" />\n</>`,
      errors: [{ messageId: 'finding', line: 4 }],
    },
  ],
})

run('ghost-needs-tone', {
  valid: [{ code: `${ui}export const A = () => <Button variant="ghost" tone="muted" />` }],
  invalid: [
    {
      code: `${ui}export const A = () => <Button variant="ghost" />`,
      errors: [{ messageId: 'finding' }],
    },
  ],
})

run('icon-button-label', {
  valid: [
    {
      code: `${ui}export const A = () => <Button size="icon-sm" aria-label="Close"><X /></Button>`,
    },
    {
      code: `${ui}export const A = () => <Button size="icon"><X /><span className="sr-only">Close</span></Button>`,
    },
    { code: `${ui}export const A = (p) => <Button size="icon" {...p}><X /></Button>` },
    { code: `${ui}export const A = ({ label }) => <Button size="icon">{label}</Button>` },
    { code: `${ui}export const A = () => <Button size="sm"><X /></Button>` },
    {
      code: `${ui}export const A = () => <Button size="icon-sm" render={<a aria-label="GitHub" href="/" />}><X /></Button>`,
    },
    { code: `export const A = () => <Button size="icon"><X /></Button>` },
  ],
  invalid: [
    {
      code: `${ui}export const A = () => <Button size="icon-sm"><X /></Button>`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
    {
      code: `${ui}export const A = () => <Button size="icon-sm" render={<a href="/" />}><X /></Button>`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
    {
      code: `import { Button as B } from '@atom63/ui-react'\nexport const A = () => <B size="icon" />`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
    {
      code: `import { CardMediaOverlayIconButton } from '@atom63/ui-react/card'\nexport const A = () => <CardMediaOverlayIconButton><X /></CardMediaOverlayIconButton>`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
  ],
})

run('complete-composition', {
  valid: [
    {
      code: `${ui}export const A = () => <DialogContent><DialogTitle>Rename</DialogTitle></DialogContent>`.replace(
        'DialogContent, Tabs',
        'DialogContent, DialogTitle, Tabs'
      ),
    },
    { code: `${ui}export const A = ({ children }) => <DialogContent>{children}</DialogContent>` },
    { code: `${ui}export const A = () => <DialogContent><MyHeader /></DialogContent>` },
    { code: `${ui}export const A = (p) => <DialogContent {...p} />` },
    { code: `export const A = () => <DialogContent><p>Hi</p></DialogContent>` },
    {
      code: `import { TabsList, TabsTrigger } from '@atom63/ui-react'\nexport const A = ({ tabs }) => <TabsList>{tabs.map(t => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList>`,
    },
  ],
  invalid: [
    {
      code: `${ui}export const A = () => <DialogContent>\n<p>Hi</p>\n</DialogContent>`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
    {
      code: `import { DialogContent as Content } from '@atom63/ui-react/dialog'\nexport const A = () => <Content><p>Hi</p></Content>`,
      errors: [{ messageId: 'finding', line: 2 }],
    },
    {
      code: `import { AccordionItem } from '@atom63/ui-react'\nexport const A = () => <AccordionItem value="a" />`,
      errors: [{ messageId: 'finding' }, { messageId: 'finding' }],
    },
  ],
})

run('part-within-root', {
  valid: [
    {
      code: `import { AlertDialogContent, AlertDialogHeader, AlertDialogTitle } from '@atom63/ui-react'\nexport const A = () => <AlertDialogContent><div><AlertDialogHeader><AlertDialogTitle>Clear?</AlertDialogTitle></AlertDialogHeader></div></AlertDialogContent>`,
    },
    {
      code: `import { AlertDialogContent, AlertDialogFooter } from '@atom63/ui-react'\nexport const A = () => <AlertDialogContent><AlertDialogFooter /></AlertDialogContent>`,
    },
    // Only DOM or your own components around it: it may be rendered inside the root elsewhere.
    {
      code: `import { CardHeader } from '@atom63/ui-react'\nexport const A = () => <div><CardHeader /></div>`,
    },
    {
      code: `import { CardHeader } from '@atom63/ui-react'\nexport const A = () => <MyCard><CardHeader /></MyCard>`,
    },
    // A popup that carries the root's class is the root.
    {
      code: `import { AlertDialogHeader } from '@atom63/ui-react'\nexport const A = () => <DialogPrimitive.Popup className={cn('a63-AlertDialog-popup', x)}><AlertDialogHeader /></DialogPrimitive.Popup>`,
    },
    // A sibling part of the same root may sit in the root elsewhere.
    {
      code: `import { ItemContent, ItemTitle } from '@atom63/ui-react'\nexport const A = () => <ItemContent><ItemTitle>Row</ItemTitle></ItemContent>`,
    },
    // Markup in `render` is rendered as the element, so its children are inside it.
    {
      code: `import { Button, CardTitle } from '@atom63/ui-react'\nexport const A = () => <Card><Button render={<CardTitle />} /></Card>`.replace(
        'Button, ',
        'Button, Card, '
      ),
    },
  ],
  invalid: [
    {
      code: `import { AlertDialogHeader, AlertDialogTitle, DialogPortal } from '@atom63/ui-react'\nexport const A = () => (\n  <DialogPortal>\n    <DialogPrimitive.Popup>\n      <AlertDialogHeader>\n        <AlertDialogTitle>Clear?</AlertDialogTitle>\n      </AlertDialogHeader>\n    </DialogPrimitive.Popup>\n  </DialogPortal>\n)`,
      errors: [
        {
          messageId: 'finding',
          line: 5,
          data: {
            part: 'AlertDialogHeader',
            within: 'AlertDialogContent',
            host: 'DialogPrimitive.Popup',
          },
        },
      ],
    },
    {
      code: `import { DialogContent, CardTitle as Title } from '@atom63/ui-react'\nexport const A = () => <DialogContent><Title /></DialogContent>`,
      errors: [
        {
          messageId: 'finding',
          data: { part: 'CardTitle', within: 'Card', host: 'DialogContent' },
        },
      ],
    },
  ],
})

describe('baseline', () => {
  tester.run('baseline', plugin.rules['raw-color'], {
    valid: [
      {
        code: "export const c = 'text-gray-900'",
        filename: 'src/legacy.tsx',
        options: [{ baseline: { 'src/legacy.tsx': 1 } }],
      },
    ],
    invalid: [
      {
        code: "export const c = 'text-gray-900 bg-red-500'",
        filename: 'src/legacy.tsx',
        options: [{ baseline: { 'src/legacy.tsx': 1 } }],
        errors: [{ messageId: 'finding' }, { messageId: 'finding' }],
      },
      {
        code: "export const c = 'text-fg-primary'",
        filename: 'src/legacy.tsx',
        options: [{ baseline: { 'src/legacy.tsx': 2 } }],
        errors: [
          {
            messageId: 'underBaseline',
            data: { file: 'src/legacy.tsx', count: '0', allowed: '2' },
          },
        ],
      },
    ],
  })
})
