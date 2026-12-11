// run-herdr-ui: install the kit's Herdr app mods on this machine, and optionally the Inbox side panel and a key.
// Usage: node install.mjs [--panel] [--refresh] [--key <chord>]
//   (no flags)    copy lead-inbox and say into the Herdr app's mods (palette: "Lead inbox", "Message a session…")
//   --panel       also show the Inbox beside Files and Changes: a clone of the main layout (main-inbox), of the
//                 tab bar (inbox-tabs) with an Inbox button, and of the sidebar (inbox-side), whose Agents list
//                 shows a pane's name where it would show a tab number. Switches the window to main-inbox.
//   --refresh     with --panel: re-clone the tab bar and sidebar from this Herdr version (after a Herdr update)
//   --force       replace a folder of the same name the kit didn't install (no .lead-harness file, or no patch),
//                 or mods installed from a newer kit than this one
//   --key <chord> bind the chord (e.g. cmd-shift-m) to Message a session. Editing keys.json makes it personal:
//                 Herdr stops adding new default shortcuts to it on upgrade.
// Safe to run again. Needs the Herdr app (herdr-app) on PATH; --panel needs its window open.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MARK, SIDE_MARK, tabsSource, sideSource, layoutWithInbox } from "./patch.mjs";

const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const home = process.env.HERDR_APP_HOME || path.join(os.homedir(), ".config/herdr-app");
const MODS = ["lead-inbox", "say"];
const LAYOUT = "main-inbox";
const TABS = "inbox-tabs";
const SIDE = "inbox-side";

const say = (s) => console.log(s);
const die = (s) => { console.error(`error: ${s}`); process.exit(1); };

const args = process.argv.slice(2);
const opt = { panel: false, refresh: false, force: false, key: null };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--panel") opt.panel = true;
  else if (a === "--refresh") opt.refresh = true;
  else if (a === "--force") opt.force = true;
  else if (a === "--key") { opt.key = args[++i]; if (!opt.key) die("--key needs a chord, e.g. cmd-shift-m"); }
  else if (a === "-h" || a === "--help") { say(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\nimport")[0].replace(/^\/\/ ?/gm, "")); process.exit(0); }
  else die(`unknown argument ${a} (--help)`);
}
if (opt.refresh && !opt.panel) die("--refresh goes with --panel");

function app(...a) {
  const r = spawnSync("herdr-app", a, { encoding: "utf8" });
  if (r.error) die("herdr-app isn't on PATH: install the Herdr app and open it once");
  return r;
}
function appDo(command, json) {
  const r = app("do", command, JSON.stringify(json));
  if (r.status !== 0) die(`herdr-app do ${command} failed (is the Herdr window open?): ${(r.stderr || r.stdout).trim()}`);
}
function checkResult(dir) {
  const r = app("check", dir);
  return r.status === 0 ? null : `herdr-app check ${dir} failed:\n${(r.stdout + r.stderr).trim()}`;
}
function check(dir) {
  const err = checkResult(dir);
  if (err) die(err);
}

// A clone of one of Herdr's shipped mods, patched. Builds the new copy beside the current one and swaps only once
// it's patched and checked, so a Herdr version the patch doesn't fit leaves the working one in place.
function clonePatched({ from, as, file, mark, patch, what }) {
  const dir = path.join(home, "mods", as);
  const ours = (d) => {
    const f = path.join(d, file);
    return fs.existsSync(f) && fs.readFileSync(f, "utf8").includes(mark);
  };
  if (fs.existsSync(dir) && !ours(dir) && !opt.force) {
    die(`${dir} exists without the kit's patch: move it aside, or run again with --force to replace it`);
  }
  if (fs.existsSync(dir) && ours(dir) && !opt.refresh) {
    check(dir);
    say(`mod ${as}: ${what} (already)`);
    return;
  }
  const keep = fs.existsSync(dir) ? `The current ${as} is unchanged.` : "Nothing else was changed.";
  const next = `${as}-next`;
  const nextDir = path.join(home, "mods", next);
  if (fs.existsSync(nextDir)) {
    // A leftover from an interrupted run is a clone of `from`; anything else there is someone's own mod.
    const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(nextDir, "mod.json"), "utf8")); } catch { return null; } })();
    if (meta?.cloned_from?.name !== from) die(`${nextDir} exists and isn't a leftover of this installer: move it aside`);
    fs.rmSync(nextDir, { recursive: true, force: true });
  }
  appDo("mod.clone", { name: from, as: next });
  let patched;
  try {
    patched = patch(fs.readFileSync(path.join(nextDir, file), "utf8"));
  } catch (e) {
    fs.rmSync(nextDir, { recursive: true, force: true });
    die(`${e.message}. ${keep}`);
  }
  fs.writeFileSync(path.join(nextDir, file), patched);
  // mod.clone wrote the clone's own name into its asset paths and overlay names: give them the final name.
  for (const f of fs.readdirSync(nextDir)) {
    const p = path.join(nextDir, f);
    if (!/\.(js|json|svg)$/.test(f) || /gpui-kit\.d\.ts|jsconfig\.json/.test(f)) continue;
    const text = fs.readFileSync(p, "utf8");
    if (text.includes(next)) fs.writeFileSync(p, text.split(next).join(as));
  }
  const bad = checkResult(nextDir);
  if (bad) {
    fs.rmSync(nextDir, { recursive: true, force: true });
    die(`${bad}\n${keep}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.renameSync(nextDir, dir);
  say(`mod ${as}: ${what}, cloned from this Herdr version`);
}

if (!fs.existsSync(path.join(home, "mods"))) die(`no Herdr app home at ${home}: open the Herdr app once first`);

// 1. The kit's mods: the kit is their source, so they're replaced whole (tests stay in the kit). Each records the
// kit version it came from, so an older copy of the kit (a repo's docs/harness not yet updated) can't downgrade them.
const VERSION_FILE = ".lead-harness-version";
const version = fs.readFileSync(path.join(kit, "..", "VERSION"), "utf8").trim();
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
for (const name of MODS) {
  const f = path.join(home, "mods", name, VERSION_FILE);
  const had = fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim() : null;
  if (had && newer(had, version) && !opt.force) {
    die(`${name} is installed from kit ${had}, newer than this kit (${version}): run the installer from the newer kit, or again with --force to go back to ${version}`);
  }
}
for (const name of MODS) {
  const from = path.join(kit, name);
  const to = path.join(home, "mods", name);
  // Replace only what the kit put there: a folder of the same name without the kit's marker is someone's own mod.
  if (fs.existsSync(to) && !fs.existsSync(path.join(to, ".lead-harness")) && !opt.force) {
    die(`${to} exists and wasn't installed by the kit (no .lead-harness file): move it aside, or run again with --force to replace it`);
  }
  fs.rmSync(to, { recursive: true, force: true });
  // Not the tests, nor what `herdr-app check` writes into a folder it checks (its type files).
  fs.cpSync(from, to, { recursive: true, filter: (p) => !/(\.test\.m?js|gpui-kit\.d\.ts|jsconfig\.json)$/.test(p) });
  fs.writeFileSync(path.join(to, VERSION_FILE), `${version}\n`);
  check(to);
  say(`mod ${name}: installed from kit ${version}`);
}

