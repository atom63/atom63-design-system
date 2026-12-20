---
'@atom63/design': patch
'@atom63/ui-react': patch
---

Sidebar's `--sidebar-*` aliases (the fill, text, plate, edge and ring a caller may set) now have their defaults in the Sidebar recipe (`aliases`), and the generated sidebar.css declares them on the scopes the binding names: the wrapper, each UIProvider or Atom63Theme scope inside it, and the phone sheet. These are the same declarations as before, so Sidebar renders the same. Its golden cells now carry its colours, so a native renderer can draw them.
