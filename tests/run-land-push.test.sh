#!/bin/sh
# run-land in local mode with HARNESS_PUSH_URL: after the push, the remote-tracking ref of the remote with that URL
# follows, so `git status` doesn't say "ahead". Local bare remote, fake hc (no network, no Herdr).
# Usage: sh tests/run-land-push.test.sh
set -eu
kit=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/land-push.XXXXXX"); trap 'rm -rf "$tmp"' EXIT
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
mkdir -p "$tmp/bin"
printf '#!/bin/sh\necho %s; exit 3\n' "'{\"kind\":\"not_found\"}'" > "$tmp/bin/hc"
chmod +x "$tmp/bin/hc"
export PATH="$tmp/bin:$PATH" HC="$tmp/bin/hc"
git init -q --bare "$tmp/remote.git"
repo="$tmp/repo"; git init -q -b main "$repo"; cd "$repo"
git config user.email t@example.com; git config user.name t
mkdir -p docs/harness && (cd "$kit" && tar cf - --exclude=.git .) | (cd docs/harness && tar xf -)
printf '/.claude/worktrees/\n' > .gitignore
printf 'HARNESS_CHECK="true"\nHARNESS_PUSH_URL="%s"\n' "$tmp/remote.git" > .harness.conf
git add -A && git commit -qm init && git remote add origin "$tmp/remote.git" && git push -q -u origin main
git worktree add -q -b fix-a .claude/worktrees/fix-a
(cd .claude/worktrees/fix-a && echo a > a.txt && git add a.txt && git commit -qm "Add a")
sha=$(git -C .claude/worktrees/fix-a rev-parse --short HEAD)
out=$(sh docs/harness/bin/run-land fix-a "$sha" 2>&1) || fail "land failed: $out"
[ "$(git rev-parse main)" = "$(git --git-dir="$tmp/remote.git" rev-parse main)" ] || fail "main not pushed"
[ "$(git rev-parse main)" = "$(git rev-parse origin/main)" ] || fail "origin/main left behind: $(git status -sb | head -1)"
echo "run-land-push: ok"
