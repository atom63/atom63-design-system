# 2026-12-23 · demo-recorder leaves the design system for evertake

`@atom63/demo-recorder` became its own project, `evertake` (atom63/evertake, npm `evertake`), on 2026-12-17. This run
moved the projects that used the old package to the new one and removed it from this repository.

## Outcome

- `evertake@0.1.0-beta.0` published to npm by YZ on 2026-12-22 (atom63/evertake#2).
- Consumers moved: atom63-tools#129, atom63-learn#78 (its five clips re-recorded), and atom63-creative's
  toast-action-tip stage, whose files are outside git on the Mac mini.
- This repository: `packages/demo-recorder`, its CI step, its release entries and its changesets removed.

## YZ's decisions

- On publishing the beta before the 2027-01-12 launch: "现在发 beta", then "我 的意思就是可以发npm".
- On publishing evertake, moving the three projects, then retiring the old package: "帮我去做吧".
- On merging the four pull requests: "你帮我处理".

## Gotchas

- **Removing a published package breaks `changeset version` in pre mode.** The changesets kept in `.changeset/pre/`
  still name the package and the command throws, so the next release would have failed. Delete the changesets that name
  only that package, and run `changeset version` in a scratch worktree to check that the bumps match `main`'s.
- evertake frames the page in a window and draws a neutral cursor by default. The Atom63 look is `frame: 'none'`,
  `cursorColor: '#2C7FFF'` and `cursorLabel: 'YZ'` in `demo.config.ts`.

## Open

- YZ deprecates `@atom63/demo-recorder` on npm from the Mac mini. Published versions stay installable.
- The trusted publisher on npm for `@atom63/demo-recorder` can be removed.
