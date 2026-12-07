// node --test hooks/guard.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { decide, tokenize, commands } from "./guard.mjs";

const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "guard-test-")));
const main = path.join(root, "repo");
const wt = path.join(main, ".claude/worktrees");
for (const d of [path.join(wt, "p1/src"), path.join(wt, "p2"), path.join(main, "docs")]) fs.mkdirSync(d, { recursive: true });
const ctx = { main, worktrees: ".claude/worktrees", home: path.join(root, "home") };
const bash = (command, cwd = main) => decide({ tool_name: "Bash", tool_input: { command }, cwd }, ctx);
const write = (file_path, cwd, tool_name = "Write") => decide({ tool_name, tool_input: { file_path }, cwd }, ctx);

test("hc wait or hc events behind a shell & is refused, wherever the & sits", () => {
  for (const c of [
    "hc wait --children any --timeout 900 --json &",
    "hc wait --children any --json > /tmp/w.json 2>&1 &",
    "hc wait --children any --json &> /tmp/w.json &",
    "herdr-core wait --children any &",
    "~/.local/bin/hc wait --children any &",
    '"$HC" wait --children any &',
    "nohup hc events --label run=x > ev.log 2>&1 &",
    "FOO=1 hc wait --children any &",
    "hc wait --children any && echo done &",
    "(hc wait --children any; echo done) &",
    "echo start; hc wait --children any &\necho next",
  ]) assert.match(bash(c) ?? "", /run_in_background/, c);
});

test("hc wait in the foreground, or a & that isn't a background, is allowed", () => {
  for (const c of [
    "hc wait --children any --timeout 900 --json",
    "hc wait --children any --json 2>&1",
    "hc wait --children any --json >&2",
    "hc wait --children any && echo ok",
    'echo "hc wait &"',
    "echo 'hc wait --children any &'",
    "git commit -m 'a & b' && hc wait --children any",
    "sleep 5 & hc wait --children any",
    "hc read t3 & wait",
    "# hc wait &\nhc ls",
    "cat > notes.md <<'EOF'\nhc wait --children any &\nEOF",
  ]) assert.equal(bash(c), null, c);
});

test("the lead cd-ing into a pane's worktree is refused, however it names it", () => {
  for (const c of [
    "cd .claude/worktrees/p1",
    `cd ${wt}/p1 && git status`,
    `cd "${wt}/p1/src"`,
    "cd ./.claude/worktrees/p2; pnpm test",
    "cd docs && cd ../.claude/worktrees/p1",
    "pushd .claude/worktrees/p1",
    'cd "$WT/.claude/worktrees/p1"',
    "git status && cd .claude/worktrees/p1",
  ]) assert.match(bash(c) ?? "", /git -C/, c);
});

test("the lead's subshell cd, cd elsewhere, git -C, and a pane's own cd are allowed", () => {
  for (const c of [
    "(cd .claude/worktrees/p1 && pnpm test)",
    "x=$(cd .claude/worktrees/p1 && pwd)",
    "git -C .claude/worktrees/p1 status",
    "cd docs",
    `cd ${main}`,
    "cd /tmp",
    "cd",
    "echo cd .claude/worktrees/p1",
  ]) assert.equal(bash(c), null, c);
  assert.equal(bash("cd src", path.join(wt, "p1")), null, "a pane's cd inside its worktree");
  assert.equal(bash(`cd ${wt}/p2`, path.join(wt, "p1")), null, "only the lead's cd is checked");
});

test("a pane writing outside its worktree, into the main checkout or another pane's, is refused", () => {
  const p1 = path.join(wt, "p1");
  assert.match(write(path.join(main, "docs/x.md"), p1) ?? "", /own worktree/);
  assert.match(write("../../../docs/x.md", p1) ?? "", /own worktree/);
  assert.match(write(path.join(wt, "p2/a.ts"), p1, "Edit") ?? "", /own worktree/);
  assert.match(write(path.join(main, "README.md"), path.join(p1, "src"), "MultiEdit") ?? "", /own worktree/);
});

test("a pane writing in its own worktree or outside the repo, and the lead writing anywhere, are allowed", () => {
  const p1 = path.join(wt, "p1");
  assert.equal(write(path.join(p1, "src/new.ts"), p1), null);
  assert.equal(write("src/a.ts", path.join(p1, "src")), null, "relative to a subfolder of the worktree");
  assert.equal(write("/tmp/shot.png", p1), null);
  assert.equal(write(path.join(p1, "TASK.md"), main), null, "the lead commits outcomes into a pane's branch");
  assert.equal(write(path.join(main, "docs/x.md"), main), null);
});

test("other tools, missing settings and odd input are allowed", () => {
  assert.equal(decide({ tool_name: "Read", tool_input: { file_path: "/etc/hosts" }, cwd: main }, ctx), null);
  assert.equal(decide({ tool_name: "Bash", tool_input: { command: "cd .claude/worktrees/p1" }, cwd: main }, {}), null);
  assert.equal(decide({}, ctx), null);
  assert.equal(decide({ tool_name: "Bash", tool_input: {}, cwd: main }, ctx), null);
});

test("the tokenizer keeps quotes, substitutions and redirections apart", () => {
  const words = (s) => commands(tokenize(s)).map((c) => c.words.map((w) => w.v));
  assert.deepEqual(words(`echo "a && b" 'c ; d' e\\&f`), [["echo", "a && b", "c ; d", "e&f"]]);
  assert.deepEqual(words("a 2>/dev/null >out <in b"), [["a", "b"]]);
  assert.deepEqual(words("x=$(cd y && z) w"), [["x=$(cd y && z)", "w"]]);
  assert.deepEqual(words("a | b |& c"), [["a"], ["b"], ["c"]]);
  assert.deepEqual(words("cat <<EOF > f\nhc wait &\nEOF\nls"), [["cat"], ["ls"]]);
  assert.deepEqual(words("cat <<-'X'\n\tcd .claude/worktrees/p1\n\tX\necho"), [["cat"], ["echo"]]);
  assert.deepEqual(words("a <<<word b"), [["a", "b"]]);
});

process.on("exit", () => fs.rmSync(root, { recursive: true, force: true }));
