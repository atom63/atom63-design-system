# @atom63/demo-recorder

## 0.1.0-beta.8

### Minor Changes

- [#799](https://github.com/atom63/atom63-design-system/pull/799) [`c7752bc`](https://github.com/atom63/atom63-design-system/commit/c7752bc9012903ba7649e8d5836772fdd2884b7f) Thanks [@atom63](https://github.com/atom63)! - The cursor is now a brand-blue arrow with a name tag (`cursorLabel`, default `'YZ'`, `false` for none). The page plays 4x slower while filming (`slowmo`) and videos are 60 fps, so page motion is no longer choppy.

## 0.1.0-beta.7

### Minor Changes

- [#795](https://github.com/atom63/atom63-design-system/pull/795) [`33d90e4`](https://github.com/atom63/atom63-design-system/commit/33d90e4e2a2cd6fc2f43c1d4307e7c6a93d0e661) Thanks [@atom63](https://github.com/atom63)! - `d.annotate(target, text)` points at a piece of UI: a dot on the target, a straight leader line and a bubble with the words, drawn in the page so they stay aligned at any zoom, sized for the shot, and counted in the reading-time warning and the `.srt`.

## 0.1.0-beta.6

### Patch Changes

- [#772](https://github.com/atom63/atom63-design-system/pull/772) [`508357e`](https://github.com/atom63/atom63-design-system/commit/508357e4632bbaed49e65edc5d9c3956b7ed8770) Thanks [@atom63](https://github.com/atom63)! - Push-ins are sharp: frames are rendered at the scale each shot needs (the output width over the viewport, times the camera's zoom, 3x at most) instead of coming from the screencast, which gave CSS-pixel frames whatever the device scale factor, so a zoomed shot was upscaled. Wide shots get sharper too.

## 0.1.0-beta.5

### Minor Changes

- [#770](https://github.com/atom63/atom63-design-system/pull/770) [`99c1549`](https://github.com/atom63/atom63-design-system/commit/99c1549936e500abdafd50afb1f3571595827673) Thanks [@atom63](https://github.com/atom63)! - Caption cards: `d.caption()` now draws in a band under the video by default, in the stage colour, so no UI is covered (`captions: { place: 'overlay' }` keeps the lower third; the `spec` style still uses it). Comparison scenes take `captions: { intro, before, after, end }`. A card longer than two lines is an error, a card shown for less time than it takes to read is warned about, and every captioned video also gets an `.srt` of its cards.

## 0.1.0-beta.4

### Patch Changes

- [#734](https://github.com/atom63/atom63-design-system/pull/734) [`07a42d9`](https://github.com/atom63/atom63-design-system/commit/07a42d9f58379df68084db4eca4a0ad252c39a78) Thanks [@atom63](https://github.com/atom63)! - `click` and `reveal` no longer wheel for seconds before clicking a control near the bottom of a short panel. The edge margin now follows the viewport's height (a sixth of it, at most 150px), and `reveal` stops as soon as a wheel moves nothing, as on a page or panel that cannot scroll.

## 0.1.0-beta.3

### Patch Changes

- [#716](https://github.com/atom63/atom63-design-system/pull/716) [`9e45110`](https://github.com/atom63/atom63-design-system/commit/9e4511074487d79a76d53b15e9d20b49d5437cb1) Thanks [@atom63](https://github.com/atom63)! - Scenes can set where the cursor rests when filming starts (`cursor: { x, y }`), so the first move is short.

- [#712](https://github.com/atom63/atom63-design-system/pull/712) [`e554bcc`](https://github.com/atom63/atom63-design-system/commit/e554bcc0fed21558173ec3840e126c2d85e690bd) Thanks [@atom63](https://github.com/atom63)! - The video ends where the scene ends: the encode is capped at the computed length, since ffmpeg 9 held the concat list's repeated last frame for a second full duration (a 20 s scene came out 29.9 s, frozen for the last 10).

## 0.1.0-beta.2

### Minor Changes

- [#709](https://github.com/atom63/atom63-design-system/pull/709) [`1278957`](https://github.com/atom63/atom63-design-system/commit/1278957aeff852fa66468d3ae9f94684e1a49297) Thanks [@atom63](https://github.com/atom63)! - Add comparison scenes: before/after videos with two panels side by side. A scene with `before` and `after`
  setups records its one `run` script on each version of the UI and composites them on a stage with a headline
  (plain or a mono command line), a label under each panel (a Before/After pill, or a ✕/✓ verdict) and an
  optional code card. `mode: 'together'` plays both at once; `'sequential'` plays before, then after. Join
  several with `--reel` as chapters. See SOP section 5.
  
  Every transition is eased on the `motion` token: the frame fades in while the panels rise, the sequential
  mode's spotlight fades the side that is not playing, and the video fades back to the stage at the end, so
  `--reel` chapters dip through it instead of cutting.

### Patch Changes

- [#710](https://github.com/atom63/atom63-design-system/pull/710) [`af38e1f`](https://github.com/atom63/atom63-design-system/commit/af38e1f7024d6d5b5184cd803e1d4d08d2b7b4fc) Thanks [@atom63](https://github.com/atom63)! - Encode on current ffmpeg: the filtergraph file is passed as `-/filter_complex` where ffmpeg no longer has `-filter_complex_script` (ffmpeg 9.1 here), and as `-filter_complex_script` where it does.

- [#696](https://github.com/atom63/atom63-design-system/pull/696) [`f36f471`](https://github.com/atom63/atom63-design-system/commit/f36f4714045a73b1d0ae7532fd96676a7d3252c0) Thanks [@atom63](https://github.com/atom63)! - Publish `@atom63/demo-recorder` to npm on the `beta` tag, so projects install it with
  `npm i -D --save-exact @atom63/demo-recorder@beta` and bump it to pick up changes, instead of pinning the
  retired atom63/demo-recorder mirror by commit.

## 0.1.0-beta.1

### Minor Changes

- [#522](https://github.com/atom63/atom63-design-system/pull/522) [`e6dd27a`](https://github.com/atom63/atom63-design-system/commit/e6dd27a5a5aeba834df54b7e5c61342de268069a) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/demo-recorder`: scripted UI demo videos for any web project. Playwright drives the real UI, a fake cursor shows every move, one standard camera move (a motion token's curve and length) pushes in, and ffmpeg writes the MP4. A `demo-recorder` CLI reads a per-project `demo.config.ts`; `init` adds a config, a scene and the Claude skill to a project; `verifyMotion` keeps the motion rule in CI. Moved here from atom63/demo-recorder, which atom63/atom63-tools uses.
