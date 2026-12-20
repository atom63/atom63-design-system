---
'@atom63/mdx': patch
'@atom63/design': patch
---

ResourceList's frame no longer paints its own shadow: the literal faint inset edge and 10px drop are gone, and the frame keeps Frame's tray and resting surface shadow (elevation 1) like every other framed MDX block, so each theme shows its signature edge (Aqua's gel shadow, Retro's bevel). A favicon that fails to load now gives its place to the fallback tile instead of being hidden, so the name and note stay in the text column and the row hairline lines up with them; an image that failed before hydration is caught on mount.
