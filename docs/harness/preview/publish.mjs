#!/usr/bin/env node
// Branch previews on your own machine: put a build in a slot, each slot served on its own port by serve.mjs.
//
//   node publish.mjs publish <key> <dir>   copy <dir> into a slot for <key>, print its URL
//   node publish.mjs unpublish <prefix>    drop every slot whose key starts with <prefix>
//   node publish.mjs markdown <prefix>     a PR comment listing the slots under <prefix>
//   node publish.mjs gc [days]             drop slots not updated for <days> (default 14) and unused builds
//   node publish.mjs list
//
// A key is `<owner/repo>#<branch>#<app>`. PREVIEW_ROOT (default ~/previews) holds slots.json, builds/ and slots/<port>,
// a symlink serve.mjs follows on every request. PREVIEW_PORTS (default 9100-9120): the first port is the index, the
// rest are slots. PREVIEW_BASE_URL (e.g. https://<machine>.<tailnet>.ts.net) makes the printed URLs reachable from
// other devices; without it they are loopback URLs. Node built-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function config(env = process.env) {
  const root = env.PREVIEW_ROOT || path.join(os.homedir(), "previews");
  const [first, last] = (env.PREVIEW_PORTS || "9100-9120").split("-").map(Number);
  if (!(first > 0 && last > first)) throw new Error(`PREVIEW_PORTS must look like 9100-9120, got ${env.PREVIEW_PORTS}`);
  const base = (env.PREVIEW_BASE_URL || "http://127.0.0.1").replace(/\/+$/, "").replace(/:\d+$/, "");
  return { root, indexPort: first, slotPorts: range(first + 1, last), base };
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const urlFor = (cfg, port) => `${cfg.base}:${port}/`;
const slug = (key) => key.replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 120);

export function read(cfg) {
  try {
    return JSON.parse(fs.readFileSync(path.join(cfg.root, "slots.json"), "utf8"));
  } catch {
    return {};
  }
}

function write(cfg, slots) {
  const file = path.join(cfg.root, "slots.json");
  fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(slots, null, 2)}\n`);
  fs.renameSync(`${file}.tmp`, file);
}

// One writer at a time: mkdir is atomic. A lock older than two minutes is from a killed job.
function locked(cfg, fn) {
  fs.mkdirSync(cfg.root, { recursive: true });
  const lock = path.join(cfg.root, "lock");
  const until = Date.now() + 60_000;
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch {
      const age = Date.now() - (fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
      if (age > 120_000) fs.rmSync(lock, { recursive: true, force: true });
      else if (Date.now() > until) throw new Error(`${lock} is held; remove it if no publish is running`);
      else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
    }
  }
  try {
    return fn();
  } finally {
    fs.rmSync(lock, { recursive: true, force: true });
  }
}

function point(cfg, port, target) {
  const dir = path.join(cfg.root, "slots");
  fs.mkdirSync(dir, { recursive: true });
  const link = path.join(dir, String(port));
  const tmp = `${link}.tmp`;
  fs.rmSync(tmp, { force: true });
  fs.symlinkSync(target, tmp);
  fs.renameSync(tmp, link); // atomic swap: a request sees the old build or the new one, never neither
}

function dropBuild(cfg, build) {
  if (build) fs.rmSync(path.join(cfg.root, "builds", build), { recursive: true, force: true });
}

export function publish(cfg, key, dir, now = Date.now()) {
  if (!key.split("#")[2]) throw new Error(`key must be <owner/repo>#<branch>#<app>, got ${key}`);
  if (!fs.existsSync(path.join(dir, "index.html"))) throw new Error(`${dir} has no index.html`);
  const build = `${slug(key)}.${now}`;
  fs.mkdirSync(path.join(cfg.root, "builds"), { recursive: true });
  fs.cpSync(dir, path.join(cfg.root, "builds", build), { recursive: true, dereference: true });
  return locked(cfg, () => {
    const slots = read(cfg);
    let port = Object.keys(slots).find((p) => slots[p].key === key);
    port ??= cfg.slotPorts.find((p) => !slots[p]);
    // All taken: reuse the slot updated longest ago.
    port ??= Object.keys(slots).sort((a, b) => slots[a].updated - slots[b].updated)[0];
    const old = slots[port];
    point(cfg, port, path.join(cfg.root, "builds", build));
    slots[port] = { key, build, updated: now };
    write(cfg, slots);
    if (old && old.build !== build) dropBuild(cfg, old.build);
    return { port: Number(port), url: urlFor(cfg, port), evicted: old && old.key !== key ? old.key : null };
  });
}

export function unpublish(cfg, prefix) {
  return locked(cfg, () => {
    const slots = read(cfg);
    const gone = Object.keys(slots).filter((p) => slots[p].key.startsWith(prefix));
    for (const p of gone) {
      fs.rmSync(path.join(cfg.root, "slots", p), { force: true });
      dropBuild(cfg, slots[p].build);
      delete slots[p];
    }
    write(cfg, slots);
    return gone.length;
  });
}

export function gc(cfg, days = 14, now = Date.now()) {
  return locked(cfg, () => {
    const slots = read(cfg);
    const old = Object.keys(slots).filter((p) => now - slots[p].updated > days * 86_400_000);
    for (const p of old) {
      fs.rmSync(path.join(cfg.root, "slots", p), { force: true });
      delete slots[p];
    }
    write(cfg, slots);
    const keep = new Set(Object.values(slots).map((s) => s.build));
    const builds = path.join(cfg.root, "builds");
    for (const b of fs.existsSync(builds) ? fs.readdirSync(builds) : []) if (!keep.has(b)) dropBuild(cfg, b);
    return old.length;
  });
}

export function markdown(cfg, prefix, note = "") {
  const slots = read(cfg);
  const rows = Object.keys(slots)
    .filter((p) => slots[p].key.startsWith(prefix))
    .map((p) => `| ${slots[p].key.slice(prefix.length)} | ${urlFor(cfg, p)} |`);
  return [
    "<!-- branch-preview -->",
    "**Preview** (open from a device on the same tailnet)",
    "",
    "| App | URL |",
    "| --- | --- |",
    ...(rows.length ? rows : ["| (none) | |"]),
    ...(note ? ["", note] : []),
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, a, b] = process.argv.slice(2);
  const cfg = config();
  try {
    if (cmd === "publish" && a && b) {
      const r = publish(cfg, a, b);
      if (r.evicted) console.error(`reused the slot of ${r.evicted}`);
      console.log(r.url);
    } else if (cmd === "unpublish" && a) console.log(`removed ${unpublish(cfg, a)}`);
    else if (cmd === "markdown" && a) console.log(markdown(cfg, a, b));
    else if (cmd === "gc") console.log(`removed ${gc(cfg, a ? Number(a) : undefined)}`);
    else if (cmd === "list") for (const [p, s] of Object.entries(read(cfg))) console.log(`${urlFor(cfg, p)}  ${s.key}`);
    else {
      console.error("usage: publish <key> <dir> | unpublish <prefix> | markdown <prefix> [note] | gc [days] | list");
      process.exit(2);
    }
  } catch (e) {
    console.error(`preview: ${e.message}`);
    process.exit(1);
  }
}
