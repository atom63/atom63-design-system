#!/bin/sh
# run-doctor's kit version check: a repo that took the kit by subtree is told when the kit's main has moved on.
# Also: HARNESS_USER_FILES must not hold the run records' folder.
# Against a local kit repository (no network). Usage: sh tests/run-doctor-kit.test.sh
set -eu
kit=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/doctor-kit.XXXXXX"); trap 'rm -rf "$tmp"' EXIT
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com
src="$tmp/kit"; git init -q -b main "$src"
(cd "$kit" && tar cf - --exclude=.git .) | (cd "$src" && tar xf -)
git -C "$src" add -A && git -C "$src" commit -qm kit
repo="$tmp/repo"; git init -q -b main "$repo"; cd "$repo"
git commit -q --allow-empty -m init
git subtree add -q --prefix=docs/harness "$src" main --squash
printf 'HARNESS_CHECK="true"\nHARNESS_KIT_URL="%s"\n' "$src" > .harness.conf
git add .harness.conf && git commit -qm conf
doctor() { HERDR_APP_HOME="$tmp/no-app" sh docs/harness/bin/run-doctor 2>&1 || true; }

out=$(doctor)
echo "$out" | grep -q "^ok  *kit .* is the kit's latest" || fail "current kit not ok: $out"

echo change >> "$src/README.md" && git -C "$src" commit -qam "kit moves on"
out=$(doctor)
echo "$out" | grep -q "^PROBLEM  kit .* on main is behind the kit's main ($(git -C "$src" rev-parse --short=7 HEAD))" || fail "behind not reported: $out"
echo "$out" | grep -q "git subtree pull --prefix=docs/harness" || fail "no FIX: $out"

git subtree pull -q --prefix=docs/harness "$src" main --squash -m "Update kit"
out=$(doctor)
echo "$out" | grep -q "^ok  *kit .* is the kit's latest" || fail "after the pull: $out"

sed -i.bak "s#$src#$tmp/nowhere#" .harness.conf && rm .harness.conf.bak
out=$(doctor)
echo "$out" | grep -q "^note  *couldn't reach $tmp/nowhere" || fail "unreachable kit: $out"

# A user-files list that covers the run records would make the lead ask about every run.
printf 'HARNESS_USER_FILES="AGENTS.md docs/runs/"\n' >> .harness.conf
out=$(doctor)
echo "$out" | grep -q "^PROBLEM  HARNESS_USER_FILES holds docs/runs/" || fail "run records on the ask list not reported: $out"
printf 'HARNESS_USER_FILES="AGENTS.md docs/runs/_common.md"\n' >> .harness.conf
out=$(doctor)
echo "$out" | grep -q "HARNESS_USER_FILES holds" && fail "the pane rules file reported: $out"
echo "run-doctor kit check: ok"
