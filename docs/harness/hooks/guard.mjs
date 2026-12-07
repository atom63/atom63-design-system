// The harness guard: a Claude Code PreToolUse hook (bin/run-guard runs it; SETUP.md step 6 installs it).
// It refuses three moves that past runs made despite the written rules:
//   1. `hc wait` / `hc events` backgrounded with a shell `&`: nothing notifies the session when it returns.
//   2. The lead (a session in the main checkout) cd-ing into a pane's worktree: the cd persists between tool
//      calls, so a later run-land or run-pane runs from the wrong folder. A subshell `(cd … && …)` is fine.
//   3. A pane (a session in a worktree) writing a file in the main checkout or another worktree with the Write
//      or Edit tools. (A shell command's writes aren't checked: only the edit tools name their path.)
// Commands are parsed by a small shell tokenizer, not matched by pattern: quoting, `&&`, redirections like
// `2>&1`, subshells and `$( … )` all change what a `&` or a `cd` means.
// Exit 2 with the reason on stderr blocks the call and tells the agent why; anything else allows it.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

// ---- shell tokenizer -------------------------------------------------------------------------------------
// Tokens: { t: "word", v, raw, exp } (v without quotes; exp: has an expansion it can't resolve),
//         { t: "op", v } for && || ; ;; | |& & ( ) and newline, { t: "redir", v } for > >> < << &> 2>&1 …

const isSpace = (c) => c === " " || c === "\t";
const WORD_END = new Set([" ", "\t", "\n", ";", "&", "|", "(", ")", "<", ">"]);

export function tokenize(src) {
  const out = [];
  const heredocs = []; // { delim, strip } waiting for the end of the line, in order
  let wantDelim = null; // the << or <<- just read: the next word is its delimiter
  let i = 0;
  const n = src.length;
  // Skips a $( … ) or ` … ` starting at src[j]; returns the index after it.
  const skipSubst = (from) => {
    let j = from;
    if (src[j] === "`") {
      j++;
      while (j < n && src[j] !== "`") j += src[j] === "\\" ? 2 : 1;
      return j + 1;
    }
    let depth = 0;
    for (; j < n; j++) {
      const c = src[j];
      if (c === "\\") { j++; continue; }
      if (c === "'") { const k = src.indexOf("'", j + 1); j = k < 0 ? n : k; continue; }
      if (c === "(") depth++;
      else if (c === ")" && --depth === 0) return j + 1;
    }
    return n;
  };
  while (i < n) {
    const c = src[i];
    if (isSpace(c)) { i++; continue; }
    if (c === "\\" && src[i + 1] === "\n") { i += 2; continue; }
    if (c === "#") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "\n") {
      out.push({ t: "op", v: "\n" });
      i++;
      // A here-document's body is text, not commands: skip to the line that closes it.
      for (const h of heredocs.splice(0)) {
        while (i < n) {
          const eol = src.indexOf("\n", i);
          const line = src.slice(i, eol < 0 ? n : eol);
          i = eol < 0 ? n : eol + 1;
          if ((h.strip ? line.replace(/^\t+/, "") : line) === h.delim) break;
        }
      }
      continue;
    }
    const two = src.slice(i, i + 2), three = src.slice(i, i + 3);
    if (three === "&>>") { out.push({ t: "redir", v: three }); i += 3; continue; }
    if (two === "&&" || two === "||" || two === ";;" || two === "|&") { out.push({ t: "op", v: two }); i += 2; continue; }
    if (two === "&>") { out.push({ t: "redir", v: two }); i += 2; continue; }
    if (c === "&" || c === ";" || c === "|" || c === "(" || c === ")") { out.push({ t: "op", v: c }); i++; continue; }
    if (c === "<" || c === ">" || (/[0-9]/.test(c) && /^[0-9]+[<>]/.test(src.slice(i, i + 12)))) {
      let j = i;
      while (/[0-9]/.test(src[j])) j++;
      j++; // the < or >
      if (src[j] === "<" && src[j - 1] === "<") { j++; if (src[j] === "<") j++; }
      else if (src[j] === ">" || src[j] === "|") j++;
      if (src[j] === "&") { j++; while (/[0-9-]/.test(src[j] ?? "")) j++; }
      const op = src.slice(i, j);
      if (/^[0-9]*<<$/.test(op)) {
        if (src[j] === "-") j++;
        wantDelim = { strip: src[j - 1] === "-" };
      }
      out.push({ t: "redir", v: src.slice(i, j) });
      i = j;
      continue;
    }
    // A word: unquoted text, '…', "…", \x, $( … ), ` … `, glued together.
    let v = "", exp = false;
    const start = i;
    while (i < n && !WORD_END.has(src[i])) {
      const ch = src[i];
      if (ch === "\\") { v += src[i + 1] ?? ""; i += 2; continue; }
      if (ch === "'") {
        const k = src.indexOf("'", i + 1);
        const end = k < 0 ? n : k;
        v += src.slice(i + 1, end);
        i = end + 1;
        continue;
      }
      if (ch === '"') {
        i++;
        while (i < n && src[i] !== '"') {
          if (src[i] === "\\" && i + 1 < n) { v += src[i + 1]; i += 2; continue; }
          if (src[i] === "$" || src[i] === "`") {
            exp = true;
            if (src[i] === "`" || src[i + 1] === "(") { const j = skipSubst(src[i] === "`" ? i : i + 1); v += src.slice(i, j); i = j; continue; }
          }
          v += src[i++];
        }
        i++;
        continue;
      }
      if (ch === "$" || ch === "`") {
        exp = true;
        if (ch === "`" || src[i + 1] === "(") { const j = skipSubst(ch === "`" ? i : i + 1); v += src.slice(i, j); i = j; continue; }
      }
      v += ch;
      i++;
    }
    const raw = src.slice(start, i);
    if (wantDelim) { heredocs.push({ delim: v, strip: wantDelim.strip }); wantDelim = null; }
    out.push({ t: "word", v, raw, exp });
  }
  return out;
}

