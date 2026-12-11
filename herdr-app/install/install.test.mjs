// node --test herdr-app/install/install.test.mjs
// The installer against a stand-in Herdr app: a fake `herdr-app` on PATH and an app home in a temp folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MARK, SIDE_MARK } from "./patch.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const installer = path.join(here, "install.mjs");

// A Herdr app home with a fake herdr-app whose mod.clone {name, as} copies fixtures[name] into mods/<as>/ as both
// main.js and agents.js (the files the installer patches in sheet-tabs and sheet-side).
function fakeApp(given, { failCheck = "" } = {}) {
  const fixtures = typeof given === "string" ? { "sheet-tabs": given, "sheet-side": given } : given;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "herdr-ui-test-"));
  const home = path.join(root, "app");
  const bin = path.join(root, "bin");
  fs.mkdirSync(path.join(home, "mods"), { recursive: true });
  fs.mkdirSync(path.join(home, "layouts"), { recursive: true });
  fs.mkdirSync(bin);
  for (const [name, src] of Object.entries(fixtures)) fs.writeFileSync(path.join(root, `${name}.js`), src);
  fs.writeFileSync(path.join(bin, "herdr-app"), `#!/bin/sh
# check <dir>: ok. do mod.clone {"name":..,"as":X}: copy the fixture to mods/X.
if [ "$1" = check ]; then case "$2" in *${"$"}{FAIL_CHECK:-/nothing/}*) echo "broken" >&2; exit 1 ;; esac; exit 0; fi
if [ "$1" = do ] && [ "$2" = mod.clone ]; then
  name=$(printf '%s' "$3" | sed -n 's/.*"name":"\\([^"]*\\)".*/\\1/p')
  as=$(printf '%s' "$3" | sed -n 's/.*"as":"\\([^"]*\\)".*/\\1/p')
  mkdir -p "$HERDR_APP_HOME/mods/$as" && cp "${root}/$name.js" "$HERDR_APP_HOME/mods/$as/main.js" \\
    && cp "${root}/$name.js" "$HERDR_APP_HOME/mods/$as/agents.js" && exit 0
fi
exit 0
`);
  fs.chmodSync(path.join(bin, "herdr-app"), 0o755);
  const run = (...args) => spawnSync(process.execPath, [installer, ...args], {
    encoding: "utf8",
    env: { ...process.env, HERDR_APP_HOME: home, PATH: `${bin}:${process.env.PATH}`, FAIL_CHECK: failCheck },
  });
  return { root, home, run };
}

test("--refresh on a Herdr whose tab bar moved on keeps the working tab bar", () => {
  const app = fakeApp("export default class NewTabs {}\n");
  const tabs = path.join(app.home, "mods/inbox-tabs");
  fs.mkdirSync(tabs);
  fs.writeFileSync(path.join(tabs, "main.js"), `${MARK}\nworking\n`);
  const r = app.run("--panel", "--refresh");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /isn't where it was.*The current inbox-tabs is unchanged/s);
  assert.equal(fs.readFileSync(path.join(tabs, "main.js"), "utf8"), `${MARK}\nworking\n`);
  assert.ok(!fs.existsSync(path.join(app.home, "mods/inbox-tabs-next")), "no half-built clone left");
  fs.rmSync(app.root, { recursive: true, force: true });
});

test("a folder the kit didn't install is refused and left alone; --force replaces it", () => {
  const app = fakeApp("");
  const say = path.join(app.home, "mods/say");
  fs.mkdirSync(say);
  fs.writeFileSync(path.join(say, "main.js"), "mine\n");
  const r = app.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /wasn't installed by the kit/);
  assert.equal(fs.readFileSync(path.join(say, "main.js"), "utf8"), "mine\n");
  const forced = app.run("--force");
  assert.equal(forced.status, 0, forced.stderr);
  assert.ok(fs.existsSync(path.join(say, ".lead-harness")));
  // Installed by the kit now: a plain rerun replaces it without --force.
  assert.equal(app.run().status, 0);
  fs.rmSync(app.root, { recursive: true, force: true });
});

