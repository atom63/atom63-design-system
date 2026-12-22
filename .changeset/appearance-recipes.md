---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Draw the appearance panel, its controls and AppearanceMenu from recipes, and finish the single-source burn-down: no component look is left outside `packages/design`.

- New specs and recipes: `appearance-panel` (sections, headers and the preview cards), `visual-choice-control`, `swatch-token-control` and `appearance-menu`; ProgressiveBlur gains a recipe (it sits on the raised layer) and Toaster draws its status glyph at 16px from its recipe.
- AppearanceMenu composes the Frame header, title, description and footer and the Kbd component, sits on the overlay surface and shadow (it drew a translucent page fill under two stacked backdrop blurs over an opaque tray), and enters from CSS on `data-state` in the overlay motion instead of an inline style.
- Spacing follows the hierarchy: sections a group step apart, each header an item step over its control (was 10px), cards a tight step between preview and name (was 6px), swatches an item step apart (was 10px); the flyout sits a group step from the screen edges on a phone (was 12px).
- VisualChoiceControl lays its cards in the three or four columns its `columns` prop asks for (both used to auto-fit, so the prop did nothing and a phone could wrap the four themes 3 + 1); hover on a card and a swatch is gated on `(hover: hover)`; the cards no longer lift and cast a shadow under the pointer (one boundary per element).
- The font and radius previews draw from recipe axes instead of inline styles; the mode preview drops its drop shadow beside its outline.
