// node --test herdr-app/install/patch.test.mjs
// Runs against this machine's Herdr app files when they're there (HERDR_APP_HOME, else ~/.config/herdr-app),
// so a Herdr update that moves a patched passage fails here before it fails in run-herdr-ui.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MARK, SIDE_MARK, tabsSource, sideSource, layoutWithInbox } from "./patch.mjs";

const home = process.env.HERDR_APP_HOME || path.join(os.homedir(), ".config/herdr-app");
const shippedTabs = path.join(home, "mods/sheet-tabs/main.js");
const shippedMain = path.join(home, "layouts/main.json");
const shippedSide = path.join(home, "mods/sheet-side/agents.js");
const have = (p) => fs.existsSync(p);

test("the shipped tab bar takes the patch once, and a second run changes nothing", { skip: !have(shippedTabs) && "no Herdr app here" }, () => {
  const src = fs.readFileSync(shippedTabs, "utf8");
  const once = tabsSource(src);
  assert.notEqual(once, src);
  assert.equal(once.split(MARK).length - 1, 1);
  assert.ok(once.includes('panelButton("inbox", "Inbox"'));
  assert.equal(tabsSource(once), once);
});

test("a tab bar that moved on is refused, naming what's missing", () => {
  assert.throws(() => tabsSource("export default class X {}"), /enabled panels isn't where it was/);
});

test("the shipped main layout gets one inbox panel and the inbox tab bar", { skip: !have(shippedMain) && "no Herdr app here" }, () => {
  const main = JSON.parse(fs.readFileSync(shippedMain, "utf8"));
  const { layout, changed } = layoutWithInbox(main);
  assert.ok(changed);
  const text = JSON.stringify(layout);
  assert.equal(text.split('"mod":"lead-inbox"').length - 1, 1);
  assert.ok(text.includes('"mod":"inbox-tabs"') && !text.includes('"mod":"sheet-tabs"'));
  assert.ok(text.includes('"mod":"inbox-side"') && !text.includes('"mod":"sheet-side"'));
  const again = layoutWithInbox(layout);
  assert.equal(again.changed, false);
  assert.deepEqual(again.layout, layout);
  assert.ok(JSON.stringify(main).includes('"mod":"sheet-tabs"'), "the input isn't modified");
});

test("a layout without a side panel is refused", () => {
  assert.throws(() => layoutWithInbox({ root: { type: "column", children: [] } }), /0 side panel stacks/);
});

test("the shipped sidebar takes the pane-name patch once", { skip: !have(shippedSide) && "no Herdr app here" }, () => {
  const src = fs.readFileSync(shippedSide, "utf8");
  const once = sideSource(src);
  assert.equal(once.split(SIDE_MARK).length - 1, 1);
  assert.ok(once.includes("a.pane_name ? a.pane_name : shownLabel"));
  assert.equal(sideSource(once), once);
  // The patched line keeps its meaning: a tab number becomes the pane name, anything else stays.
  const pick = (shownLabel, a) => (/^\d+$/.test(shownLabel) && a.pane_name ? a.pane_name : shownLabel);
  assert.equal(pick("1", { pane_name: "inbox work" }), "inbox work");
  assert.equal(pick("1", { pane_name: null }), "1");
  assert.equal(pick("Fix the nav", { pane_name: "inbox work" }), "Fix the nav");
});
