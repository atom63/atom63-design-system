---
'@atom63/design': patch
'@atom63/mdx': patch
'@atom63/styles': patch
'@atom63/ui-react': patch
---

- **No hover colour stays after a tap.** On a touchscreen a tap leaves `:hover` on what it touched, so a tapped control kept its hover colour until the next tap. The hover of every component now needs a pointer that can hover, as `Button` and the hover plate already did: `ButtonGroup`, `Calendar`, `Carousel`, `ChatSources`, `ChatSteps`, `ConnectedPanel`, `DestinationLink`, `Input`, `MediaLightbox`, `ScrollArea`, `Sidebar`, `SidebarNavTree`, `Switch`, `TabBar`, `Table`, `Textarea`, `Toast`, `Toggle`, `ToggleGroup`, MDX prose links and tables, and the Windows caption and taskbar buttons. `TextTicker` and `Marquee` still answer a tap, which is how a finger runs or pauses them. `Calendar`, `Carousel`, `MediaLightbox`, `TabBar`, `Toggle` and `ToggleGroup` show that colour while the finger is down. With a mouse nothing changes.
