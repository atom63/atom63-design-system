---
'@atom63/ui-react': patch
---

A disabled `NavigationMenuTrigger` is drawn at half strength and ignores the pointer: its stylesheet waited for an
attribute the trigger never gets. A navigation list too narrow for its entries scrolls from the first one instead of
cutting it off. The command palette opens by the height of the box it is mounted in (`--a63-viewport-height`), like
Dialog and Sheet, not always by the window's.
