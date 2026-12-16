---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

Autocomplete's field is now drawn from a recipe. The recipe holds the field in each size and its
hover, focus, invalid and disabled states, the placeholder, the start icon, the clear and trigger
buttons, and the list's empty and status copy. The popup's plate and rows still come from Menu.
The contract now lists the field's `focus-visible` state. Each part keeps the weight of one class,
so a caller's class on a part still overrides it, and no computed style changes, in Autocomplete
or in Combobox, which shares the field's buttons.
