#!/bin/sh
# run-land with HARNESS_LAND=pr, against a local bare remote and a fake gh / hc (no network, no Herdr).
# Usage: sh tests/run-land-pr.test.sh
set -eu
kit=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/land-pr.XXXXXX"); trap 'rm -rf "$tmp"' EXIT
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
mkdir -p "$tmp/bin"
# Fake hc: no terminal by that name.
printf '#!/bin/sh\necho %s; exit 3\n' "'{\"kind\":\"not_found\"}'" > "$tmp/bin/hc"
# Fake gh: records calls; `pr view` answers from $tmp/pr-state (absent = no PR).
cat > "$tmp/bin/gh" <<GH
#!/bin/sh
echo "\$*" >> "$tmp/gh.log"
case "\$1 \$2" in
  "pr view") [ -f "$tmp/pr-state" ] || exit 1
    case "\$*" in *url*) echo "https://example.test/pr/1";; *) cat "$tmp/pr-state";; esac ;;
  "pr create") echo OPEN > "$tmp/pr-state"; echo "https://example.test/pr/1" ;;
  "pr merge") ;;
esac
GH
chmod +x "$tmp/bin/hc" "$tmp/bin/gh"
export PATH="$tmp/bin:$PATH" HC="$tmp/bin/hc"
git init -q --bare "$tmp/remote.git"
repo="$tmp/repo"; git init -q -b main "$repo"; cd "$repo"
git config user.email t@example.com; git config user.name t
mkdir -p docs/harness && (cd "$kit" && tar cf - --exclude=.git .) | (cd docs/harness && tar xf -)
printf '/.claude/worktrees/\n' > .gitignore
printf 'HARNESS_LAND="pr"\nHARNESS_CHECK="true"\n' > .harness.conf
git add -A && git commit -qm init && git remote add origin "$tmp/remote.git" && git push -q origin main
git worktree add -q -b fix-a .claude/worktrees/fix-a
(cd .claude/worktrees/fix-a && echo a > a.txt && git add a.txt && git commit -qm "Add a")
land=docs/harness/bin/run-land
echo draft > notes-draft.md   # an untracked file in the main checkout must not block a land

out=$(sh "$land" --finish fix-a 2>&1) && fail "--finish before a PR exists should refuse"
out=$(sh "$land" fix-a 2>&1) || fail "land should open a PR: $out"
echo "$out" | grep -q "opened https://example.test/pr/1" || fail "no opened line: $out"
git --git-dir="$tmp/remote.git" rev-parse -q --verify fix-a >/dev/null || fail "branch not pushed"
grep -q "pr create --base main --head fix-a --title Add a" "$tmp/gh.log" || fail "pr create args: $(cat "$tmp/gh.log")"
grep -q "pr merge fix-a --auto --squash" "$tmp/gh.log" || fail "auto-merge not turned on"
[ "$(git rev-parse main)" = "$(git rev-parse origin/main)" ] || fail "local main moved in PR mode"
[ -d .claude/worktrees/fix-a ] || fail "worktree removed before the merge"

(cd .claude/worktrees/fix-a && echo b >> a.txt && git commit -qam "Fix a")
out=$(sh "$land" fix-a 2>&1) || fail "second land should update the PR: $out"
echo "$out" | grep -q "updated https://example.test/pr/1" || fail "no updated line: $out"
[ "$(grep -c 'pr create' "$tmp/gh.log")" = 1 ] || fail "opened a second PR"

out=$(sh "$land" --finish fix-a 2>&1) && fail "--finish on an open PR should refuse"
echo "$out" | grep -q "OPEN, not merged" || fail "finish refusal: $out"

# GitHub squash-merges it.
git clone -q "$tmp/remote.git" "$tmp/gh-side"
(cd "$tmp/gh-side" && git config user.email g@example.com && git config user.name g && git merge -q --squash origin/fix-a && git commit -qm "Add a (#1)" && git push -q origin main)
echo MERGED > "$tmp/pr-state"
out=$(sh "$land" --finish fix-a 2>&1) || fail "finish should clean up: $out"
[ "$(git rev-parse main)" = "$(git --git-dir="$tmp/remote.git" rev-parse main)" ] || fail "main not pulled"
[ ! -d .claude/worktrees/fix-a ] || fail "worktree left"
git show-ref -q --verify refs/heads/fix-a && fail "branch left"
echo "run-land-pr: ok"
