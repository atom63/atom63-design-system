# Shared helpers for bin/*. POSIX sh (macOS /bin/sh, dash); sourced, not run.

die() { printf 'error: %s\n' "$*" >&2; exit 1; }
say() { printf '%s\n' "$*"; }

HARNESS_DIR=$(cd "$(dirname "$0")/.." && pwd)
# The kit's harness.conf holds the defaults and is never edited in a repo (so updates pull cleanly); the repo's
# own values live in .harness.conf at the root of its main checkout, read after the defaults.
[ -f "$HARNESS_DIR/harness.conf" ] || die "no harness.conf next to bin/ ($HARNESS_DIR)"
sh -n "$HARNESS_DIR/harness.conf" || die "the kit's harness.conf has a syntax error"
. "$HARNESS_DIR/harness.conf"
HARNESS_REPO_CONF=""
_main=$(git worktree list --porcelain 2>/dev/null | sed -n '1s/^worktree //p')
if [ -n "$_main" ] && [ -f "$_main/.harness.conf" ]; then
  HARNESS_REPO_CONF="$_main/.harness.conf"
  sh -n "$HARNESS_REPO_CONF" || die ".harness.conf has a syntax error"
  . "$HARNESS_REPO_CONF"
fi
: "${HARNESS_WORKTREES:=.claude/worktrees}" "${HARNESS_RUNS:=.runs}" "${HARNESS_MAIN:=main}"
: "${HARNESS_MODEL:=claude-opus-5-6}" "${HARNESS_USER_FILES:=}" "${HARNESS_DECISIONS:=}" "${HARNESS_ROADMAP:=}"
: "${HARNESS_CANVAS_DIR:=}"
: "${HARNESS_ACT_THEN_REPORT:=}"

# Herdr Core's CLI is `hc`; some installs only link `herdr-core`.
if [ -z "${HC:-}" ]; then
  HC=$(command -v hc || command -v herdr-core || true)
  [ -z "$HC" ] && [ -x "$HOME/.local/bin/hc" ] && HC="$HOME/.local/bin/hc"
fi

need_hc() { [ -n "${HC:-}" ] || die "Herdr Core's hc not found (SETUP.md step 1)"; }
need_herdr_terminal() {
  [ -n "${HC_TERMINAL_ID:-}" ] || die "not inside a Herdr terminal: start the lead's Claude Code from one (SETUP.md step 5)"
}

# The main checkout: the first entry of `git worktree list`, wherever this runs from.
main_dir() { git worktree list --porcelain | sed -n '1s/^worktree //p'; }

# True when the current directory is the main checkout, not a linked worktree.
in_main_checkout() {
  [ "$(git rev-parse --absolute-git-dir)" = "$(cd "$(git rev-parse --git-common-dir)" && pwd -P)" ]
}

# True when $1 is a valid pane name (run-pane's rule): only such a name can be a Herdr terminal name. Herdr
# reads a slash as machine/terminal, so `hc get docs/x` asks machine "docs" and fails.
is_pane_name() { printf '%s' "$1" | grep -Eq '^[a-z0-9_-]{1,32}$'; }

# A terminal's state: prints live, finished or absent. Any other failure (hc missing, server down, output it
# can't read) exits non-zero, so a caller guarding on it fails closed.
# A branch that isn't a pane name (docs/x, the lead's own branches) names no terminal: it's live when any live
# terminal carries its branch label, else absent.
hc_state() {
  need_hc
  if ! is_pane_name "$1"; then
    _out=$("$HC" ls --json 2>&1) || { printf 'error: hc ls failed: %s\n' "$_out" >&2; return 1; }
    for _a in $(printf '%s' "$_out" | tr '{' '\n' | grep '"state":"live"' | sed -n 's/.*"address":"\([^"]*\)".*/\1/p'); do
      _g=$("$HC" get "$_a" --json 2>&1) || { printf 'error: hc get %s failed: %s\n' "$_a" "$_g" >&2; return 1; }
      if printf '%s' "$_g" | grep -qF "\"branch\":\"$1\""; then say live; return 0; fi
    done
    say absent; return 0
  fi
  _out=$("$HC" get "$1" --json 2>&1) && _rc=0 || _rc=$?
  if [ "$_rc" = 3 ] && printf '%s' "$_out" | grep -q '"kind":"not_found"'; then say absent; return 0; fi
  [ "$_rc" = 0 ] || { printf 'error: hc get %s failed (%s): %s\n' "$1" "$_rc" "$_out" >&2; return 1; }
  _st=$(printf '%s' "$_out" | tr ',' '\n' | sed -n 's/^[{]*"state":"\([a-z]*\)"$/\1/p' | head -n 1)
  case "$_st" in live|finished) say "$_st" ;; *) printf 'error: no state in hc get %s: %s\n' "$1" "$_out" >&2; return 1 ;; esac
}

# The agent status (done, working, blocked, idle...) of a live agent terminal; empty otherwise. Display only.
hc_status() {
  [ -n "${HC:-}" ] || return 0
  "$HC" get "$1" --json 2>/dev/null | tr ',' '\n' | sed -n 's/^"state":"\([^"]*\)"}.*/\1/p' | head -n 1
}

# Live terminals, one per line: address <tab> agent <tab> status (status empty for plain programs).
hc_live() {
  [ -n "${HC:-}" ] || return 0
  "$HC" ls --json 2>/dev/null | tr '{' '\n' | grep '"state":"live"' | while IFS= read -r rec; do
    a=$(printf '%s' "$rec" | sed -n 's/.*"address":"\([^"]*\)".*/\1/p')
    g=$(printf '%s' "$rec" | sed -n 's/.*"agent":"\([^"]*\)".*/\1/p')
    s=$(printf '%s' "$rec" | sed -n 's/.*"status":"\([^"]*\)".*/\1/p')
    [ -n "$a" ] && printf '%s\t%s\t%s\n' "$a" "$g" "$s"
  done
}

# The live terminal working on <branch>: the one named <branch> (run-pane names it), else one labelled
# branch=<branch> (run-pane sets it; a session started by hand can be labelled with `hc label <t> branch=<b>`).
# Prints its address, or nothing.
hc_branch_terminal() {
  [ -n "${HC:-}" ] || return 0
  if is_pane_name "$1" && [ "$(hc_state "$1" 2>/dev/null)" = live ]; then "$HC" get "$1" --json 2>/dev/null | sed -n 's/.*"address":"\([^"]*\)".*/\1/p' | head -n 1; return 0; fi
  hc_live | while IFS="$(printf '\t')" read -r a _ _; do
    if "$HC" get "$a" --json 2>/dev/null | grep -qF "\"branch\":\"$1\""; then printf '%s\n' "$a"; break; fi
  done
}
