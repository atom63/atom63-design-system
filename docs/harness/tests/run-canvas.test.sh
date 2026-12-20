#!/bin/sh
# run-canvas turns a run record into a JSON Canvas: a title card plus one card per "## " section, each linked from
# the title. Usage: sh tests/run-canvas.test.sh
set -eu
kit=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/run-canvas.XXXXXX"); trap 'rm -rf "$tmp"' EXIT
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
command -v node >/dev/null || { echo "skip: no node"; exit 0; }
cat > "$tmp/2026-12-20-demo.md" <<'MD'
# Run 2026-12-20 demo

Two panes: a "quoted" title and a tab	inside.

## Outcome

- a landed as #1

## What broke

- the guard refused a cd
MD
out=$(node "$kit/bin/run-canvas" "$tmp/2026-12-20-demo.md" "$tmp/out")
[ "$out" = "$tmp/out/2026-12-20-demo.canvas" ] || fail "path: $out"
node -e '
const c = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
const ok = c.nodes.length === 3 && c.edges.length === 2
  && c.nodes[0].text.startsWith("# Run 2026-12-20 demo") && c.nodes[0].text.includes("\"quoted\"")
  && c.nodes[1].text.startsWith("## Outcome") && c.nodes[2].text.includes("guard refused")
  && c.edges.every(e => e.fromNode === "title");
if (!ok) { console.error(JSON.stringify(c)); process.exit(1); }
' "$out" || fail "canvas shape"
echo "ok run-canvas"
