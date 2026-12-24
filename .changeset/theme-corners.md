---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/create': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

Retro and Terminal are square by default, and a radius the user picks still wins.

- The radius axis takes a new value, `theme`, which is the default and keeps the theme's own corners. A theme sets
  where it starts with `--a63-radius-default` (0 in Retro and Terminal; Modern and Aqua look as before). `none`,
  `subtle`, `default` and `round` are the user's choice and win over the theme. `AppearancePanel` offers "Theme"
  first and names `default` "Normal".
- **Set `radius: 'theme'` in your `defaultState`.** The personalization controller then reads a `default` radius
  stored before that as `theme`; until then it works as before. An app with a store of its own does that once in its own migration.
- `--a63-radius-default` is public: set it in a theme of your own instead of `--radius-multiplier`, which every
  `data-a63-theme` scope now sets.
- Avatars and the flush menu rows follow a square theme too, not only `data-a63-radius="none"`.
- Retro: rating stars are yellow with a black outline, and an outline Item, the chat attachment and the chat approval
  are etched like a Windows group box (`--a63-outline-shadow`, `--a63-rating-on-color`, `--a63-rating-on-background`).
