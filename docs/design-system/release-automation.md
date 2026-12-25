# Release automation

Status: automated. A push to `main` opens a Version Packages pull request; merging it publishes to the npm `beta` tag through trusted publishing.

## Goals

- Avoid local long-lived npm publish tokens for future beta/stable releases.
- Publish from GitHub Actions with npm provenance/OIDC.
- Keep one human decision per release: merging the Version Packages pull request.
- Prevent accidental republish when all package versions already exist on npm.

## Workflow

```txt
.github/workflows/release-beta.yml
```

It runs on every push to `main` and on `workflow_dispatch`:

1. `detect` counts pending changesets (`.changeset/*.md`) and first-wave package versions that are not on npm yet.
2. `version-pr` runs on a push with pending changesets. It runs `pnpm release:version` (`changeset version` plus the audit regenerations the version bump requires), force-pushes the result to `changeset-release/main`, and opens or updates the **chore: version packages** pull request as a draft. While it is a draft, CI runs only `checks` and `packages` on it and reports `ci-status (draft)`, so it cannot merge. **To release, mark it ready for review**: that starts the full run (every job, Firefox and WebKit, the whole contrast domain), and `ci-status` passing lets it merge. A later merge to `main` rewrites it and turns it back into a draft.
3. `preflight` runs when there are unpublished versions (or on `workflow_dispatch`): it checks prerelease mode, then that CI passed on the files this commit holds (`scripts/design-system/release-preflight.mjs`). A merged Version Packages pull request that was up to date has the same git tree as its head, which its own full CI run already tested, so that run counts and the publish starts at once. If the trees differ, or that CI did not pass, it waits for `ci-full` on the commit itself: the check a run reports when it left no job out and all of them passed. A `ci-full` that failed on the commit always stops the release. Before a manual publish from a later commit, run the CI workflow on `main` by hand (`workflow_dispatch`), which runs everything. CI on `main` skips its jobs for files a pull request's CI already passed on (`scripts/design-system/lib/ci-plan.mjs`).
4. `publish` runs after a green preflight when there are unpublished versions on a push, or when `workflow_dispatch` sets `publish=true`. It uses `permissions.id-token: write`, runs in the `npm-publish` environment, and publishes with `NPM_CONFIG_PROVENANCE=true`. Before publishing it runs `pnpm check:release-set` (below), and `publish-beta.mjs` refuses to publish a package whose already-published dependency changed since its `<name>@<version>` tag. It publishes in two steps: `publish-beta.mjs --stage release-candidate` puts the new versions on the `release-candidate` dist-tag only, the job waits until they resolve on npm and runs `pnpm check:release-set` again (now every package comes from the registry), and only then does `publish-beta.mjs --promote release-candidate` move `beta` and `latest` and remove the staging tag. If the second check fails, nobody installing `beta` or `latest` gets the broken set; fix forward with new versions.
5. `record-evidence` runs after a publish. It waits until the npm `beta` tag resolves to the published versions, regenerates `docs/design-system/audits/registry-consumer-smoke.json`, and commits it to `main`, so CI does not fail on evidence that still names the previous versions. The publish step also moves each package's `latest` to its current beta.

A push publishes only from the commit that bumped the versions, the merged Version Packages pull request. `detect` fails on any other push that still finds unpublished versions, instead of publishing whatever `main` holds then; publish those with a manual run after checking `main`.

When the publish job refused the versions (the guard above, or a failed check) and the fix needs new versions, a manual run can't help: `main` still holds the refused versions, so `detect` fails on every push and the bot never opens the next Version Packages pull request. Recover by doing what the bot does, from current `main` with the fixing changesets merged:

