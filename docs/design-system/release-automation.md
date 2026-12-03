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
2. `version-pr` runs on a push with pending changesets. It runs `pnpm release:version` (`changeset version` plus the audit regenerations the version bump requires), force-pushes the result to `changeset-release/main`, and opens or updates the **chore: version packages** pull request.
3. `preflight` runs when there are unpublished versions (or on `workflow_dispatch`): it checks prerelease mode, then waits for the `ci-status` check of the CI run on the same commit and fails unless it passed. CI runs on every push to `main`, so the release gates are exactly the CI gates.
4. `publish` runs after a green preflight when there are unpublished versions on a push, or when `workflow_dispatch` sets `publish=true`. It uses `permissions.id-token: write`, runs in the `npm-publish` environment, and publishes with `NPM_CONFIG_PROVENANCE=true`. Before publishing it runs `pnpm check:release-set` (below), and `publish-beta.mjs` refuses to publish a package whose already-published dependency changed since its `<name>@<version>` tag. It publishes in two steps: `publish-beta.mjs --stage release-candidate` puts the new versions on the `release-candidate` dist-tag only, the job waits until they resolve on npm and runs `pnpm check:release-set` again (now every package comes from the registry), and only then does `publish-beta.mjs --promote release-candidate` move `beta` and `latest` and remove the staging tag. If the second check fails, nobody installing `beta` or `latest` gets the broken set; fix forward with new versions.
5. `record-evidence` runs after a publish. It waits until the npm `beta` tag resolves to the published versions, regenerates `docs/design-system/audits/registry-consumer-smoke.json`, and commits it to `main`, so CI does not fail on evidence that still names the previous versions. The publish step also moves each package's `latest` to its current beta; updating `beta-release-notes.md` stays manual.

A push publishes only from the commit that bumped the versions, the merged Version Packages pull request. `detect` fails on any other push that still finds unpublished versions, instead of publishing whatever `main` holds then; publish those with a manual run after checking `main`.

`workflow_dispatch` with `publish=false` remains a dry run of the preflight: it reports whether CI passed on the dispatched commit.

## Release set check

`pnpm check:release-set` installs the packages a consumer gets once the current commit is released, in a clean project with strict peer dependencies: each version already on npm comes from its registry tarball, because the release skips it, and only the versions not on npm yet are packed from source. It then type-checks every entry with `skipLibCheck` off, builds with Vite and resolves each import the way `vite dev` does. CI runs it on the Version Packages pull request, and the publish job runs it before publishing and again on the published tarballs before moving `beta` and `latest`.

Every other pull request gets a preview: the `release-preview` CI job versions the pending changesets the way the Version Packages pull request will (`changeset version`, changelog off) and runs the same check, so a package built against code its published dependency lacks fails while the change is still a pull request. It is skipped when nothing is pending for a published package. On the Version Packages pull request, `pnpm check:changesets-consumed` fails if a changeset for a published package is still pending, which means one merged after the versions were computed.

`pnpm check:ds-pack-smoke` runs the same harness with every package packed from source. That proves the source, but not the release: ui-react 0.2.0-beta.30 passed it while the ui-foundation version on npm lacked the components it imported, and `check:release-set` fails on that commit.

## Required npm trusted-publisher setup

Before `publish=true` can work without an npm token, configure npm trusted publishing for each published package (the list lives in `scripts/design-system/published-packages.mjs`). The owner and repository fields are case-sensitive: use lowercase `atom63`.

| npm package | GitHub repository | Workflow file |
| --- | --- | --- |
| `@atom63/styles` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/ui-foundation` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/ui-react` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/mdx` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/inform` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/agent` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
| `@atom63/widgets` | `atom63/atom63-design-system` | `.github/workflows/release-beta.yml` |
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

Then add the directories to `scripts/design-system/published-packages.mjs` and to `PUBLISHED_PACKAGES` in the workflow; `lib/published-packages.test.mjs` checks that the two lists agree. From then on, the package releases with the others.

Recommended npm setting:

- allow staged publish if npm presents staged publishing as the default
- allow direct `npm publish` only if we intentionally keep this workflow as a direct beta publisher
- require package admin review in npm for permission changes

The workflow also references a GitHub environment named `npm-publish`. Create it in GitHub repo settings and add required reviewers before enabling direct publishing.

## How to cut a beta

1. Land changes on `main` with a changeset.
2. The workflow opens or updates the **chore: version packages** pull request. Review the versions and changelog entries.
3. Merge it. The workflow waits for CI on the merge commit and publishes the new versions to `beta`. If the `npm-publish` environment has required reviewers, approve the deployment.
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

5. Check that `latest` matches `beta` (the publish step moves it) and run external/adopter smoke.

## Stable/latest promotion policy

Stable/latest promotion is not approved yet. The source of truth is
[`stable-release-policy.json`](./stable-release-policy.json), and its generated
readback lives at [`audits/stable-release-preflight.json`](./audits/stable-release-preflight.json).

Run the no-publish stable preflight before discussing a stable promotion:

```bash
pnpm check:stable-release-preflight
```

The check is intentionally conservative:

- until the first stable release, `latest` follows the newest beta
  (`followsBetaBeforeStable`); a stable version may take `latest` only after all
  stable-readiness blockers are resolved (`allowedBeforeStableReady`).
- the preflight must remain `publishAllowed: false` until a separate human
  approval records the stable/latest decision.
- first-wave package versions are read from package manifests and recorded in a
  generated audit artifact.
- registry readback and rollback commands must stay documented before any
  stable/latest release can proceed.

Required stable registry readback after an approved promotion:

```bash
npm view @atom63/styles@latest name version dist-tags --json
npm view @atom63/ui-foundation@latest name version dist-tags --json
npm view @atom63/ui-react@latest name version dist-tags dependencies --json
```

Rollback is dist-tag first: move `latest` back to the previous approved stable
version or remove the accidental `latest` tag, then rerun registry readback and
adopter smoke. Do not unpublish unless npm support and package-policy review
approve it.

## Current caveats

- npm always keeps a `latest` tag, so before the first stable release it points at the beta; stable/latest promotion remains not approved by policy.
- The workflow currently uses `changeset publish` through `pnpm release`. It should publish only package versions that are not already present in npm.
- The version pull request is created with `GITHUB_TOKEN`, so GitHub does not run CI on it. The version job regenerates every audit the checks compare, and the preflight runs again on the merge commit before anything publishes.
- Moving `latest` over OIDC needs **Allow npm dist-tag** on each trusted publisher and npm 11.21.0 or later (the workflow pins 11.21.1).
- The repository setting **Allow GitHub Actions to create and approve pull requests** must be on for `version-pr` to open the pull request.
- No npm token is stored in this repo. If trusted publisher is not configured in npm, `publish=true` should fail rather than falling back to a local token.
