# Phone sizes, found on OS63 (2026-12-29)

OS63's phone version (atom63/os63#39) went live on YZ's tap 「上线」. YZ then left three comments on its screenshots:
「这个gap不太对？」 (Preview's title bar), 「menu的高度是对的嘛？」 (menu rows) and 「这里有slop」 (the corner of Finder's view
switcher). Two of the three came from this repository. YZ approved the beta and the OS63 launch together with a tap on
「发 beta 并上线」.

## Outcome

- #1103: `1rem` stays 16px when `<html>` carries the phone form factor, so menu rows are 44px (they were 46.75px). Menu
  rows have 12px beside their text. A tool on a macOS toolbar capsule sits 4px inside it with a concentric corner, and
  the title bar has 12px at both ends.
- Beta #1100: styles beta.58, ui-react beta.75, with #1099, #1101, #1102, #1103 and #1104. The yes is spent.
- atom63/os63#40: the beta, a zoom group as wide as its number, a Dock as wide as its icons, and sidebars that run on
  under the Dock.

## Gotchas

- `[data-a63-form-factor]` sets a font size for a phone subtree. On `<html>` that also changes `rem`, so every size in
  `rem` grew by 1/16. The rule skips `:root` now.
- A phone value declared in the environment contract lost to the component's own `:root` rule when both sit on `<html>`.
  Declare it in the component's contract, in a set after `:root` (`02-phone` in `menu.resolver.json`).
- Look at a touch size next to what surrounds it. Each tool was a correct 44px target, but it filled a 44px capsule edge
  to edge, so two curves showed side by side. The hit area can stay 44px while the drawn shape is smaller.
- `ScrollArea` takes no border, fill or radius in its `className` (`no-component-override`): put them on a box around it.
- `ScrollArea`'s content is as wide as it wants to be, so a `max-w-full` child no longer shrinks to the column.
- The full CI of a Version Packages pull request took 23 minutes this time; `docs-visual` alone took 22 (15 on #1103).

## Open

- Not checked: Safari on a real iPhone, a screen reader.
