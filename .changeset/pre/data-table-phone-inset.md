---
'@atom63/create': patch
---

The data-table-section block puts custom phone rows (`renderPhoneRow`) in an inset `ItemGroup`. The design system squares and divides those rows, so the list-page template's `Item` no longer needs `className="rounded-none"`. On a phone the invoice list now reads as one inset card with hairlines between rows, and the selected row carries `aria-current` as well as `data-selected`. Phone rows built from the columns keep their list.
