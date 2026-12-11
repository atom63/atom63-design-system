// node --test herdr-app/lead-inbox/inbox.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, update, transition, CardChanged, message, recipient, counts, repoState, leadStatus, imagePath, imageSize, fitInside, summary, cardTime, ago, matches, machineOf, qualify, fromBase64, landed } from "./inbox.js";

const FILE = `# Inbox
lead: t12

## l1 Land website-nav?
from: website-nav
status: open
detail: Checks pass.
draft:
  Land website-nav at 3f2a1c,
  as reviewed.
log: 10:30 lead drafted

## l2 Pick a hero
to: t5k
draft: Take B.
extra: kept
`;

test("parses cards, multi-line drafts, defaults and the lead", () => {
  const box = parse(FILE);
  assert.equal(box.lead, "t12");
  assert.deepEqual(box.cards.map((c) => c.id), ["l1", "l2"]);
  const [a, b] = box.cards;
  assert.equal(a.title, "Land website-nav?");
  assert.equal(a.draft, "Land website-nav at 3f2a1c,\nas reviewed.");
  assert.equal(a.to, "lead");
  assert.deepEqual(a.log, ["10:30 lead drafted"]);
  assert.equal(b.status, "open");
  assert.equal(b.fields.extra, "kept");
  assert.equal(recipient(box, a), "t12");
  assert.equal(recipient(box, b), "t5k");
});

test("update changes only the card's status and appends one log line", () => {
  const out = update(FILE, "l1", "sent", "10:37 user sent: Land it");
  const before = FILE.split("\n");
  const after = out.split("\n");
  assert.equal(after.length, before.length + 1);
  assert.equal(after[5], "status: sent");
  assert.equal(after[11], "log: 10:37 user sent: Land it");
  assert.equal(after[12], "");
  // Everything else is byte-identical.
  const rest = after.filter((_, i) => i !== 5 && i !== 11);
  assert.deepEqual(rest, before.filter((_, i) => i !== 5));
  assert.equal(parse(out).cards[0].status, "sent");
});

test("update adds a status line when the card has none, at the end of the file too", () => {
  const out = update(FILE, "l2", "done", "x");
  const box = parse(out);
  assert.equal(box.cards[1].status, "done");
  assert.deepEqual(box.cards[1].log, ["x"]);
  assert.equal(box.cards[0].status, "open");
  assert.ok(out.endsWith("\n"));
});

test("update refuses an unknown card or status", () => {
  assert.throws(() => update(FILE, "l9", "done"), /no card l9/);
  assert.throws(() => update(FILE, "l1", "maybe"), /unknown status/);
});

test("a message is one line, tagged with the card", () => {
  const c = parse(FILE).cards[0];
  assert.equal(message(c, "send", c.draft), "User: [l1] Land website-nav at 3f2a1c, / as reviewed.");
  assert.equal(message(c, "comment", "wait for the mobile shot"), "User: [l1] comment on your draft: wait for the mobile shot");
});

test("leadStatus", () => {
  const live = { address: "t1x", state: "live" };
  const claude = { address: "t1x", app: "claude-code", tab_name: "2", title: "atom63-tools 开发", pane_name: null };
  assert.deepEqual(leadStatus(null, null, null), { warn: "no lead yet" });
  assert.deepEqual(leadStatus("t4", undefined, undefined), { address: "t4", warn: "lead t4 is gone" });
  assert.deepEqual(leadStatus("t4", { address: "t4", state: "finished" }, undefined), { address: "t4", warn: "lead t4 is gone" });
  assert.deepEqual(leadStatus("t1x", live, undefined), { address: "t1x", warn: "lead t1x has no agent" });
  assert.deepEqual(leadStatus("t1x", live, { ...claude, app: null }), { address: "t1x", warn: "lead t1x has no agent" });
  assert.deepEqual(leadStatus("t1x", live, claude), { address: "t1x", name: "atom63-tools 开发" });
  assert.deepEqual(leadStatus("t1x", live, { ...claude, title: "", pane_name: "website-nav" }), { address: "t1x", name: "website-nav" });
  assert.deepEqual(leadStatus("t1x", live, { ...claude, title: "" }), { address: "t1x", name: null }, "a tab number is no name");
  assert.deepEqual(leadStatus("t1x", live, { ...claude, title: "", tab_name: "tools" }), { address: "t1x", name: "tools" });
});

test("repoState", () => {
  const ok = { address: "t12", name: "website 开发" };
  assert.deepEqual(repoState(parse(null), null, ok), [null, "no inbox.md yet"]);
  assert.deepEqual(repoState(parse("lead:\n"), "lead:\n", { warn: "no lead yet" }), ["no lead yet", "no cards"]);
  assert.deepEqual(repoState(parse(FILE), FILE, ok), [null, "website 开发 · t12 · 2 need you"]);
  assert.deepEqual(repoState(parse(FILE), FILE, { address: "t12" }), [null, "lead t12 · 2 need you"]);
  assert.deepEqual(repoState(parse(FILE), FILE, { address: "t12", warn: "lead t12 is gone" }), ["lead t12 is gone", "2 need you"]);
  const one = "lead: t1x\n\n## l1 A?\nstatus: open\n\n## l2 B?\nstatus: sent\n\n## l3 C?\nstatus: done\n\n## l4 D?\nstatus: dropped\n";
  assert.deepEqual(repoState(parse(one), one, { address: "t1x" }), [null, "lead t1x · 1 needs you · 1 waiting · 2 resolved"]);
});

