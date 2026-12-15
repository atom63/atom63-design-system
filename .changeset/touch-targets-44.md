---
'@atom63/ui-react': patch
---

Every control answers a 44 × 44 press on touch while drawing at its design-language size: Tabs,
Menubar, NavigationMenu, Calendar, Carousel, ChatSteps, PageTitle's back link, HoverCard's trigger,
Sidebar rows and the OTP field gain a touch hit area; ButtonGroup members, Marquee and Sidebar rows
clip only along their run; Collapsible clips only while its height animates; InputGroup and
Autocomplete move focus to the field from a press on their box. Tabs and Menubar now scroll in a
wrapper (`data-slot="tabs-scroller"`, `"menubar-scroller"`) so the bar itself does not clip, which
also shows the Tabs underline bar at its full 2px.
