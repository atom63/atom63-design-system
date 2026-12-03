---
'@atom63/ui-react': minor
---

Every built-in icon in Select, DropdownMenu, ContextMenu, Menubar, Pagination, Carousel and CopyButton can now be replaced. A part that draws one icon takes `icon` (`SelectTrigger`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`, `CarouselPrevious`, `CarouselNext`, the menu `SubTrigger`s, `CopyButton`); the check on a selected or checked item is `indicatorIcon` (`SelectItem`, the menu `CheckboxItem` and `RadioItem`s); `SelectPopup` takes `scrollUpIcon` and `scrollDownIcon`. New prop types: `SelectItemProps`, `CarouselPreviousProps`, `CarouselNextProps`, and `CheckboxItemProps` and `RadioItemProps` for DropdownMenu and ContextMenu.
