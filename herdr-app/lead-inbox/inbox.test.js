// node --test herdr-app/lead-inbox/inbox.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, update, transition, CardChanged, message, recipient, counts, imagePath, imageSize, fitInside } from "./inbox.js";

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