// ---- simple commands -------------------------------------------------------------------------------------
// Splits tokens into simple commands: { words, depth (subshell nesting), bg (runs in the background) }.
// Redirection targets are dropped from words. A `&` backgrounds its whole and-or list (`a && b &` runs both
// in the background), and a `( … )` group counts as one member of the list it's in.
export function commands(tokens) {
  const cmds = [];
  const stack = []; // per open "(": the enclosing list, and every command inside the group
  let list = []; // the current and-or list: what a "&" puts in the background
  let cur = { words: [], depth: 0, bg: false };
  let skipNext = false;
  const flush = () => {
    if (cur.words.length) { cmds.push(cur); list.push(cur); for (const g of stack) g.all.push(cur); }
    cur = { words: [], depth: stack.length, bg: false };
  };
  for (const tok of tokens) {
    if (tok.t === "redir") { if (!/&[0-9-]*$/.test(tok.v) || /^&>/.test(tok.v)) skipNext = true; continue; }
    if (tok.t === "word") { if (skipNext) { skipNext = false; continue; } cur.words.push(tok); continue; }
    skipNext = false;
    flush();
    if (tok.v === "(") { stack.push({ outer: list, all: [] }); list = []; cur.depth = stack.length; continue; }
    if (tok.v === ")") {
      const g = stack.pop();
      if (g) list = g.outer.concat(g.all);
      cur.depth = stack.length;
      continue;
    }
    if (tok.v === "&") { for (const c of list) c.bg = true; list = []; continue; }
    if (tok.v === ";" || tok.v === ";;" || tok.v === "\n") list = [];
  }
  flush();
  return cmds;
}

// The words a command runs, past assignments (X=1) and wrappers that run the rest (nohup, exec, command, env).
function argv(cmd) {
  const w = cmd.words.slice();
  for (;;) {
    if (w.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0].raw)) { w.shift(); continue; }
    if (w.length && ["nohup", "exec", "command", "env", "builtin"].includes(w[0].v)) { w.shift(); continue; }
    break;
  }
  return w;
}

const isHc = (word) => {
  const base = word.v.split("/").pop();
  return base === "hc" || base === "herdr-core" || word.raw === "$HC" || word.raw === '"$HC"' || word.raw === "${HC}" || word.raw === '"${HC}"';
};

// ---- paths -----------------------------------------------------------------------------------------------

// The real path of p, or of its nearest existing parent with the rest appended (p need not exist yet).
function real(p) {
  let head = path.resolve(p), tail = "";
  for (;;) {
    try { return path.join(fs.realpathSync(head), tail); } catch { /* not there (yet): try its parent */ }
    const up = path.dirname(head);
    if (up === head) return path.resolve(p);
    tail = path.join(path.basename(head), tail);
    head = up;
  }
}
const inside = (p, dir) => p === dir || p.startsWith(dir + path.sep);

