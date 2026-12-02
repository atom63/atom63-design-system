---
'@atom63/ui-react': patch
'@atom63/mdx': patch
---

SidebarNavTree rows keep their own `--a63-control-font-size-sm` instead of the Sidebar size ramp's xs font, so a phone scope sets them at body size (17px) to match their 44px touch rows; desktop stays 12px. LayerStack lays out by its own width (container queries) instead of the viewport, so it no longer breaks one word per line in a reading column beside a sidebar.
