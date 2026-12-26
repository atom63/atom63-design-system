---
'@atom63/ui-react': minor
'@atom63/design': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
'@atom63/mdx': patch
'@atom63/inform': patch
---

Each part has one name. Eleven parts were exported twice; the names that match the rest of the system (`PopoverContent`, `DrawerOverlay`) and shadcn/ui stay, and the others are gone. They were the same functions, so renaming is the whole migration, and it works on the version you have:

- `DialogPopup`, `AlertDialogPopup`, `SheetPopup`, `SelectPopup` and `TooltipPopup` are `DialogContent`, `AlertDialogContent`, `SheetContent`, `SelectContent` and `TooltipContent`.
- `DialogBackdrop`, `AlertDialogBackdrop` and `SheetBackdrop` are `DialogOverlay`, `AlertDialogOverlay` and `SheetOverlay`.
- `TabsTab` is `TabsTrigger`, `TabsPanel` is `TabsContent` and `Radio` is `RadioGroupItem`.

CSS classes and `data-slot` values have not changed.
