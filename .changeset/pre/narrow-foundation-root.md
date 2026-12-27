---
'@atom63/ui-foundation': minor
'@atom63/design': patch
---

The root now exports one value per component, its contract, instead of every list the contract is made of. Read a list from the contract: `buttonVariants` is `buttonContract.variants`, `dialogSizes` is `dialogContract.sizes`. The types a published package's props use (`ButtonVariant`, `DialogSize`) stay; for another, index the contract: `(typeof buttonContract.states)[number]`. The interfaces of the contracts (`ButtonContract`) are gone too: `typeof buttonContract`. The environment lists (`themes`, `modes`, `brands`), `getA11yPattern` and the cross-renderer contracts have not moved; the single patterns (`tabsPattern`) are read with `getA11yPattern`. `buttonContract` gains `sizes`, and `badgeContract` gains `paletteVariants`, `semanticVariants` and `solidVariants`.
