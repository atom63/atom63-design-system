# @atom63/ui-foundation

Platform-neutral TypeScript contracts for people who write a renderer of the Atom63 design system.
It describes each component's variants, sizes, states, slots and token slots, the accessibility
patterns they follow, and the personalization axes. It renders nothing: to build an app, start with
[`@atom63/ui-react`](https://www.npmjs.com/package/@atom63/ui-react).

## Install

```sh
pnpm add @atom63/ui-foundation
```

There is one entry point, with no provider, setup, DOM or CSS.

## Read a contract

Each component has one contract, and every list it declares is a field of that contract.

```ts
import { buttonContract, type ButtonVariant } from '@atom63/ui-foundation'

const variant: ButtonVariant = buttonContract.defaultVariant

for (const size of buttonContract.sizes) {
  // Draw the button at every size the system promises.
}
```

For a type the package does not name, index the contract: `(typeof buttonContract.states)[number]`.

## What the root exports

- `<component>Contract` for every component.
- The value types that the props of a published package use, such as `ButtonVariant`.
- The environment: `themes`, `modes`, `brands` and the other axes, `personalizationAxes`,
  `defaultUIEnvironment` and `UIEnvironment`.
- `getA11yPattern` and the types of an accessibility pattern.
- `crossRendererContracts` and `getCrossRendererContract`, the contracts every renderer is held to.

`scripts/design-system/lib/foundation-root.test.mjs` keeps the list to these.

The contracts are generated from the component specs in
[`packages/design`](https://github.com/atom63/atom63-design-system/tree/main/packages/design); each
one's `maturity` says whether it is stable or a preview.