// ---- the rules -------------------------------------------------------------------------------------------

// input: Claude Code's hook input ({ tool_name, tool_input, cwd }). ctx: { main, worktrees } (the main
// checkout's path, the worktree folder relative to it), home. Returns the reason to block, or null.
export function decide(input, ctx) {
  const tool = input?.tool_name, ti = input?.tool_input ?? {};
  const cwd = input?.cwd ? real(input.cwd) : null;
  const main = ctx?.main ? real(ctx.main) : null;
  const wtRoot = main && ctx.worktrees ? path.join(main, ctx.worktrees) : null;
  const home = ctx?.home ?? os.homedir();

  if (tool === "Bash" && typeof ti.command === "string") {
    const cmds = commands(tokenize(ti.command));
    for (const c of cmds) {
      const w = argv(c);
      if (c.bg && w.length >= 2 && isHc(w[0]) && (w[1].v === "wait" || w[1].v === "events")) {
        return `lead-harness guard: \`${w[0].v} ${w[1].v}\` with a shell \`&\` runs where no notification reaches you. ` +
          "Run the same command without the `&`, with the Bash tool's run_in_background (README, \"3. Watch\").";
      }
    }
    // The lead: a session in the main checkout, outside the worktree folder.
    if (main && wtRoot && cwd && inside(cwd, main) && !inside(cwd, wtRoot)) {
      let at = cwd;
      for (const c of cmds) {
        const w = argv(c);
        if (!w.length || !(w[0].v === "cd" || w[0].v === "pushd")) continue;
        const arg = w.slice(1).find((x) => !/^-/.test(x.v));
        if (!arg) { if (c.depth === 0) at = home; continue; }
        let p = arg.v.replace(/^~(?=\/|$)/, home);
        let target = null;
        if (arg.exp) {
          p = p.replace(/^\$\{?HOME\}?(?=\/|$)/, home);
          if (!/[$`]/.test(p)) target = real(path.resolve(at, p));
          else if (p.includes(ctx.worktrees)) target = wtRoot; // can't resolve it, but it names the worktree folder
        } else target = real(path.resolve(at, p));
        if (c.depth > 0 || c.bg || !target) continue;
        if (inside(target, wtRoot)) {
          return `lead-harness guard: the lead doesn't cd into a pane's worktree (${arg.v}): the cd persists, and a later ` +
            "run-land or run-pane would run from there. Use `git -C <worktree> …` and absolute paths, or a subshell: " +
            "`(cd <worktree> && …)`.";
        }
        at = target;
      }
    }
    return null;
  }

  if (["Write", "Edit", "MultiEdit", "NotebookEdit"].includes(tool)) {
    const file = ti.file_path ?? ti.notebook_path;
    if (typeof file !== "string" || !main || !wtRoot || !cwd || !inside(cwd, wtRoot) || cwd === wtRoot) return null;
    const own = path.join(wtRoot, path.relative(wtRoot, cwd).split(path.sep)[0]);
    const target = real(path.resolve(cwd, file));
    if (inside(target, main) && !inside(target, own)) {
      return `lead-harness guard: a pane writes only inside its own worktree (${own}); ${target} is in the main ` +
        "checkout or another pane's worktree. Write under your worktree by absolute path; if that file must change, " +
        "ask the lead with BLOCKED:.";
    }
  }
  return null;
}

// ---- run as the hook -------------------------------------------------------------------------------------
// Reads the hook input on stdin; the main checkout and the worktree folder come from bin/run-guard's
// environment (HARNESS_MAIN_DIR, HARNESS_WORKTREES). Any error allows the call: the guard never blocks work
// because it broke.
if (process.argv[1] && fileURLToPath(import.meta.url) === real(process.argv[1])) {
  let s = "";
  process.stdin.on("data", (d) => (s += d)).on("end", () => {
    let reason;
    try {
      reason = decide(JSON.parse(s), { main: process.env.HARNESS_MAIN_DIR, worktrees: process.env.HARNESS_WORKTREES });
    } catch {
      reason = null;
    }
    if (reason) { process.stderr.write(reason + "\n"); process.exit(2); }
    process.exit(0);
  });
}
