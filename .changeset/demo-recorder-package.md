---
'@atom63/demo-recorder': minor
---

Add `@atom63/demo-recorder`: scripted UI demo videos for any web project. Playwright drives the real UI, a fake cursor shows every move, one standard camera move (a motion token's curve and length) pushes in, and ffmpeg writes the MP4. A `demo-recorder` CLI reads a per-project `demo.config.ts`; `init` adds a config, a scene and the Claude skill to a project; `verifyMotion` keeps the motion rule in CI. Moved here from atom63/demo-recorder, which atom63/atom63-tools uses.