// 2. The side panel.
if (opt.panel) {
  clonePatched({ from: "sheet-tabs", as: TABS, file: "main.js", mark: MARK, patch: tabsSource, what: "Herdr's tab bar, with an Inbox button" });
  clonePatched({ from: "sheet-side", as: SIDE, file: "agents.js", mark: SIDE_MARK, patch: sideSource, what: "Herdr's sidebar, with pane names in the Agents list" });

  const layoutFile = path.join(home, "layouts", `${LAYOUT}.json`);
  if (!fs.existsSync(layoutFile)) appDo("layout.clone", { name: "main", as: LAYOUT });
  const before = JSON.parse(fs.readFileSync(layoutFile, "utf8"));
  let result;
  try { result = layoutWithInbox(before, TABS, SIDE); } catch (e) { die(`${layoutFile}: ${e.message}`); }
  if (result.changed) fs.writeFileSync(layoutFile, `${JSON.stringify(result.layout, null, 2)}\n`);
  appDo("layout.switch", { name: LAYOUT });
  await new Promise((r) => setTimeout(r, 1500));
  const err = path.join(home, "layouts", `${LAYOUT}.error`);
  if (fs.existsSync(err)) die(`Herdr refused ${layoutFile}: ${fs.readFileSync(err, "utf8").trim()}`);
  say(`layout ${LAYOUT}: main with an Inbox panel, shown now (back: herdr-app do layout.switch '{"name":"main"}')`);
}

// 3. The key.
if (opt.key) {
  const keysFile = path.join(home, "keys.json");
  const keys = JSON.parse(fs.readFileSync(keysFile, "utf8"));
  keys.global ??= {};
  const want = "mod.open:say";
  const had = keys.global[opt.key];
  if (had && had !== want) die(`${opt.key} is already bound to ${JSON.stringify(had)} in ${keysFile}; pick another chord`);
  if (had !== want) {
    keys.global[opt.key] = want;
    fs.writeFileSync(keysFile, `${JSON.stringify(keys, null, 2)}\n`);
  }
  await new Promise((r) => setTimeout(r, 1000));
  if (fs.existsSync(path.join(home, "keys.error"))) die(`Herdr refused keys.json: ${fs.readFileSync(path.join(home, "keys.error"), "utf8").trim()}`);
  say(`key ${opt.key}: Message a session (keys.json is now yours; new default shortcuts on upgrade need adding by hand)`);
}
