---
'@atom63/ui-react': patch
'@atom63/styles': patch
---

Centre the pointer hit area of small controls right to left. Button, Checkbox, Radio, Switch,
Toggle, the Slider thumb, Badge, LoadMoreTrigger, the Dialog close button, toast buttons and the
Carousel dots grew their target with `inset: 50%` and a minimum width; right to left the browser
dropped `left`, so the target slid off the control (an icon button answered beside itself) and the
Carousel dot was drawn off centre. They now centre from `inset: 50% auto auto 50%`.

The `hit-area` utility in `@atom63/styles` centres its target the same way.
