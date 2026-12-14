# demo-recorder

Scripted UI demo videos for any web project. Playwright drives the real UI, a fake cursor shows every move,
one standard camera move pushes in on what changes, and ffmpeg writes a sharp H.264 MP4 with a cover. The
same code re-records every video after a UI change.

- **[SOP.md](./SOP.md)**: the procedure and the rules (start here, people and agents alike).
- **[skills/record-ui-demo/SKILL.md](./skills/record-ui-demo/SKILL.md)**: the Claude Code skill; `init` copies
  it into a project's `.claude/skills/`.
- **[examples/basic](./examples/basic)**: a one-file app and a scene that uses every feature.

## Quick start

Install it from npm (it is in beta, on the `beta` tag):

```bash
npm i -D --save-exact @atom63/demo-recorder@beta playwright tsx
```

```bash
npx demo-recorder init                       # demo.config.ts, demo/scenes.ts, the Claude skill
npx demo-recorder --preview first-feature    # demos/preview/first-feature.mp4
npx demo-recorder sheet demos/preview/first-feature.mp4
npx demo-recorder                            # every scene, final quality, demos/<scene>.mp4
```

Needs Node 20+, ffmpeg on PATH and a Chromium (Playwright's own, or `CHROMIUM_PATH`).

## A scene

```ts
import type { Scene } from '@atom63/demo-recorder'

export const scenes: Scene[] = [{
  id: 'rings',
  title: 'Rings',
  async setup(page, baseUrl) {            // not filmed
    await page.goto(baseUrl)
    await page.waitForSelector('canvas')
  },
  async run(d) {                          // filmed
    await d.hold(500)
    await d.focus(d.page.locator('#word'), 1.8)          // cause: push in on the control
    await d.type(d.page.locator('#word'), 'loop', 140)
    await d.frame(['canvas', { at: 'aside', axis: 'x' }]) // effect: control + result in one shot
    await d.drag(d.slider('Rings'), [1, 0.15, 0.8])      // a structural setting, end to end
    await d.click(d.page.getByRole('button', { name: 'Play' }))
    d.wide()
    await d.hold(2500)                                   // end on motion
  },
}]
```

## What makes it different

- **Drags show.** The cursor follows the real mouse, so slider drags, wheel scrolls and typing are filmed as
  they happen (trace-to-video tools only jump between clicks).
- **One camera move.** Every zoom and pan is point to point on one curve and one length from a motion token,
  with zoom and pan as one motion, rendered sub-pixel by ffmpeg. `verifyMotion` keeps it that way in CI.
- **Slow apps play at true speed.** Render stalls are cut; `hold()` and `animate()` keep their timing.
- **Smooth page motion.** The page plays 4x slower while filming (`slowmo`), so transitions are caught at about
  60 fps even though each sharp screenshot takes ~60 ms; the video is 60 fps.
- **Before / after.** A comparison scene records one input on two versions of the UI and lays them side by
  side with a headline and labels, played together or one after the other (SOP section 5).
- **Caption cards.** One line per beat in a band under the video, so it reads with the sound off, plus an
  `.srt` of the same cards (SOP section 3).
- **Styles.** The default 16:10 workbench cut, an optional square spec cut with captions and spec marks, or
  your own.

## Use it from a project

`demo.config.ts` is the only contract:

```ts
import { defineConfig } from '@atom63/demo-recorder'
import { MOTION } from './src/motion/tokens'   // optional: the app's own motion token
import { scenes } from './demo/scenes'

export default defineConfig({
  scenes,
  server: 'http://localhost:5173',             // or async () => ({ url, close })
  motion: MOTION.camera,                       // { ease: CurveToken, seconds }
  sceneFiles: ['demo/scenes.ts'],
})
```

Pin an exact version so re-records are reproducible, and bump it to pick up changes.

## Developing

The package lives in the Atom63 design system monorepo (`packages/demo-recorder`) and is released with the
other `@atom63/*` packages: every change carries a changeset. The standalone atom63/demo-recorder repository is
a retired mirror; do not change it.

```bash
pnpm --filter @atom63/demo-recorder typecheck
pnpm --filter @atom63/demo-recorder test        # the motion rule on the default token and the example
CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @atom63/demo-recorder example
```

Improve the recorder here, not in a project's copy; add a changeset, then bump the projects that use it.
Users: atom63/atom63-tools (Axis Studio).
