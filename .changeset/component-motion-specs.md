---
'@atom63/ui-foundation': patch
---

The cross-renderer contracts of Accordion, AlertDialog, Badge, Calendar, Card, Carousel, Dialog, DropdownMenu, Input, Item, LoadMoreTrigger, PageTitle, Progress, Radio, SearchField, SegmentedControl, Select, Slider, Switch, TabBar, Tabs, Textarea and Toggle now describe their main motion (kind, duration, easing, direction and reduced motion), generated from the component specs in `packages/design` (ADR 0010 Phase 5). Toaster's motion now names what Sonner draws (400ms `ease`, rising into place, static under reduced motion) instead of a `motion-standard` token that does not exist.