test("mods record the kit version; an older kit is refused, --force goes back", () => {
  const app = fakeApp("");
  const version = fs.readFileSync(path.join(here, "../../VERSION"), "utf8").trim();
  const stamp = (m) => path.join(app.home, "mods", m, ".lead-harness-version");
  const first = app.run();
  assert.equal(first.status, 0, first.stderr);
  assert.equal(fs.readFileSync(stamp("say"), "utf8").trim(), version);
  assert.equal(app.run().status, 0, "the same version installs again");
  // As if a newer kit had installed lead-inbox: this kit must not replace either mod.
  fs.writeFileSync(stamp("lead-inbox"), "999.0\n");
  fs.writeFileSync(path.join(app.home, "mods/say/main.js"), "newer\n");
  const r = app.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /lead-inbox is installed from kit 999\.0, newer than this kit/);
  assert.equal(fs.readFileSync(path.join(app.home, "mods/say/main.js"), "utf8"), "newer\n", "nothing replaced");
  const forced = app.run("--force");
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal(fs.readFileSync(stamp("lead-inbox"), "utf8").trim(), version);
  fs.rmSync(app.root, { recursive: true, force: true });
});

test("--refresh whose new tab bar fails herdr-app check keeps the working one", async () => {
  const shipped = path.join(process.env.HERDR_APP_HOME || path.join(os.homedir(), ".config/herdr-app"), "mods/sheet-tabs/main.js");
  if (!fs.existsSync(shipped)) return; // needs a real tab bar to patch
  const app = fakeApp(fs.readFileSync(shipped, "utf8"), { failCheck: "inbox-tabs-next" });
  const tabs = path.join(app.home, "mods/inbox-tabs");
  fs.mkdirSync(tabs);
  fs.writeFileSync(path.join(tabs, "main.js"), `${MARK}\nworking\n`);
  const r = app.run("--panel", "--refresh");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /check .*inbox-tabs-next failed.*The current inbox-tabs is unchanged/s);
  assert.equal(fs.readFileSync(path.join(tabs, "main.js"), "utf8"), `${MARK}\nworking\n`);
  assert.ok(!fs.existsSync(path.join(app.home, "mods/inbox-tabs-next")));
  fs.rmSync(app.root, { recursive: true, force: true });
});

test("a staging folder that isn't the installer's leftover is refused and left alone", () => {
  const app = fakeApp("x");
  const stage = path.join(app.home, "mods/inbox-tabs-next");
  fs.mkdirSync(stage);
  fs.writeFileSync(path.join(stage, "main.js"), "someone's\n");
  const r = app.run("--panel", "--refresh");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /isn't a leftover of this installer/);
  assert.equal(fs.readFileSync(path.join(stage, "main.js"), "utf8"), "someone's\n");
  fs.rmSync(app.root, { recursive: true, force: true });
});

test("--refresh on a Herdr whose sidebar moved on keeps the working sidebar", () => {
  const shipped = path.join(process.env.HERDR_APP_HOME || path.join(os.homedir(), ".config/herdr-app"), "mods/sheet-tabs/main.js");
  if (!fs.existsSync(shipped)) return; // the tab bar must patch for the sidebar to be reached
  const app = fakeApp({ "sheet-tabs": fs.readFileSync(shipped, "utf8"), "sheet-side": "export class NewSidebar {}\n" });
  const side = path.join(app.home, "mods/inbox-side");
  fs.mkdirSync(side);
  fs.writeFileSync(path.join(side, "agents.js"), `${SIDE_MARK}\nworking\n`);
  const r = app.run("--panel", "--refresh");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /sidebar's agent row label isn't where it was.*The current inbox-side is unchanged/s);
  assert.equal(fs.readFileSync(path.join(side, "agents.js"), "utf8"), `${SIDE_MARK}\nworking\n`);
  assert.ok(!fs.existsSync(path.join(app.home, "mods/inbox-side-next")));
  fs.rmSync(app.root, { recursive: true, force: true });
});
