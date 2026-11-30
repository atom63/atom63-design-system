import { describe, it } from 'node:test'

import { RuleTester } from 'eslint'

import plugin from '../index.mjs'

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
})

ruleTester.run('no-raw-control', plugin.rules['no-raw-control'], {
  valid: [
    {
      code: "import { Button } from '@atom63/ui-react'\nexport const A = () => <Button>Save</Button>",
    },
    { code: "export const A = () => <Button render={<a href='/docs' />}>Docs</Button>" },
    { code: 'export const A = () => <form><div /></form>' },
  ],
  invalid: [
    {
      code: "export const A = () => (\n  <div>\n    <button type='submit'>Save</button>\n  </div>\n)",
      errors: [
        {
          messageId: 'rawControl',
          line: 3,
          data: { element: '<button>', replacement: 'Button', tag: 'button' },
        },
      ],
    },
    {
      code: "export const A = () => <input value='' />",
      errors: [{ messageId: 'rawControl', line: 1 }],
    },
  ],
})