1. `GITHUB_TOKEN=$(gh auth token) pnpm release:version` (the changelog needs a token), then commit every change, including the changesets moved into `.changeset/pre/`.
2. Push that commit to `changeset-release/main` and open the pull request from there, ready for review so it gets the full run. CI recognizes the Version Packages pull request by that branch name: it skips the changeset check and runs `check:release-set` and `check:changesets-consumed`.
3. Merging it publishes as usual. (2026-12-08: #636's versions were refused because #618 changed `styles` and `ui-foundation` dev dependencies without a changeset; #640 added them and #642 recovered.)

A dependency update that touches a published package's `package.json`, dev dependencies included, needs a changeset for that package; otherwise the guard refuses its dependents.

`workflow_dispatch` with `publish=false` remains a dry run of the preflight: it reports whether CI passed on the files of the dispatched commit.

## How long it takes

The six releases of 2026-12-23 and 24 took 15 to 25 minutes from merge to `beta`:

| Step | Time | Now |
| --- | --- | --- |
| Waiting for CI to repeat on the merge commit | 6 to 11 min | A few seconds: the pull request's run on the same tree counts |
| npm processing the new tarballs | 3 to 5.5 min | The same: npm serves a tarball 1 to 5 minutes after it accepts the publish, each package on its own schedule |
| Moving `beta` and `latest` | 1 min | Four packages at a time |
| Publishing to `release-candidate` | 40 s | Four packages at a time |
| Checking the release set before publishing | 30 to 50 s | The same: it is the only check of the tarballs before npm accepts them for good |

Expect about 7 to 10 minutes; #1008 on 2026-12-25 took 8 min 39 s, 5 min 17 s of it npm processing the tarballs. Before the merge, the full CI
run on the Version Packages pull request took 8 minutes. `beta` has moved when the `Publish beta` job is green; the evidence job after it does
not hold up consumers. An agent that merged the pull request schedules its next look for then: on 2026-12-24 the versions sat on `beta`
for 10 minutes before the thread upgrading the apps noticed.

## Release set check

`pnpm check:release-set` installs the packages a consumer gets once the current commit is released, in a clean project with strict peer dependencies: each version already on npm comes from its registry tarball, because the release skips it, and only the versions not on npm yet are packed from source. It then type-checks every entry with `skipLibCheck` off, builds with Vite and resolves each import the way `vite dev` does. CI runs it on the Version Packages pull request, and the publish job runs it before publishing and again on the published tarballs before moving `beta` and `latest`.

Every other pull request gets a preview: the `release-preview` CI job versions the pending changesets the way the Version Packages pull request will (`changeset version`, changelog off) and runs the same check, so a package built against code its published dependency lacks fails while the change is still a pull request. It is skipped when nothing is pending for a published package. On the Version Packages pull request, `pnpm check:changesets-consumed` fails if a changeset for a published package is still pending, which means one merged after the versions were computed.

`pnpm check:ds-pack-smoke` runs the same harness with every package packed from source. That proves the source, but not the release: ui-react 0.2.0-beta.30 passed it while the ui-foundation version on npm lacked the components it imported, and `check:release-set` fails on that commit.

## Required npm trusted-publisher setup

Before `publish=true` can work without an npm token, configure npm trusted publishing for each published package (the list lives in `scripts/design-system/published-packages.mjs`). The owner and repository fields are case-sensitive: use lowercase `atom63`.

| npm package | GitHub repository | Workflow file |
| --- | --- | --- |
| `@atom63/design` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/styles` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/ui-foundation` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/ui-react` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/mdx` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/inform` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/agent` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/widgets` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/cli` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/create` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/eslint-plugin` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |

On each trusted publisher, also select **Allow npm dist-tag**. It is off by default, and without it the publish step cannot move `latest` (it fails after the packages are published).

A trusted publisher can only be added to a package that exists, so a new package needs one first publish with a maintainer's own npm login. Everything after that is automatic.

## Adding a new package

A maintainer with publish rights on the `@atom63` scope runs one command. It needs `npm login` and account-level two-factor authentication:

```bash
pnpm release:bootstrap packages/<name> [packages/<other> …]
```

For each package, `scripts/design-system/bootstrap-npm-package.mjs`:

1. builds it, if it has a `build` script;
2. publishes it to the `beta` tag, if npm does not have that version yet;
3. waits until npm serves it;
4. adds this repository's GitHub Actions trusted publisher with `npm trust github` (npm 11.15 or later; the script runs the latest npm for this step).

npm asks for two-factor confirmation at each publish and each trust step. `--dry-run` prints the steps without running them.

Then add the directories to `scripts/design-system/published-packages.mjs` and to `PUBLISHED_PACKAGES` in the workflow, and the package names to the table above and to the changeset list in `AGENTS.md`; `lib/published-packages.test.mjs` checks that all four agree. From then on, the package releases with the others.

Recommended npm setting:

- allow staged publish if npm presents staged publishing as the default
- allow direct `npm publish` only if we intentionally keep this workflow as a direct beta publisher
- require package admin review in npm for permission changes

The workflow also references a GitHub environment named `npm-publish`. Create it in GitHub repo settings and add required reviewers before enabling direct publishing.

## How to cut a beta

1. Land changes on `main` with a changeset.
2. The workflow opens or updates the **chore: version packages** pull request. Review the versions and changelog entries.
3. Merge it while it is up to date with `main` and green. The workflow accepts that CI run and publishes the new versions to `beta`. If the `npm-publish` environment has required reviewers, approve the deployment.
4. Read back npm registry state:

   ```bash
   npm view @atom63/styles@beta name version dist-tags --json
   npm view @atom63/ui-foundation@beta name version dist-tags --json
   npm view @atom63/ui-react@beta name version dist-tags dependencies --json
   npm view @atom63/mdx@beta name version dist-tags dependencies --json
   npm view @atom63/inform@beta name version dist-tags dependencies --json
   npm view @atom63/agent@beta name version dist-tags dependencies --json
   npm view @atom63/widgets@beta name version dist-tags dependencies --json
   ```

5. Check that `latest` matches `beta` (the publish step moves it) and run the registry smoke (`pnpm check:ds-registry-smoke`).

## Current caveats

- npm always keeps a `latest` tag; the publish step keeps it on the newest beta.
- The workflow currently uses `changeset publish` through `pnpm release`. It should publish only package versions that are not already present in npm.
- The version pull request is pushed by the Atom63 bot app, not `GITHUB_TOKEN`, so CI runs on it. The preflight relies on that run.
- Moving `latest` over OIDC needs **Allow npm dist-tag** on each trusted publisher and npm 11.21.0 or later (the workflow pins 11.21.1).
- The repository setting **Allow GitHub Actions to create and approve pull requests** must be on for `version-pr` to open the pull request.
- No npm token is stored in this repo. If trusted publisher is not configured in npm, `publish=true` should fail rather than falling back to a local token.