test("counts", () => {
  const out = update(update(FILE, "l1", "sent", ""), "l2", "dropped", "");
  assert.deepEqual(counts(parse(FILE)), { open: 2, waiting: 0, closed: 0 });
  assert.deepEqual(counts(parse(out)), { open: 0, waiting: 1, closed: 1 });
});

test("an empty or missing file is an empty inbox", () => {
  assert.deepEqual(parse(null), { lead: null, cards: [] });
  assert.deepEqual(parse("# Inbox\n"), { lead: null, cards: [] });
});

test("multi-line fields keep deeper indents and blank lines inside them", () => {
  const box = parse("## l1 Q\ndraft:\n  Run:\n    npm test\n\n  Then land.\nstatus: sent\n\n## l2 R\n");
  assert.equal(box.cards[0].draft, "Run:\n  npm test\n\nThen land.");
  assert.equal(box.cards[0].status, "sent");
  assert.equal(box.cards[1].id, "l2");
});

test("a CRLF file parses like LF and stays CRLF when updated", () => {
  const crlf = "lead: t1\r\n## l1 Q\r\nstatus: sent\r\ndraft: Go\r\n";
  const box = parse(crlf);
  assert.equal(box.lead, "t1");
  assert.equal(box.cards[0].status, "sent");
  assert.equal(box.cards[0].draft, "Go");
  const out = update(crlf, "l1", "done", "x");
  assert.equal(out, "lead: t1\r\n## l1 Q\r\nstatus: done\r\ndraft: Go\r\nlog: x\r\n");
});

test("transition refuses a card that changed since it was seen", () => {
  const open = transition(FILE, "l1", { from: "open", draft: parse(FILE).cards[0].draft }, "sent", "sent");
  assert.equal(parse(open).cards[0].status, "sent");
  // A second press, or another view, from the same open state:
  assert.throws(() => transition(open, "l1", { from: "open" }, "sent", "again"), CardChanged);
  // The lead redrafted in between:
  const redrafted = FILE.replace("Land website-nav at 3f2a1c,", "Land website-nav at 9e8d7c,");
  assert.throws(() => transition(redrafted, "l1", { from: "open", draft: parse(FILE).cards[0].draft }, "sent", "x"), /draft changed/);
  // A rollback only undoes our own step: the lead dropped it meanwhile.
  const dropped = update(open, "l1", "dropped", "lead dropped");
  assert.throws(() => transition(dropped, "l1", { from: "sent" }, "open", "reopened"), /dropped now/);
  assert.throws(() => transition(FILE, "l9", { from: "open" }, "sent", ""), /no longer in the inbox/);
});

test("transition refuses a changed recipient, and a rollback after anything else happened", () => {
  const seen = parse(FILE).cards[0];
  const moved = FILE.replace("lead: t12", "lead: t40");
  assert.throws(() => transition(moved, "l1", { from: "open", draft: seen.draft, recipient: "t12" }, "sent", "x"), /goes to t40 now/);
  // Send A wrote its line; then the lead reopened and send B went out. A's rollback must not undo B.
  const a = transition(FILE, "l1", { from: "open" }, "sent", "A sent");
  const b = update(update(a, "l1", "open", "lead reopened"), "l1", "sent", "B sent");
  assert.throws(() => transition(b, "l1", { from: "sent", lastLog: "A sent" }, "open", "A failed"), /changed after that/);
  // With nothing after A's line, A's rollback goes through.
  assert.equal(parse(transition(a, "l1", { from: "sent", lastLog: "A sent" }, "open", "A failed")).cards[0].status, "open");
});

test("images: one per line, an optional label, and where each file is", () => {
  const box = parse("## l1 Pick\nimages:\n  renders/a.png | A · Current\n  /tmp/b.png\n  ~/shots/c.png | C | wide\ndraft: A\n\n## l2 None\n");
  const [a, b] = box.cards;
  assert.deepEqual(a.images, [
    { path: "renders/a.png", label: "A · Current" },
    { path: "/tmp/b.png", label: "b.png" },
    { path: "~/shots/c.png", label: "C | wide" },
  ]);
  assert.equal(a.draft, "A");
  assert.deepEqual(b.images, []);
  assert.equal(imagePath("renders/a.png", "/r/repo/", "/u"), "/r/repo/renders/a.png");
  assert.equal(imagePath("/tmp/b.png", "/r/repo", "/u"), "/tmp/b.png");
  assert.equal(imagePath("~/shots/c.png", "/r/repo", "/u"), "/u/shots/c.png");
  const one = parse("## l3 X\nimages: renders/x.png\n").cards[0];
  assert.deepEqual(one.images, [{ path: "renders/x.png", label: "x.png" }]);
});

