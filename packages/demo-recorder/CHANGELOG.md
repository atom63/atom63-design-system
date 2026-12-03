# @atom63/demo-recorder

## 0.1.0-beta.1

### Minor Changes

- [#522](https://github.com/atom63/atom63-design-system/pull/522) [`e6dd27a`](https://github.com/atom63/atom63-design-system/commit/e6dd27a5a5aeba834df54b7e5c61342de268069a) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/demo-recorder`: scripted UI demo videos for any web project. Playwright drives the real UI, a fake cursor shows every move, one standard camera move (a motion token's curve and length) pushes in, and ffmpeg writes the MP4. A `demo-recorder` CLI reads a per-project `demo.config.ts`; `init` adds a config, a scene and the Claude skill to a project; `verifyMotion` keeps the motion rule in CI. Moved here from atom63/demo-recorder, which atom63/atom63-tools uses.
