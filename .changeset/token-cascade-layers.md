---
'@atom63/styles': minor
---

Put every token, contract and theme declaration in a cascade layer: tokens and contracts in `a63.tokens`, themes in `a63.themes`, after Tailwind's layers (`@layer theme, base, components, utilities, a63.tokens, a63.themes;`, stated at the top of every generated token file). A consumer's own unlayered override, such as `:root { --a63-action-primary: … }` or `[data-a63-theme='mine'] { … }`, now wins in every mode and theme whatever the load order. No computed token value changes. **Migration:** an override written inside a cascade layer of your own (for example `@layer base { :root { --a63-… } }`) now loses to Atom63's value; move it out of the layer.
