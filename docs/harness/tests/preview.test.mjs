// preview/publish.mjs and preview/serve.mjs: slots, eviction, cleanup, path handling and redirects. Run: node --test tests/preview.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config, publish, unpublish, gc, markdown, read } from "../preview/publish.mjs";

function setup(ports = "9100-9102") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "preview-"));
  const cfg = config({ PREVIEW_ROOT: root, PREVIEW_PORTS: ports, PREVIEW_BASE_URL: "https://mini.example.ts.net/" });
  const build = (name) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "build-"));
    fs.writeFileSync(path.join(dir, "index.html"), name);
    return dir;
  };
  const served = (port) => fs.readFileSync(path.join(root, "slots", String(port), "index.html"), "utf8");
  return { root, cfg, build, served };
}

test("a key keeps its slot, and a new build replaces the old one", () => {
  const { root, cfg, build, served } = setup();
  const a = publish(cfg, "o/r#feat#docs", build("one"), 1);
  assert.equal(a.url, "https://mini.example.ts.net:9101/");
  const again = publish(cfg, "o/r#feat#docs", build("two"), 2);
  assert.equal(again.port, 9101);
  assert.equal(served(9101), "two");
  assert.equal(fs.readdirSync(path.join(root, "builds")).length, 1);
});

test("a full set of slots reuses the one updated longest ago", () => {
  const { cfg, build, served } = setup();
  publish(cfg, "o/r#a#docs", build("a"), 1);
  publish(cfg, "o/r#b#docs", build("b"), 2);
  const c = publish(cfg, "o/r#c#docs", build("c"), 3);
  assert.equal(c.port, 9101);
  assert.equal(c.evicted, "o/r#a#docs");
  assert.equal(served(9101), "c");
});

test("unpublish drops a branch's slots only", () => {
  const { cfg, build } = setup("9100-9104");
  publish(cfg, "o/r#feat#docs", build("1"), 1);
  publish(cfg, "o/r#feat#storybook", build("2"), 1);
  publish(cfg, "o/r#feat-2#docs", build("3"), 1);
  assert.equal(unpublish(cfg, "o/r#feat#"), 2);
  assert.deepEqual(Object.values(read(cfg)).map((s) => s.key), ["o/r#feat-2#docs"]);
});

test("gc drops stale slots and orphaned builds", () => {
  const { root, cfg, build } = setup();
  publish(cfg, "o/r#old#docs", build("1"), 0);
  publish(cfg, "o/r#new#docs", build("2"), 20 * 86_400_000);
  fs.mkdirSync(path.join(root, "builds", "orphan"));
  assert.equal(gc(cfg, 14, 21 * 86_400_000), 1);
  assert.equal(fs.readdirSync(path.join(root, "builds")).length, 1);
});

test("the comment lists the branch's apps", () => {
  const { cfg, build } = setup();
  publish(cfg, "o/r#feat#docs", build("1"), 1);
  const md = markdown(cfg, "o/r#feat#");
  assert.match(md, /^<!-- branch-preview -->/);
  assert.match(md, /\| docs \| https:\/\/mini\.example\.ts\.net:9101\/ \|/);
});

test("a build with no index.html or a bad key is refused", () => {
  const { cfg } = setup();
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "empty-"));
  assert.throws(() => publish(cfg, "o/r#feat#docs", empty), /no index.html/);
  assert.throws(() => publish(cfg, "o/r#feat", empty), /key must be/);
});

test("serve resolves files, client routes and refuses escapes", async () => {
  const { resolve } = await import("../preview/serve.mjs");
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "site-"));
  fs.writeFileSync(path.join(base, "index.html"), "x");
  fs.mkdirSync(path.join(base, "assets"));
  fs.writeFileSync(path.join(base, "assets", "a.js"), "x");
  assert.equal(resolve(base, "/assets/a.js"), path.join(base, "assets", "a.js"));
  assert.equal(resolve(base, "/docs/colors?x=1"), path.join(base, "index.html"));
  assert.equal(resolve(base, "/missing.js"), null);
  // ".." can't climb out of the build: the path stays inside it and, with no file there, gets the app shell.
  for (const escape of ["/../../etc/passwd", "/%2e%2e/%2e%2e/etc/hosts", "/..%2f..%2fetc/hosts"]) {
    assert.equal(resolve(base, escape), path.join(base, "index.html"), escape);
  }
  assert.equal(resolve(base, "/%zz"), null);
});

test("a missing file under a redirect prefix goes to the bucket, everything else stays local", async () => {
  const { redirect } = await import("../preview/serve.mjs");
  const spec = "/images/work/=https://media.example.com/images/work/ /timeline/=https://media.example.com/timeline/";
  assert.equal(redirect("/images/work/a/b.webp?v=2", spec), "https://media.example.com/images/work/a/b.webp");
  assert.equal(redirect("/timeline/x.mp4", spec), "https://media.example.com/timeline/x.mp4");
  assert.equal(redirect("/images/home/c.webp", spec), null);
  assert.equal(redirect("/images/work/a.webp", undefined), null);
  assert.equal(redirect("/images/work/a.webp", "=https://bad.example.com/"), null);
});

test("the index lists slots newest first, by branch, repo and app", async () => {
  const { rows } = await import("../preview/serve.mjs");
  const { cfg, build } = setup();
  publish(cfg, "o/r#feat/a#docs", build("a"), 1);
  publish(cfg, "o/r#feat/b#web", build("b"), 2);
  assert.deepEqual(rows(read(cfg)), [
    { title: "feat/b", note: "r · web", port: 9102, time: 2 },
    { title: "feat/a", note: "r · docs", port: 9101, time: 1 },
  ]);
});

test("PREVIEW_HOME sends the index page elsewhere, and only that page", async (t) => {
  const { root } = setup();
  const server = spawn(process.execPath, [fileURLToPath(new URL("../preview/serve.mjs", import.meta.url))], {
    env: { ...process.env, PREVIEW_ROOT: root, PREVIEW_PORTS: "19100-19101", PREVIEW_HOME: "https://example.com/#list" },
  });
  t.after(() => server.kill());
  await once(server.stdout, "data");
  const get = (p) => fetch(`http://127.0.0.1:19100${p}`, { redirect: "manual" });
  const home = await get("/");
  assert.equal(home.status, 302);
  assert.equal(home.headers.get("location"), "https://example.com/#list");
  assert.deepEqual(await (await get("/hub.json")).json(), { recent: [] });
  assert.match(await (await get("/index")).text(), /<h1>Previews/);
});
