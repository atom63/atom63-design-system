---
'@atom63/eslint-plugin': patch
---

`no-reach-in-selector` no longer reports state variants with a bracketed value, such as `data-[selected]:`, `aria-[current=page]:` and `group-data-[open]:`. They read the element's own attributes or an ancestor's state rather than reaching into other markup. Arbitrary variants (`[&_svg]:`) and `has-[…]:` are still reported, and a paint utility on a design-system component is still a `no-component-override` finding whatever its variant.