test("imageSize reads PNG, GIF and JPEG headers; anything else is null", () => {
  const png = new Uint8Array(32); png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  png.set([0, 0, 5, 160], 16); png.set([0, 0, 3, 132], 20); // 1440 x 900
  assert.deepEqual(imageSize(png), { w: 1440, h: 900 });
  const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x40, 0x01, 0xf0, 0x00, 0, 0]); // 320 x 240
  assert.deepEqual(imageSize(gif), { w: 320, h: 240 });
  // SOI, an APP0 segment of 16 bytes, then SOF0 with height 600, width 800.
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...new Array(14).fill(0), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, 0x03, 0x20, 0x03]);
  assert.deepEqual(imageSize(jpg), { w: 800, h: 600 });
  assert.equal(imageSize(new Uint8Array([1, 2, 3])), null);
});

test("fitInside shows the whole image, keeps its ratio, never upscales", () => {
  assert.deepEqual(fitInside(1440, 3000, 1300, 1000), { w: 480, h: 1000 });
  assert.deepEqual(fitInside(3000, 1000, 1500, 1000), { w: 1500, h: 500 });
  assert.deepEqual(fitInside(400, 300, 1300, 1000), { w: 400, h: 300 });
});

test("summary: the detail's first sentence, else the sender", () => {
  const [a, b] = parse(FILE).cards;
  assert.equal(summary(a), "Checks pass.");
  assert.equal(summary({ ...a, detail: "Two shots. Pick one." }), "Two shots.");
  assert.equal(summary({ ...a, detail: "无标点也行" }), "无标点也行");
  assert.equal(summary({ ...b, from: "nav" }), "from nav");
  assert.equal(summary(b), "");
});

test("cardTime and ago", () => {
  const c = { log: ["10:30 lead drafted", "2026-12-04 10:37 lead drafted"] };
  const t = cardTime(c);
  assert.equal(new Date(t).getHours(), 10);
  assert.equal(new Date(t).getMinutes(), 37);
  assert.equal(cardTime({ log: [] }), null);
  assert.equal(ago(null, 0), "");
  assert.equal(ago(0, 30e3), "now");
  assert.equal(ago(0, 5 * 60e3), "5m");
  assert.equal(ago(0, 3 * 3600e3), "3h");
  assert.equal(ago(0, 2 * 86400e3), "2d");
});

test("matches: every word, any field, case ignored", () => {
  const [a] = parse(FILE).cards;
  assert.ok(matches(a, ""));
  assert.ok(matches(a, "LAND 3f2a1c"));
  assert.ok(matches(a, "l1 website"));
  assert.ok(!matches(a, "land hero"));
});

test("machineOf and qualify", () => {
  assert.equal(machineOf("t4"), null);
  assert.equal(machineOf("mini/t4"), "mini");
  assert.equal(machineOf(undefined), null);
  assert.equal(qualify("t4", "mini"), "mini/t4");
  assert.equal(qualify("t4", null), "t4");
  assert.equal(qualify("other/t4", "mini"), "other/t4");
  assert.equal(qualify(null, "mini"), null);
});

test("fromBase64 matches Buffer, padded or not, wrapped lines too", () => {
  for (const len of [0, 1, 2, 3, 4, 5, 57, 200]) {
    const bytes = Uint8Array.from({ length: len }, (_x, i) => (i * 37 + 11) & 255);
    const b64 = Buffer.from(bytes).toString("base64");
    assert.deepEqual([...fromBase64(b64)], [...bytes]);
    assert.deepEqual([...fromBase64(b64.replace(/=+$/, ""))], [...bytes]);
    assert.deepEqual([...fromBase64(b64.replace(/(.{76})/g, "$1\n"))], [...bytes]);
  }
});

test("update keeps each line's own ending in a mixed file", () => {
  const mixed = "# Inbox\r\nlead: t1\n\n## l1 Q?\r\nstatus: open\nlog: a\r\n\n## l2 R?\nstatus: open\n";
  const out = update(mixed, "l1", "sent", "b");
  assert.equal(out, "# Inbox\r\nlead: t1\n\n## l1 Q?\r\nstatus: sent\nlog: a\r\nlog: b\r\n\n## l2 R?\nstatus: open\n");
  // A last card with no final newline stays without one.
  assert.equal(update("## l1 Q?\nstatus: open", "l1", "done", "x"), "## l1 Q?\nstatus: done\nlog: x");
});

test("landed: our write is the card's latest step", () => {
  const after = update(FILE, "l1", "sent", "11:00 user sent: Land it\nnow");
  assert.ok(landed(after, "l1", "sent", "11:00 user sent: Land it\nnow"));
  assert.ok(!landed(FILE, "l1", "sent", "11:00 user sent: Land it"));
  assert.ok(!landed(update(after, "l1", "done", "11:01 lead landed"), "l1", "sent", "11:00 user sent: Land it\nnow"));
  assert.ok(!landed(after, "l9", "sent", "x"));
});
